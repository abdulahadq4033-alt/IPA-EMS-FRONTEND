import { createContext, useContext, useReducer } from 'react';
import {
  BASE_SIZE, DEFAULT_COLORS, LED_GROUPS_INITIAL, CAMERA_PRESETS,
  VIEW_MODES, VIEW_MODE_CAMERA, DEFAULT_ENERGY, LED_DEFAULT_BRIGHTNESS,
} from '../utils/constants.js';
import {
  computeSimulation, computeLedStatus, buildStatusMap, sanitizeEnergy,
} from '../utils/simulation.js';

// ---------------------------------------------------------------------------
// Initial project
// ---------------------------------------------------------------------------
const INITIAL_LAYOUT = [
  ['base', 'base', 'Main Base', [0, 0, 0]],
  // Zone A — Generation area (far left, physically separated from the city)
  ['solar', 'solar', 'Solar Power Plant', [-13, 0, 6.2]],
  ['wind', 'wind', 'Wind Power Plant', [-13, 0, 1.8]],
  ['thermal', 'thermal', 'Thermal Power Plant', [-13, 0, -2.8]],
  ['battery', 'battery', 'Battery Storage', [-13, 0, -7.0]],
  // Zone B — Central control and distribution area (between generation and city)
  ['esp32', 'esp32', 'ESP32', [-4, 0, 5.8]],
  ['uln1', 'uln2803', 'ULN2803A #1', [-4, 0, 2.35]],
  ['uln2', 'uln2803', 'ULN2803A #2', [-4, 0, 0.25]],
  ['ina219', 'ina219', 'INA219', [-4, 0, -2.4]],
  ['ledterm', 'ledterm', 'LED Terminals', [-4, 0, -4.35]],
  ['powersupply', 'powersupply', '5V Power Supply', [-4, 0, -6.2]],
  // Zone C — Main smart city (right side)
  ['hospital', 'hospital', 'Hospital', [4.2, 0, 7.15]],
  ['residential', 'residential', 'Residential Area', [10.8, 0, 7.15]],
  ['school', 'school', 'School', [4.2, 0, 2.55]],
  ['shopping', 'shopping', 'Shopping Complex', [10.8, 0, 2.55]],
  ['govoffice', 'govoffice', 'Government Office', [4.2, 0, -2.55]],
  ['industrial', 'industrial', 'Industrial Factory', [10.8, 0, -2.55]],
  ['waterpump', 'waterpump', 'Water Pumping Station', [4.2, 0, -7.15]],
  ['evcharging', 'evcharging', 'EV Charging Station', [10.8, 0, -7.15]],
];

const VIEW_MODE_IDS = VIEW_MODES.map((m) => m.id);

function makeObject(id, type, name, position) {
  const pos = [Number(position[0]) || 0, Number(position[1]) || 0, Number(position[2]) || 0];
  return {
    id,
    name,
    type,
    position: pos,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    color: DEFAULT_COLORS[type] || '#64748b',
    visible: true,
    home: { position: [...pos], rotation: [0, 0, 0], scale: [1, 1, 1] },
  };
}

export function createInitialObjects() {
  return INITIAL_LAYOUT.map(([id, type, name, pos]) => makeObject(id, type, name, pos));
}

function makeInitialLedGroups() {
  return LED_GROUPS_INITIAL.map((g) => ({ ...g, brightness: LED_DEFAULT_BRIGHTNESS }));
}

// Adds the computed simulation and LED status to a state object.
function finalize(state) {
  const sim = computeSimulation(state.energy, state.fairnessTick, state.prevStatus || {});
  const ledStatus = computeLedStatus(sim, state.ledGroups);
  return {
    ...state,
    sim,
    ledStatus,
    prevStatus: buildStatusMap(sim.consumers),
  };
}

export function createInitialState() {
  const base = {
    mode: 'view', // 'view' | 'edit'
    selectedId: null,
    transformMode: 'select', // select | move | rotate | scale
    exploded: false,
    cameraPreset: 'perspective',
    cameraNonce: 0,
    measureActive: false,
    measurePoints: [],
    objects: createInitialObjects(),
    ledGroups: makeInitialLedGroups(),
    energy: sanitizeEnergy(DEFAULT_ENERGY),
    fairnessTick: 0,
    viewMode: 'city',
    grid: false,
    snap: false,
    prevStatus: {},
  };
  return finalize(base);
}

// Project data written to Save / Export.
export function serializeProject(state) {
  return {
    version: 2,
    mode: state.mode,
    transformMode: state.transformMode,
    cameraPreset: state.cameraPreset,
    exploded: state.exploded,
    viewMode: state.viewMode,
    grid: state.grid,
    snap: state.snap,
    fairnessTick: state.fairnessTick,
    energy: { ...state.energy },
    objects: state.objects,
    ledGroups: state.ledGroups.map((g) => ({ ...g })),
  };
}

