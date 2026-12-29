// Logically organised conceptual network geometry for IPA-EMS.
// Paths are lists of [x, z] points on the platform (energy network) or on the
// electronics deck (hardware wiring). All connections follow the proposed system:
// Generation Sources -> EMS Controller -> Distribution Network -> 8 Consumers.
// These are conceptual connections, not verified physical wiring.
import { WIRE_COLORS } from './constants.js';

export const NET_Y = 0.085;
export const WIRE_Y = 0.095;

// Cable height for the three-phase R/Y/B power cables (elevated on supports).
export const THREEPHASE_Y = 0.32;
// Cable height for cable-support posts.
export const SUPPORT_Y = 0.16;

export const DIST_X = 2.0;        // distribution trunk lane between central and city
export const GEN_TRUNK_X = -7.5;  // incoming generation trunk lane
export const CTRL = [-5.8, 5.8]; // EMS controller terminal (ESP32 left portion)

// City-side distribution point where the three outgoing phase cables terminate
// and the consumer branches begin.
export const CITY_DIST_POINT = [3.0, 0.0];

// ---------------------------------------------------------------------------
// Generation sources and their feeders to the EMS controller.
// ---------------------------------------------------------------------------
export const GENERATOR_NETWORK = [
  {
    type: 'solar',
    label: 'Solar',
    feeder: [[-13, 6.2], [-11.0, 6.2], [-11.0, 4.72]],
    terminal: [-13, 6.2],
  },
  {
    type: 'wind',
    label: 'Wind',
    feeder: [[-13, 1.8], [-10.0, 1.8], [-10.0, 4.72]],
    terminal: [-13, 1.8],
  },
  {
    type: 'thermal',
    label: 'Thermal',
    feeder: [[-13, -2.8], [-9.0, -2.8], [-9.0, 4.72]],
    terminal: [-13, -2.8],
  },
  {
    type: 'battery',
    label: 'Battery',
    feeder: [[-13, -7.0], [-8.0, -7.0], [-8.0, 4.72]],
    terminal: [-13, -7.0],
  },
];

// Shared route from the generation junction to the EMS controller.
export const GENERATION_TRUNK = [
  [-11.0, 4.72], [GEN_TRUNK_X, 4.72], [GEN_TRUNK_X, 5.68], [CTRL[0], 5.68],
];

// Main distribution route from the EMS controller down to the city rows.
export const DISTRIBUTION_TRUNK = [
  [CTRL[0], 5.9], [DIST_X, 5.9], [DIST_X, 4.85], [DIST_X, -5.05],
];

// ---------------------------------------------------------------------------
// City rows: each row has a bus from the main route to the lawn strip between
// its two buildings. Consumer branches run from the lawn to the front terminal
// of each building (next to the LED row).
// ---------------------------------------------------------------------------
export const CITY_ROWS_NET = [
  {
    id: 1, rowZ: 7.15, roadZ: 4.85, laneZ: 4.66, busZ: 8.93, lawnX: 5.0,
    consumers: ['hospital', 'residential'],
  },
  {
    id: 2, rowZ: 2.55, roadZ: 4.85, laneZ: 5.0, busZ: 4.33, lawnX: 5.0,
    consumers: ['school', 'shopping'],
  },
  {
    id: 3, rowZ: -2.55, roadZ: 0, laneZ: -0.14, busZ: -0.77, lawnX: 5.0,
    consumers: ['govoffice', 'industrial'],
  },
  {
    id: 4, rowZ: -7.15, roadZ: -4.85, laneZ: -4.95, busZ: -5.37, lawnX: 5.0,
    consumers: ['waterpump', 'evcharging'],
  },
];

const CONSUMER_X = {
  hospital: 4.2,
  residential: 10.8,
  school: 4.2,
  shopping: 10.8,
  govoffice: 4.2,
  industrial: 10.8,
  waterpump: 4.2,
  evcharging: 10.8,
};

export const CITY_BUSES = CITY_ROWS_NET.map((row) => ({
  id: row.id,
  consumers: row.consumers,
  path: [[DIST_X, row.laneZ], [row.lawnX, row.laneZ], [row.lawnX, row.busZ]],
}));

export const CONSUMER_BRANCHES = {};
for (const row of CITY_ROWS_NET) {
  for (const type of row.consumers) {
    const x = CONSUMER_X[type];
    CONSUMER_BRANCHES[type] = {
      type,
      cityId: row.id,
      path: [[row.lawnX, row.busZ], [x, row.busZ]],
      terminal: [x, row.busZ],
      row,
    };
  }
}

