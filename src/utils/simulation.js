// IPA-EMS priority-aware energy management simulation.
// All values here are SIMULATED software values. They are NOT hardware readings.
import { CONSUMERS, DEFAULT_ENERGY, WIRE_COLORS } from './constants.js';

const round1 = (n) => Math.round(n * 10) / 10;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const num = (v, fallback) => (Number.isFinite(Number(v)) ? Number(v) : fallback);

export function sanitizeEnergy(input) {
  const e = input && typeof input === 'object' ? input : {};
  const d = DEFAULT_ENERGY;
  const batteryCapacity = clamp(num(e.batteryCapacity, d.batteryCapacity), 20, 400);
  return {
    solarCapacity: clamp(num(e.solarCapacity, d.solarCapacity), 0, 200),
    solarFactor: clamp(num(e.solarFactor, d.solarFactor), 0, 1),
    windCapacity: clamp(num(e.windCapacity, d.windCapacity), 0, 200),
    windFactor: clamp(num(e.windFactor, d.windFactor), 0, 1),
    thermalMax: clamp(num(e.thermalMax, d.thermalMax), 0, 200),
    batteryCapacity,
    batteryCharge: clamp(num(e.batteryCharge, d.batteryCharge), 0, batteryCapacity),
    batteryMaxDischarge: clamp(num(e.batteryMaxDischarge, d.batteryMaxDischarge), 0, 200),
    batteryMaxCharge: clamp(num(e.batteryMaxCharge, d.batteryMaxCharge), 0, 200),
    demandScale: clamp(num(e.demandScale, d.demandScale), 0.4, 1.8),
    fairness: e.fairness !== false,
  };
}

// Supply status labels used by the dashboard and properties panel.
export const STATUS_INFO = {
  powered: { label: 'Powered', tone: 'ok' },
  restored: { label: 'Restored', tone: 'ok' },
  partial: { label: 'Partial supply', tone: 'warn' },
  deferred: { label: 'Deferred (waiting)', tone: 'wait' },
  disconnected: { label: 'Disconnected', tone: 'fault' },
};

const isRestorable = (prev) => prev === 'deferred' || prev === 'disconnected';