// ---------------------------------------------------------------------------
// Project sanitising for Load / Import
// ---------------------------------------------------------------------------
function vec3(v, fallback, positive) {
  if (!Array.isArray(v) || v.length < 3) return [...fallback];
  const out = [Number(v[0]), Number(v[1]), Number(v[2])];
  if (out.some((n) => !Number.isFinite(n))) return [...fallback];
  if (positive) return out.map((n) => (Math.abs(n) < 0.01 ? 0.01 : n));
  return out;
}

function sanitizeProject(payload, prevNonce) {
  const base = createInitialState();
  if (!payload || typeof payload !== 'object') return { ...base, cameraNonce: prevNonce + 1 };

  const objects = Array.isArray(payload.objects) && payload.objects.length
    ? payload.objects
        .filter((o) => o && o.id && o.type && BASE_SIZE[o.type])
        .map((o) => {
          const init = base.objects.find((b) => b.id === o.id);
          const position = vec3(o.position, [0, 0, 0]);
          const rotation = vec3(o.rotation, [0, 0, 0]);
          const scale = vec3(o.scale, [1, 1, 1], true);
          const home = o.home && typeof o.home === 'object'
            ? {
                position: vec3(o.home.position, position),
                rotation: vec3(o.home.rotation, rotation),
                scale: vec3(o.home.scale, scale, true),
              }
            : init && init.home
              ? { position: [...init.home.position], rotation: [...init.home.rotation], scale: [...init.home.scale] }
              : { position: [...position], rotation: [0, 0, 0], scale: [1, 1, 1] };
          return {
            id: String(o.id),
            name: String(o.name ?? o.id),
            type: String(o.type),
            position,
            rotation,
            scale,
            color: typeof o.color === 'string' ? o.color : (DEFAULT_COLORS[o.type] || '#64748b'),
            visible: o.visible !== false,
            home,
          };
        })
    : base.objects;

  const safeObjects = objects.length ? objects : base.objects;
  const ledsIn = Array.isArray(payload.ledGroups) ? payload.ledGroups : [];
  const ledGroups = base.ledGroups.map((g) => {
    const f = ledsIn.find((x) => x && x.id === g.id);
    if (!f) return { ...g };
    const b = Number(f.brightness);
    return {
      ...g,
      on: f.on !== false,
      color: typeof f.color === 'string' ? f.color : g.color,
      brightness: Number.isFinite(b) ? Math.min(100, Math.max(5, b)) : g.brightness,
    };
  });

  const mode = payload.mode === 'edit' ? 'edit' : 'view';
  const viewMode = VIEW_MODE_IDS.includes(payload.viewMode) ? payload.viewMode : 'city';
  const cameraPreset = CAMERA_PRESETS.includes(payload.cameraPreset)
    ? payload.cameraPreset
    : VIEW_MODE_CAMERA[viewMode] || 'perspective';

  const next = {
    ...base,
    mode,
    transformMode: mode === 'edit' && ['select', 'move', 'rotate', 'scale'].includes(payload.transformMode)
      ? payload.transformMode
      : 'select',
    exploded: !!payload.exploded,
    viewMode,
    grid: !!payload.grid,
    snap: !!payload.snap,
    fairnessTick: Number.isFinite(Number(payload.fairnessTick))
      ? Math.max(0, Math.floor(Number(payload.fairnessTick)))
      : 0,
    energy: sanitizeEnergy(payload.energy || DEFAULT_ENERGY),
    cameraPreset,
    cameraNonce: prevNonce + 1,
    selectedId: null,
    measureActive: false,
    measurePoints: [],
    objects: safeObjects,
    ledGroups,
    prevStatus: {},
  };
  return finalize(next);
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------
function baseReducer(state, action) {
  switch (action.type) {
    case 'SET_MODE': {
      const mode = action.payload === 'edit' ? 'edit' : 'view';
      return { ...state, mode, transformMode: mode === 'view' ? 'select' : state.transformMode };
    }
    case 'SELECT':
      return { ...state, selectedId: action.payload };
    case 'SET_TRANSFORM':
      return { ...state, transformMode: action.payload, measureActive: false, measurePoints: [] };
    case 'TOGGLE_EXPLODED':
      return { ...state, exploded: !state.exploded };
    case 'SET_VIEW_MODE': {
      const viewMode = VIEW_MODE_IDS.includes(action.payload) ? action.payload : 'city';
      const next = {
        ...state,
        viewMode,
        cameraPreset: VIEW_MODE_CAMERA[viewMode] || state.cameraPreset,
        cameraNonce: state.cameraNonce + 1,
      };
      if (viewMode === 'exploded') next.exploded = false;
      return next;
    }
    case 'SET_CAMERA':
      return { ...state, cameraPreset: action.payload, cameraNonce: state.cameraNonce + 1 };
    case 'TOGGLE_MEASURE':
      return {
        ...state,
        measureActive: !state.measureActive,
        measurePoints: [],
        transformMode: 'select',
      };
    case 'ADD_MEASURE_POINT': {
      const pts = state.measurePoints.length >= 2
        ? [action.payload]
        : [...state.measurePoints, action.payload];
      return { ...state, measurePoints: pts };
    }
    case 'TOGGLE_LED':
      return {
        ...state,
        ledGroups: state.ledGroups.map((g) =>
          g.id === action.payload ? { ...g, on: !g.on } : g
        ),
      };
    case 'SET_LED_COLOR':
      return {
        ...state,
        ledGroups: state.ledGroups.map((g) =>
          g.id === action.payload.id ? { ...g, color: action.payload.color } : g
        ),
      };
    case 'SET_LED_BRIGHTNESS':
      return {
        ...state,
        ledGroups: state.ledGroups.map((g) =>
          g.id === action.payload.id
            ? { ...g, brightness: Math.min(100, Math.max(5, Number(action.payload.brightness) || 5)) }
            : g
        ),
      };
    case 'SET_ALL_LEDS':
      return {
        ...state,
        ledGroups: state.ledGroups.map((g) => ({ ...g, on: !!action.payload })),
      };
    case 'SET_ENERGY': {
      const merged = { ...state.energy, ...(action.payload || {}) };
      const energy = sanitizeEnergy(merged);
      return { ...state, energy };
    }
    case 'STEP_SIM':
      return { ...state, fairnessTick: state.fairnessTick + 1 };
    case 'TOGGLE_GRID':
      return { ...state, grid: !state.grid };
    case 'TOGGLE_SNAP':
      return { ...state, snap: !state.snap };
    case 'UPDATE_OBJECT':
      return {
        ...state,
        objects: state.objects.map((o) =>
          o.id === action.payload.id ? { ...o, ...action.payload.changes } : o
        ),
      };
    case 'ADD_OBJECT': {
      const payload = { ...action.payload };
      if (!payload.home) {
        payload.home = {
          position: [...(payload.position || [0, 0, 0])],
          rotation: [...(payload.rotation || [0, 0, 0])],
          scale: [...(payload.scale || [1, 1, 1])],
        };
      }
      return { ...state, objects: [...state.objects, payload] };
    }
    case 'DELETE_OBJECT':
      if (action.payload === 'base') return state;
      return {
        ...state,
        objects: state.objects.filter((o) => o.id !== action.payload),
        selectedId: state.selectedId === action.payload ? null : state.selectedId,
      };
    case 'RENAME_OBJECT':
      return {
        ...state,
        objects: state.objects.map((o) =>
          o.id === action.payload.id ? { ...o, name: action.payload.name } : o
        ),
      };
    case 'TOGGLE_VISIBILITY':
      return {
        ...state,
        objects: state.objects.map((o) =>
          o.id === action.payload ? { ...o, visible: !o.visible } : o
        ),
      };
    case 'RESET_OBJECT_TRANSFORM': {
      const fallbackInit = createInitialObjects().find((o) => o.id === action.payload);
      return {
        ...state,
        objects: state.objects.map((o) => {
          if (o.id !== action.payload) return o;
          const src = o.home || (fallbackInit && fallbackInit.home) || {
            position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1],
          };
          return {
            ...o,
            position: [...src.position],
            rotation: [...src.rotation],
            scale: [...src.scale],
          };
        }),
      };
    }
    case 'LOAD_PROJECT':
      return sanitizeProject(action.payload, state.cameraNonce);
    case 'RESET_PROJECT':
      return {
        ...createInitialState(),
        mode: state.mode,
        cameraNonce: state.cameraNonce + 1,
      };
    default:
      return state;
  }
}

function reducer(state, action) {
  return finalize(baseReducer(state, action));
}

const SceneContext = createContext(null);

export function SceneProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  return (
    <SceneContext.Provider value={{ state, dispatch }}>
      {children}
    </SceneContext.Provider>
  );
}

export function useScene() {
  const ctx = useContext(SceneContext);
  if (!ctx) throw new Error('useScene must be used within SceneProvider');
  return ctx;
}

export function useLEDGroup(id) {
  const { state } = useScene();
  return state.ledGroups.find((g) => g.id === id);
}

// Looks up the first object of a given model type (used by dashboard rows).
export function useObjectByType(type) {
  const { state } = useScene();
  return state.objects.find((o) => o.type === type) || null;
}
