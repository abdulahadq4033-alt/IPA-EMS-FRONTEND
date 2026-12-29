import { useScene } from '../store/sceneStore.jsx';
import {
  CONSUMERS, DEFAULT_ENERGY, WIRE_COLORS, priorityColor,
} from '../utils/constants.js';
import { STATUS_INFO } from '../utils/simulation.js';

const r1 = (n) => Math.round(n * 10) / 10;

function Meter({ value, max, color }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div className="meter">
      <div className="meter-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

function Slider({ label, value, display, min, max, step = 1, onChange }) {
  return (
    <label className="sim-slider">
      <span className="sim-slider-head">
        <span>{label}</span>
        <strong>{display}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

const STATUS_TEXT = {
  powered: 'Powered',
  restored: 'Powered',
  partial: 'Partial',
  deferred: 'Deferred',
  disconnected: 'Disconnected',
  generating: 'Generating',
  standby: 'Standby',
  idle: 'Idle',
  charging: 'Charging',
  discharging: 'Discharging',
};

export function EnergyDashboard() {
  const { state, dispatch } = useScene();
  const { sim, energy, objects, selectedId, ledStatus } = state;
  const setEnergy = (patch) => dispatch({ type: 'SET_ENERGY', payload: patch });

  const generationTotal = r1(sim.solar + sim.wind + sim.thermal);
  const distTone = sim.distributionStatus === 'nominal'
    ? 'ok'
    : sim.distributionStatus === 'constrained' ? 'warn' : 'fault';
  const distLabel = sim.distributionStatus === 'nominal'
    ? 'Nominal'
    : sim.distributionStatus === 'constrained' ? 'Constrained' : 'Shortfall';

  const gens = [
    {
      key: 'solar', name: 'Solar Power Plant', value: sim.generation.solar.output,
      max: Math.max(1, energy.solarCapacity), status: sim.generation.solar.status,
      color: WIRE_COLORS.solar,
      sub: `${Math.round(energy.solarFactor * 100)}% sunlight`,
    },
    {
      key: 'wind', name: 'Wind Power Plant', value: sim.generation.wind.output,
      max: Math.max(1, energy.windCapacity), status: sim.generation.wind.status,
      color: WIRE_COLORS.wind,
      sub: `${Math.round(energy.windFactor * 100)}% wind`,
    },
    {
      key: 'thermal', name: 'Thermal Power Plant', value: sim.generation.thermal.output,
      max: Math.max(1, energy.thermalMax), status: sim.generation.thermal.status,
      color: WIRE_COLORS.thermal,
      sub: 'Residual demand',
    },
    {
      key: 'battery', name: 'Battery Storage', value: sim.batteryPercent, max: 100,
      status: sim.batteryStatus, color: WIRE_COLORS.battery,
      sub: `${r1(energy.batteryCharge)} / ${energy.batteryCapacity} kWh · ${sim.dischargePower} kW out · ${sim.chargePower} kW in`,
      displayValue: `${sim.batteryPercent}%`,
    },
  ];

  return (
    <div className="dashboard">
      <div className="panel-heading">
        <span>EMS Dashboard</span>
        <span className="count-badge">SIMULATED</span>
      </div>

      {/* System overview */}
      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-label">Generation</span>
          <strong>{generationTotal} kW</strong>
          <span className="stat-sub">S {sim.solar} · W {sim.wind} · T {sim.thermal}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Available power</span>
          <strong>{sim.available} kW</strong>
          <span className="stat-sub">{sim.shortfall > 0 ? `Shortfall ${sim.shortfall} kW` : `Spare ${r1(Math.max(0, sim.available - sim.totalDemand))} kW`}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Demand</span>
          <strong>{sim.totalDemand} kW</strong>
          <span className="stat-sub">Allocated {sim.totalAllocated} kW</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Battery</span>
          <strong>{sim.batteryPercent}%</strong>
          <span className="stat-sub">{sim.batteryStatus} · {r1(energy.batteryCharge)} kWh</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active consumers</span>
          <strong>{sim.activeConsumers} / {sim.totalConsumers}</strong>
          <span className="stat-sub">{sim.totalConsumers - sim.activeConsumers} waiting / off</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Distribution</span>
          <strong className={`stat-${distTone}`}>{distLabel}</strong>
          <span className="stat-sub">Cycle {sim.fairnessTick}</span>
        </div>
      </div>

      {/* Alerts */}
      <div className="section">
        <div className="section-title">
          <span>System Alerts</span>
          <span className="muted">{sim.alerts.length}</span>
        </div>
        <div className="alerts">
          {sim.alerts.map((a, i) => (
            <div key={i} className={`alert alert-${a.tone}`}>{a.text}</div>
          ))}
        </div>
      </div>

      {/* Generation panel */}
      <div className="section">
        <div className="section-title"><span>Generation Sources</span><span className="muted">kW</span></div>
        {gens.map((g) => (
          <div className="gen-row" key={g.key}>
            <div className="gen-head">
              <span className="gen-name">{g.name}</span>
              <span className="gen-value">{g.displayValue || `${g.value} / ${g.max} kW`}</span>
            </div>
            <Meter value={g.value} max={g.max} color={g.color} />
            <div className="gen-sub">
              <span>{STATUS_TEXT[g.status] || g.status}</span>
              <span>{g.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Consumer allocation panel */}
      <div className="section">
        <div className="section-title">
          <span>Consumer Allocation</span>
          <span className="muted">priority order</span>
        </div>
        <div className="alloc-list">
          {sim.consumers.map((c) => {
            const obj = objects.find((o) => o.type === c.type);
            const isSel = !!obj && obj.id === selectedId;
            const info = STATUS_INFO[c.status] || STATUS_INFO.disconnected;
            const led = ledStatus[c.type];
            const pct = c.demand > 0 ? Math.round((c.allocated / c.demand) * 100) : 0;
            return (
              <div
                key={c.type}
                role="button"
                tabIndex={0}
                className={`alloc-row ${isSel ? 'selected' : ''}`}
                title="Select this building in the 3D view"
                onClick={() => obj && dispatch({ type: 'SELECT', payload: obj.id })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (obj) dispatch({ type: 'SELECT', payload: obj.id });
                  }
                }}
              >
                <div className="alloc-top">
                  <span className="alloc-name">{c.name}</span>
                  <span className="prio-chip" style={{ borderColor: priorityColor(c.priority), color: priorityColor(c.priority) }}>
                    P {c.priority}
                  </span>
                  <span className={`status-chip tone-${info.tone}`}>{info.label}</span>
                </div>
                <Meter
                  value={c.allocated}
                  max={Math.max(1, c.demand)}
                  color={c.allocated > 0.05 ? (c.status === 'deferred' ? WIRE_COLORS.waiting : WIRE_COLORS.distribution) : WIRE_COLORS.fault}
                />
                <div className="alloc-sub">
                  <span>Demand {c.demand} kW · Allocated {c.allocated} kW ({pct}%)</span>
                  {led && <span className={`led-mini led-${led.state}`}>{led.state}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulation controls */}
      <div className="section">
        <div className="section-title"><span>Simulation Controls</span></div>
        <Slider label="Solar capacity" value={energy.solarCapacity} display={`${energy.solarCapacity} kW`} min={0} max={150} step={5} onChange={(v) => setEnergy({ solarCapacity: v })} />
        <Slider label="Sunlight" value={Math.round(energy.solarFactor * 100)} display={`${Math.round(energy.solarFactor * 100)}%`} min={0} max={100} step={5} onChange={(v) => setEnergy({ solarFactor: v / 100 })} />
        <Slider label="Wind capacity" value={energy.windCapacity} display={`${energy.windCapacity} kW`} min={0} max={150} step={5} onChange={(v) => setEnergy({ windCapacity: v })} />
        <Slider label="Wind strength" value={Math.round(energy.windFactor * 100)} display={`${Math.round(energy.windFactor * 100)}%`} min={0} max={100} step={5} onChange={(v) => setEnergy({ windFactor: v / 100 })} />
        <Slider label="Thermal maximum" value={energy.thermalMax} display={`${energy.thermalMax} kW`} min={0} max={100} step={1} onChange={(v) => setEnergy({ thermalMax: v })} />
        <Slider label="Demand factor" value={Math.round(energy.demandScale * 100)} display={`${Math.round(energy.demandScale * 100)}%`} min={40} max={180} step={5} onChange={(v) => setEnergy({ demandScale: v / 100 })} />
        <Slider label="Battery charge" value={Math.round(energy.batteryCharge)} display={`${Math.round(energy.batteryCharge)} / ${energy.batteryCapacity} kWh`} min={0} max={energy.batteryCapacity} step={2} onChange={(v) => setEnergy({ batteryCharge: v })} />
        <Slider label="Battery capacity" value={energy.batteryCapacity} display={`${energy.batteryCapacity} kWh`} min={40} max={300} step={10} onChange={(v) => setEnergy({ batteryCapacity: v, batteryCharge: Math.min(energy.batteryCharge, v) })} />

        <div className="sim-actions">
          <button
            className={`tool-btn compact ${energy.fairness ? 'active' : ''}`}
            title="Share spare power among deferred flexible loads in rotation"
            onClick={() => setEnergy({ fairness: !energy.fairness })}
          >
            Fairness {energy.fairness ? 'ON' : 'OFF'}
          </button>
          <button className="tool-btn compact" onClick={() => dispatch({ type: 'STEP_SIM' })} title="Advance the fairness rotation cycle">
            Next cycle
          </button>
          <button className="tool-btn compact" onClick={() => setEnergy({ ...DEFAULT_ENERGY })} title="Restore default simulation values">
            Reset
          </button>
        </div>
        <p className="hint-text">
          The fairness cycle advances automatically. All values are simulated. They are not
          measurements from the ESP32 or the INA219.
        </p>
      </div>

      {/* Legend */}
      <div className="section">
        <div className="section-title"><span>Connection Legend</span></div>
        <div className="legend-grid">
          {[
            ['Solar path', WIRE_COLORS.solar],
            ['Wind path', WIRE_COLORS.wind],
            ['Thermal path', WIRE_COLORS.thermal],
            ['Battery path', WIRE_COLORS.battery],
            ['Distribution', WIRE_COLORS.distribution],
            ['Waiting / deferred', WIRE_COLORS.waiting],
            ['Fault / disconnected', WIRE_COLORS.fault],
          ].map(([label, color]) => (
            <span className="legend-item" key={label}>
              <span className="legend-dot" style={{ background: color }} />{label}
            </span>
          ))}
        </div>
        <div className="legend-grid">
          {CONSUMERS.map((c) => (
            <span className="legend-item" key={c.type}>
              <span className="legend-dot" style={{ background: priorityColor(c.priority) }} />{c.name} ({c.priority})
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