export function computeSimulation(energyIn, fairnessTick = 0, prevStatus = {}) {
  const energy = sanitizeEnergy(energyIn);
  const tick = Math.max(0, Math.floor(Number(fairnessTick) || 0));

  const solar = round1(energy.solarCapacity * energy.solarFactor);
  const wind = round1(energy.windCapacity * energy.windFactor);
  const renewable = round1(solar + wind);

  const baseDemand = CONSUMERS.map((c) => ({
    ...c,
    demand: round1(c.demand * energy.demandScale),
  }));
  const totalDemand = round1(baseDemand.reduce((s, c) => s + c.demand, 0));

  // ---------------------------------------------------------------- generation
  let chargePower = 0;
  let dischargePower = 0;
  let thermal = 0;
  let curtailed = 0;

  if (renewable >= totalDemand) {
    const surplus = round1(renewable - totalDemand);
    const headroom = Math.max(0, energy.batteryCapacity - energy.batteryCharge);
    chargePower = round1(Math.min(surplus, energy.batteryMaxCharge, headroom));
    curtailed = round1(Math.max(0, surplus - chargePower));
  } else {
    const deficit = round1(totalDemand - renewable);
    dischargePower = round1(
      Math.min(deficit, energy.batteryMaxDischarge, energy.batteryCharge)
    );
    thermal = round1(Math.min(energy.thermalMax, Math.max(0, deficit - dischargePower)));
  }

  const available = round1(renewable + dischargePower + thermal);
  const unusedCapacity = round1(Math.max(0, available - totalDemand));
  const shortfall = round1(Math.max(0, totalDemand - available));

  // ---------------------------------------------------------------- allocation
  // Priority-aware pass: highest priority score first. Critical loads may take
  // partial supply. Flexible loads wait until spare power can fully serve them.
  let pool = available;
  const result = new Map();
  const sorted = [...baseDemand].sort((a, b) => b.priority - a.priority);

  const assign = (c, allocated, status) => {
    const prev = prevStatus[c.type];
    let finalStatus = status;
    if (status === 'powered' && isRestorable(prev)) finalStatus = 'restored';
    result.set(c.type, {
      type: c.type,
      name: c.name,
      priority: c.priority,
      demand: c.demand,
      flexible: c.flexible,
      allocated: round1(allocated),
      status: finalStatus,
    });
  };

  // 1. Critical / non-flexible loads.
  for (const c of sorted) {
    if (c.flexible) continue;
    if (pool >= c.demand - 0.05) {
      assign(c, c.demand, 'powered');
      pool = round1(pool - c.demand);
    } else if (pool >= c.demand * 0.2) {
      const give = round1(pool);
      assign(c, give, 'partial');
      pool = 0;
    } else {
      assign(c, 0, 'disconnected');
    }
  }

  // 2. Flexible loads: full supply if possible, otherwise defer.
  const deferred = [];
  for (const c of sorted) {
    if (!c.flexible) continue;
    if (pool >= c.demand - 0.05) {
      assign(c, c.demand, 'powered');
      pool = round1(pool - c.demand);
    } else {
      deferred.push(c);
    }
  }

  // 3. Fairness rotation: share spare power among deferred flexible loads.
  let fairnessTarget = null;
  if (energy.fairness && deferred.length && pool > 0.05) {
    const target = deferred[tick % deferred.length];
    const give = round1(Math.min(target.demand, pool));
    if (give > 0.05) {
      const prev = prevStatus[target.type];
      const full = give >= target.demand - 0.05;
      let status = full ? 'powered' : 'partial';
      if (isRestorable(prev)) status = 'restored';
      result.set(target.type, {
        type: target.type,
        name: target.name,
        priority: target.priority,
        demand: target.demand,
        flexible: target.flexible,
        allocated: give,
        status,
        fairnessTurn: true,
      });
      fairnessTarget = target.type;
      pool = round1(pool - give);
    }
  }
  for (const c of deferred) {
    if (result.has(c.type)) continue;
    assign(c, 0, 'deferred');
  }

  const consumers = CONSUMERS.map((c) => result.get(c.type));
  const totalAllocated = round1(consumers.reduce((s, c) => s + c.allocated, 0));
  const activeConsumers = consumers.filter((c) => c.allocated > 0.05).length;
  const deferredConsumers = consumers.filter((c) => c.status === 'deferred');
  const partialConsumers = consumers.filter((c) => c.status === 'partial');
  const disconnectedConsumers = consumers.filter((c) => c.status === 'disconnected');

  const batteryFlow = round1(chargePower - dischargePower); // + charging, - discharging
  const batteryPercent = energy.batteryCapacity > 0
    ? Math.round((energy.batteryCharge / energy.batteryCapacity) * 100)
    : 0;
  const batteryNext = round1(clamp(
    energy.batteryCharge + chargePower - dischargePower,
    0,
    energy.batteryCapacity
  ));
  const batteryStatus = batteryFlow > 0.05
    ? 'charging'
    : batteryFlow < -0.05
      ? 'discharging'
      : 'idle';

  let distributionStatus = 'nominal';
  if (shortfall > 0.05 || disconnectedConsumers.length) distributionStatus = 'shortfall';
  else if (deferredConsumers.length || partialConsumers.length) distributionStatus = 'constrained';

  const generation = {
    solar: {
      output: solar, max: energy.solarCapacity, factor: energy.solarFactor,
      status: solar > 0.05 ? 'generating' : 'idle',
    },
    wind: {
      output: wind, max: energy.windCapacity, factor: energy.windFactor,
      status: wind > 0.05 ? 'generating' : 'idle',
    },
    thermal: {
      output: thermal, max: energy.thermalMax,
      status: thermal > 0.05 ? 'generating' : 'standby',
    },
    battery: {
      discharge: dischargePower,
      charge: chargePower,
      flow: batteryFlow,
      status: batteryStatus,
      percent: batteryPercent,
      level: energy.batteryCharge,
      nextLevel: batteryNext,
      capacity: energy.batteryCapacity,
    },
  };

  // ---------------------------------------------------------------- alerts
  const alerts = [];
  if (shortfall > 0.05) {
    alerts.push({ tone: 'fault', text: `Generation shortfall of ${shortfall} kW. Some loads cannot be supplied.` });
  }
  for (const c of disconnectedConsumers) {
    alerts.push({ tone: 'fault', text: `${c.name} is disconnected: no power available after higher-priority loads.` });
  }
  for (const c of partialConsumers) {
    alerts.push({ tone: 'warn', text: `${c.name} receives partial supply (${c.allocated} of ${c.demand} kW).` });
  }
  for (const c of deferredConsumers) {
    alerts.push({ tone: 'wait', text: `${c.name} deferred: flexible load, priority ${c.priority}.` });
  }
  if (fairnessTarget) {
    const c = consumers.find((x) => x.type === fairnessTarget);
    alerts.push({ tone: 'info', text: `Fairness rotation: ${c ? c.name : fairnessTarget} gets spare power this cycle.` });
  }
  if (curtailed > 0.05) {
    alerts.push({ tone: 'info', text: `Surplus renewable energy of ${curtailed} kW is curtailed (battery full or charge limit reached).` });
  }
  if (batteryPercent < 20) {
    alerts.push({ tone: 'warn', text: `Battery charge is low (${batteryPercent}%).` });
  }
  if (thermal > 0.05 && thermal >= energy.thermalMax - 0.05) {
    alerts.push({ tone: 'warn', text: 'Thermal plant is at maximum output.' });
  }
  if (!alerts.length) {
    alerts.push({ tone: 'ok', text: 'All consumers supplied. No active alerts.' });
  }

  return {
    solar, wind, renewable, thermal, chargePower, dischargePower, curtailed,
    available, totalDemand, totalAllocated, shortfall, unusedCapacity: round1(unusedCapacity - 0),
    activeConsumers, totalConsumers: consumers.length, fairnessTarget,
    fairnessTick: tick,
    batteryFlow, batteryPercent, batteryNext, batteryStatus,
    distributionStatus,
    generation,
    consumers,
    alerts,
  };
}

