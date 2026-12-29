// Shared constants for IPA-EMS 3D Studio.
// All dimensions are PROVISIONAL (millimetres) until physical measurements are supplied.

export const MM_PER_UNIT = 100; // provisional: 1 scene unit = 100 mm

// Provisional base footprint (world units) for each model type: [width, height, depth]
export const BASE_SIZE = {
  base: [30, 0.3, 20],
  solar: [5.6, 0.95, 3.6],
  wind: [5.6, 4.2, 3.6],
  thermal: [5.6, 3.1, 3.6],
  battery: [5.6, 1.65, 3.6],
  hospital: [4.2, 3.6, 3.0],
  residential: [4.2, 2.0, 3.0],
  school: [4.2, 3.65, 3.0],
  shopping: [4.2, 2.65, 3.0],
  govoffice: [4.2, 3.8, 3.0],
  industrial: [4.2, 2.8, 3.0],
  waterpump: [4.2, 2.0, 3.0],
  evcharging: [4.2, 2.1, 3.0],
  esp32: [4.4, 0.5, 2.7],
  uln2803: [2.7, 0.55, 1.2],
  ina219: [2.5, 0.55, 1.6],
  ledterm: [3.7, 0.5, 1.4],
  powersupply: [3.2, 1.2, 2.3],
};

export const TYPE_LABELS = {
  base: 'Main Base / Platform',
  solar: 'Solar Power Plant',
  wind: 'Wind Power Plant',
  thermal: 'Thermal Power Plant',
  battery: 'Battery Storage',
  hospital: 'Hospital',
  residential: 'Residential Area',
  school: 'School',
  shopping: 'Shopping Complex',
  govoffice: 'Government Office',
  industrial: 'Industrial Factory',
  waterpump: 'Water Pumping Station',
  evcharging: 'EV Charging Station',
  esp32: 'ESP32',
  uln2803: 'ULN2803A Driver',
  ina219: 'INA219 Sensor',
  ledterm: 'LED Connection Terminals',
  powersupply: '5V Power Supply',
};

export const DEFAULT_COLORS = {
  base: '#64748b',
  solar: '#1d4ed8',
  wind: '#38bdf8',
  thermal: '#b45309',
  battery: '#16a34a',
  hospital: '#dc2626',
  residential: '#f59e0b',
  school: '#7c3aed',
  shopping: '#0891b2',
  govoffice: '#475569',
  industrial: '#b45309',
  waterpump: '#0284c7',
  evcharging: '#22c55e',
  esp32: '#1d4ed8',
  uln2803: '#1e293b',
  ina219: '#1d4ed8',
  ledterm: '#0f766e',
  powersupply: '#6b7280',
};

export const ADDABLE_TYPES = [
  'solar', 'wind', 'thermal', 'battery',
  'hospital', 'residential', 'school', 'shopping',
  'govoffice', 'industrial', 'waterpump', 'evcharging',
  'esp32', 'uln2803', 'ina219', 'ledterm', 'powersupply',
];

export const ZONES = [
  { id: 'platform', label: 'Platform' },
  { id: 'generation', label: 'Generation Zone' },
  { id: 'city1', label: 'City 1 — Hospital & Residential' },
  { id: 'city2', label: 'City 2 — School & Shopping' },
  { id: 'city3', label: 'City 3 — Government & Industry' },
  { id: 'city4', label: 'City 4 — Water & EV Charging' },
  { id: 'electronics', label: 'Electronics Zone' },
];

const ZONE_MAP = {
  base: 'platform',
  solar: 'generation', wind: 'generation', thermal: 'generation', battery: 'generation',
  hospital: 'city1', residential: 'city1',
  school: 'city2', shopping: 'city2',
  govoffice: 'city3', industrial: 'city3',
  waterpump: 'city4', evcharging: 'city4',
  esp32: 'electronics', uln2803: 'electronics', ina219: 'electronics',
  ledterm: 'electronics', powersupply: 'electronics',
};

export function zoneOfType(type) {
  return ZONE_MAP[type] || 'platform';
}