// ---------------------------------------------------------------------------
// Three-phase incoming power cables: Generation area -> Central control.
// Three parallel cables (R, Y, B) on cable supports.
// ---------------------------------------------------------------------------
export const THREE_PHASE_INCOMING = [
  { phase: 'R', color: '#ef4444', path: [[-11.5, -0.6], [-5.8, -0.6]] },
  { phase: 'Y', color: '#facc15', path: [[-11.5, 0.0], [-5.8, 0.0]] },
  { phase: 'B', color: '#3b82f6', path: [[-11.5, 0.6], [-5.8, 0.6]] },
];

// ---------------------------------------------------------------------------
// Three-phase outgoing power cables: Central control -> City distribution point.
// ---------------------------------------------------------------------------
export const THREE_PHASE_OUTGOING = [
  { phase: 'R', color: '#ef4444', path: [[-4.0, -0.6], [CITY_DIST_POINT[0], -0.6]] },
  { phase: 'Y', color: '#facc15', path: [[-4.0, 0.0], [CITY_DIST_POINT[0], 0.0]] },
  { phase: 'B', color: '#3b82f6', path: [[-4.0, 0.6], [CITY_DIST_POINT[0], 0.6]] },
];

// ---------------------------------------------------------------------------
// Electronics / hardware conceptual wiring paths on the electronics deck.
// Low-voltage design representation only. GPIO assignments are NOT defined.
// ---------------------------------------------------------------------------
export const HARDWARE_WIRES = [
  // ESP32 (centre -4,5.8) -> ULN2803A #1 (centre -4,2.35)
  { id: 'ctrl-1', kind: 'control', color: WIRE_COLORS.control, path: [[-2.55, 4.75], [-2.55, 2.95]] },
  { id: 'ctrl-2', kind: 'control', color: WIRE_COLORS.control, path: [[-2.28, 4.75], [-2.28, 2.95]] },
  { id: 'ctrl-3', kind: 'control', color: WIRE_COLORS.control, path: [[-2.01, 4.75], [-2.01, 2.95]] },
  // ESP32 -> ULN2803A #2 (centre -4,0.25) routed along right side
  { id: 'ctrl-4', kind: 'control', color: WIRE_COLORS.control, path: [[-0.25, 5.45], [0.0, 5.45], [0.0, 0.55], [-0.58, 0.55]] },
  { id: 'ctrl-5', kind: 'control', color: WIRE_COLORS.control, path: [[-0.25, 5.15], [0.18, 5.15], [0.18, 0.25], [-0.58, 0.25]] },
  // ULN2803A outputs -> LED connection terminals (centre -4,-4.35)
  { id: 'drive-1', kind: 'drive', color: '#2dd4bf', path: [[-3.2, 2.35], [-3.88, 2.35], [-3.88, -4.15], [-3.45, -4.15]] },
  { id: 'drive-2', kind: 'drive', color: '#2dd4bf', path: [[-3.2, 0.25], [-4.02, 0.25], [-4.02, -4.45], [-3.45, -4.45]] },
  // 5V power supply (centre -4,-6.2) -> ESP32 5V/VIN feed and ground return
  { id: 'pwr-5v', kind: 'power', color: WIRE_COLORS.power5v, path: [[-1.25, -5.2], [0.3, -5.2], [0.3, 6.35], [-0.25, 6.35]] },
  { id: 'pwr-gnd', kind: 'ground', color: WIRE_COLORS.ground, path: [[-1.45, -5.05], [0.48, -5.05], [0.48, 6.6], [-0.25, 6.6]] },
  // INA219 measured branch: 5V supply -> INA219 -> LED terminal 5V feed
  { id: 'ina-in', kind: 'measured', color: WIRE_COLORS.measured, path: [[-2.4, -5.05], [-4.14, -5.05], [-4.14, -1.9], [-2.55, -1.9]] },
  { id: 'ina-out', kind: 'measured', color: WIRE_COLORS.measured, path: [[-1.15, -1.9], [-0.4, -1.9], [-0.4, -3.62], [-1.0, -3.62]] },
];

export const HARDWARE_NODES = [
  { id: 'ctl', kind: 'control', pos: [-2.28, 3.85] },
  { id: 'ledterm-in', kind: 'drive', pos: [-3.88, -4.15] },
  { id: 'ina', kind: 'measured', pos: [-2.55, -1.9] },
];

// Small helpers shared by the 3D wiring component.
export function pathLength(points) {
  let total = 0;
  const cum = [0];
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0];
    const dz = points[i][1] - points[i - 1][1];
    total += Math.sqrt(dx * dx + dz * dz);
    cum.push(total);
  }
  return { total, cum };
}

export function pointOnPath(points, cum, total, t) {
  if (total <= 0) return points[0];
  const d = Math.min(total, Math.max(0, t * total));
  let i = 1;
  while (i < points.length - 1 && cum[i] < d) i++;
  const seg = cum[i] - cum[i - 1] || 1;
  const k = (d - cum[i - 1]) / seg;
  const a = points[i - 1];
  const b = points[i];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