// Maps the simulation state onto the 12 LED groups.
// Each group: state = powered | waiting | fault | off (off = disabled by user).
export function computeLedStatus(sim, ledGroups) {
  const out = {};
  const genById = {
    solar: sim.generation.solar,
    wind: sim.generation.wind,
    thermal: sim.generation.thermal,
    battery: sim.generation.battery,
  };
  const consumerByType = Object.fromEntries(sim.consumers.map((c) => [c.type, c]));

  for (const g of ledGroups) {
    let state = 'waiting';
    if (genById[g.id]) {
      const s = genById[g.id];
      if (g.id === 'battery') {
        if (sim.batteryStatus === 'discharging' || sim.batteryStatus === 'charging') state = 'powered';
        else if (s.percent < 10) state = 'fault';
        else state = 'waiting';
      } else {
        state = s.output > 0.05 ? 'powered' : 'waiting';
      }
    } else if (consumerByType[g.id]) {
      const c = consumerByType[g.id];
      if (c.allocated > 0.05) state = c.status === 'restored' ? 'restored' : 'powered';
      else if (c.status === 'deferred') state = 'waiting';
      else state = 'fault';
    }
    const enabled = g.on !== false;
    const brightness = clamp(Number.isFinite(Number(g.brightness)) ? Number(g.brightness) : 70, 5, 100);
    out[g.id] = {
      state: enabled ? state : 'off',
      simState: state,
      enabled,
      brightness,
      color: state === 'powered' || state === 'restored'
        ? (g.color || '#22c55e')
        : state === 'waiting'
          ? WIRE_COLORS.waiting
          : WIRE_COLORS.fault,
    };
  }
  return out;
}

export const LED_STATE_INFO = {
  powered: { label: 'Powered', tone: 'ok' },
  restored: { label: 'Restored', tone: 'ok' },
  waiting: { label: 'Waiting', tone: 'wait' },
  fault: { label: 'Fault / disconnected', tone: 'fault' },
  off: { label: 'Disabled', tone: 'muted' },
};

// Human-readable supply status for a consumer, used in the properties panel.
export function supplyPathText(type) {
  return `Generation source → EMS Controller (ESP32) → Distribution bus → ${type === 'base' ? 'Base' : 'Building front terminal'}`;
}

export function buildStatusMap(consumers) {
  const map = {};
  for (const c of consumers) map[c.type] = c.status;
  return map;
}