// Exploded-view offsets per zone. These are applied only while rendering and are
// never stored, so toggling exploded view always restores the exact positions.
export const EXPLODED_OFFSETS = {
  platform: [0, 0, 0],
  generation: [-3.5, 2.2, 0],
  city1: [2.5, 3.5, 1.2],
  city2: [2.5, 4.7, 0.4],
  city3: [2.5, 5.9, -0.4],
  city4: [2.5, 7.1, -1.2],
  electronics: [2.8, 3.4, 0],
};

export function getExplodedOffset(type) {
  return EXPLODED_OFFSETS[zoneOfType(type)] || [0, 0, 0];
}

// Exploded offset for a specific object, depending on the active view mode.
export function getObjectExplodedOffset(obj, viewMode, exploded) {
  if (!obj) return [0, 0, 0];
  if (viewMode === 'exploded') {
    if (obj.type === 'uln2803') {
      return obj.id === 'uln2' ? [...ULN_INDEX_OFFSET.uln2] : [...HARDWARE_EXPLODED.uln2803];
    }
    return HARDWARE_EXPLODED[obj.type] ? [...HARDWARE_EXPLODED[obj.type]] : [0, 0, 0];
  }
  if (exploded) return getExplodedOffset(obj.type);
  return [0, 0, 0];
}

// Priority tier colour used in Priority mode.
export function priorityColor(priority) {
  if (priority >= 80) return '#22d3ee';
  if (priority >= 60) return '#34d399';
  if (priority >= 40) return '#facc15';
  return '#fb923c';
}

export const CAMERA_VIEWS = {
  perspective: { position: [16, 15, 20], target: [0, 0.8, 0] },
  isometric: { position: [20, 20, 20], target: [0, 0.8, 0] },
  top: { position: [0, 30, 0.01], target: [0, 0, 0] },
  front: { position: [0, 7, 28], target: [0, 1.2, 0] },
  side: { position: [30, 7, 0], target: [0, 1.2, 0] },
  electronics: { position: [5, 11, 13], target: [-4, 0.5, 0.8] },
};

export const CAMERA_PRESETS = ['perspective', 'isometric', 'top', 'front', 'side', 'electronics'];

// ---------------------------------------------------------------------------
// IPA-EMS visualisation modes and colour conventions
// ---------------------------------------------------------------------------
export const VIEW_MODES = [
  { id: 'city', label: 'City', icon: '▦', desc: 'Complete smart city with buildings and infrastructure.' },
  { id: 'energy', label: 'Energy Flow', icon: '⚡', desc: 'Generation and distribution paths with animated energy flow.' },
  { id: 'wiring', label: 'Wiring', icon: '⌁', desc: 'Electrical distribution network and conceptual hardware wiring.' },
  { id: 'priority', label: 'Priority', icon: '★', desc: 'Consumer buildings highlighted by priority score.' },
  { id: 'hardware', label: 'Hardware', icon: '▣', desc: 'Detailed view of ESP32, drivers, sensor, terminals and power supply.' },
  { id: 'exploded', label: 'Exploded HW', icon: '⧉', desc: 'Hardware components separated to show connections.' },
];

export const VIEW_MODE_INFO = Object.fromEntries(VIEW_MODES.map((m) => [m.id, m]));

// Visual conventions only. These are not real cable colour standards.
export const WIRE_COLORS = {
  solar: '#facc15',
  wind: '#3b82f6',
  thermal: '#fb923c',
  battery: '#22c55e',
  distribution: '#22d3ee',
  fault: '#ef4444',
  waiting: '#f59e0b',
  control: '#a78bfa',
  power5v: '#f87171',
  ground: '#94a3b8',
  measured: '#f472b6',
  rPhase: '#ef4444',
  yPhase: '#facc15',
  bPhase: '#3b82f6',
};

// Cable support post colour.
export const CABLE_SUPPORT_COLOR = '#64748b';

// Three-phase power cable colours (incoming R-Y-B and outgoing R-Y-B).
export const THREE_PHASE_COLORS = {
  rPhase: '#ef4444',
  yPhase: '#facc15',
  bPhase: '#3b82f6',
};

// Cable thickness used for the three-phase R-Y-B power cables.
export const THREE_PHASE_CABLE_RADIUS = 0.05;

// Elevation height for the three-phase power cables above the platform.
export const THREE_PHASE_HEIGHT = 0.32;

// Camera preset used when a visualisation mode is selected.
export const VIEW_MODE_CAMERA = {
  city: 'perspective',
  energy: 'isometric',
  wiring: 'isometric',
  priority: 'isometric',
  hardware: 'electronics',
  exploded: 'electronics',
};

// City zone x positions: generation zone, central zone, city zone.
export const CITY_ZONE_X = {
  generation: -13,
  central: -4,
  city: 4.2,
};

// ---------------------------------------------------------------------------
// IPA-EMS simulation model (simulated values, NOT hardware measurements)
// ---------------------------------------------------------------------------
export const CONSUMERS = [
  { type: 'hospital', name: 'Hospital', priority: 100, demand: 18, flexible: false },
  { type: 'waterpump', name: 'Water Pumping Station', priority: 90, demand: 14, flexible: false },
  { type: 'residential', name: 'Residential Area', priority: 80, demand: 22, flexible: false },
  { type: 'school', name: 'School', priority: 70, demand: 10, flexible: false },
  { type: 'govoffice', name: 'Government Office', priority: 60, demand: 9, flexible: false },
  { type: 'industrial', name: 'Industrial Factory', priority: 40, demand: 20, flexible: true },
  { type: 'shopping', name: 'Shopping Complex', priority: 30, demand: 12, flexible: true },
  { type: 'evcharging', name: 'EV Charging Station', priority: 20, demand: 8, flexible: true },
];

export const CONSUMER_TYPES = CONSUMERS.map((c) => c.type);
export const GENERATOR_TYPES = ['solar', 'wind', 'thermal', 'battery'];
export const HARDWARE_TYPES = ['esp32', 'uln2803', 'ina219', 'ledterm', 'powersupply'];
export const CONSUMER_BY_TYPE = Object.fromEntries(CONSUMERS.map((c) => [c.type, c]));

export const DEFAULT_ENERGY = {
  solarCapacity: 50,      // kW
  solarFactor: 0.8,       // 0..1 (sunlight)
  windCapacity: 40,       // kW
  windFactor: 0.6,        // 0..1 (wind)
  thermalMax: 15,         // kW
  batteryCapacity: 120,   // kWh
  batteryCharge: 60,      // kWh currently stored
  batteryMaxDischarge: 24,// kW
  batteryMaxCharge: 20,   // kW
  demandScale: 1.0,       // 0.5..1.5
  fairness: true,
};

// Default LED brightness (percent).
export const LED_DEFAULT_BRIGHTNESS = 70;

// Hardware offsets used in Exploded Hardware mode (applied only while rendering).
export const HARDWARE_EXPLODED = {
  esp32: [0, 0.3, 1.4],
  uln2803: [0, 0.3, 0.75],
  ina219: [0, 0.3, -0.6],
  ledterm: [0, 0.3, -1.25],
  powersupply: [0, 0.3, -2.0],
};

export const ULN_INDEX_OFFSET = {
  // The second ULN2803A object uses its own separate offset so both separate cleanly.
  uln2: [0, 0.3, 0.15],
};

// LED groups: generation = 3 LEDs each, consumers = 4 LEDs each (44 total, 12 groups)
export const LED_GROUPS_INITIAL = [
  { id: 'solar', name: 'Solar Power Plant', on: true, color: '#22c55e' },
  { id: 'wind', name: 'Wind Power Plant', on: true, color: '#22c55e' },
  { id: 'thermal', name: 'Thermal Power Plant', on: true, color: '#22c55e' },
  { id: 'battery', name: 'Battery Storage', on: true, color: '#22c55e' },
  { id: 'hospital', name: 'Hospital', on: true, color: '#facc15' },
  { id: 'residential', name: 'Residential Area', on: true, color: '#facc15' },
  { id: 'school', name: 'School', on: true, color: '#facc15' },
  { id: 'shopping', name: 'Shopping Complex', on: true, color: '#facc15' },
  { id: 'govoffice', name: 'Government Office', on: true, color: '#facc15' },
  { id: 'industrial', name: 'Industrial Factory', on: true, color: '#facc15' },
  { id: 'waterpump', name: 'Water Pumping Station', on: true, color: '#facc15' },
  { id: 'evcharging', name: 'EV Charging Station', on: true, color: '#facc15' },
];

// LED row layout per model type. z = local front offset where the LED row sits.
export const LED_LAYOUT = {
  solar: { groupId: 'solar', count: 3, z: 2.0, spacing: 0.5 },
  wind: { groupId: 'wind', count: 3, z: 2.0, spacing: 0.5 },
  thermal: { groupId: 'thermal', count: 3, z: 2.0, spacing: 0.5 },
  battery: { groupId: 'battery', count: 3, z: 2.0, spacing: 0.5 },
  hospital: { groupId: 'hospital', count: 4, z: 1.78, spacing: 0.38 },
  residential: { groupId: 'residential', count: 4, z: 1.78, spacing: 0.38 },
  school: { groupId: 'school', count: 4, z: 1.78, spacing: 0.38 },
  shopping: { groupId: 'shopping', count: 4, z: 1.78, spacing: 0.38 },
  govoffice: { groupId: 'govoffice', count: 4, z: 1.78, spacing: 0.38 },
  industrial: { groupId: 'industrial', count: 4, z: 1.78, spacing: 0.38 },
  waterpump: { groupId: 'waterpump', count: 4, z: 1.78, spacing: 0.38 },
  evcharging: { groupId: 'evcharging', count: 4, z: 1.78, spacing: 0.38 },
};

export const COMPONENT_INFO = {
  esp32: 'ESP32 development board: the microcontroller that would run the energy management logic and switch the LED groups. The pin headers, shield, USB port and buttons are shown. GPIO assignments are NOT defined.',
  uln2803: 'ULN2803A: 8-channel Darlington driver IC. Used to switch higher-current LED loads from low-current logic outputs. Two driver stages are provided. Channel assignment is NOT defined.',
  ina219: 'INA219: current and voltage sensor module with a shunt resistor. It measures the installed 5 V LED supply branch only. It does not measure the eight consumer buildings. Shunt value and measurement range must be verified before construction.',
  ledterm: 'LED connection terminals: 12 terminal blocks, one per LED group (4 generation groups + 8 consumer groups). The groups connect to the ESP32 through the two ULN2803A driver stages. Channel assignment is NOT defined.',
  powersupply: '5 V DC power supply unit with AC inlet, switch, fan grille and screw terminals. Actual current rating must be verified against the LED load.',
  solar: 'Solar power plant: six tilted photovoltaic panels with frames and grid lines, plus an inverter cabinet.',
  wind: 'Wind power plant: three turbines with tower, nacelle, hub and three blades each.',
  thermal: 'Thermal power plant: turbine hall, cooling tower, chimney and boiler tank.',
  battery: 'Battery storage: three battery cabinets with status indicators and a control inverter.',
  hospital: 'Hospital: multi-floor main block, emergency wing, entrance canopy, clock-style rooftop sign with red medical cross.',
  residential: 'Residential area: two houses with pitched roofs and a small apartment block with balconies.',
  school: 'School: main block, two wings, clock tower, flag pole and a small playground.',
  shopping: 'Shopping complex: glass storefront, entrance canopy, signage, upper windows and a small car park.',
  govoffice: 'Government office: formal block with columns, pediment roof, flag pole and side wings.',
  industrial: 'Industrial factory: factory hall with sawtooth roof, roller doors, silo, chimneys and electrical cabinet.',
  waterpump: 'Water pumping station: two storage tanks with domes, pump house, pump unit, distribution pipes and valve wheel.',
  evcharging: 'EV charging station: three charging posts under a solar canopy, parking bays and two cars.',
  base: 'Common mounting platform with generation zone, four city clusters, electronics zone, roads, paths, trees and street lights.',
};
