import { useEffect, useState } from 'react';
import { useScene } from '../store/sceneStore.jsx';
import {
  BASE_SIZE, MM_PER_UNIT, COMPONENT_INFO, TYPE_LABELS, LED_GROUPS_INITIAL,
  CONSUMER_BY_TYPE, GENERATOR_TYPES, HARDWARE_TYPES, priorityColor,
} from '../utils/constants.js';
import { STATUS_INFO, LED_STATE_INFO } from '../utils/simulation.js';

const round = (n, d = 1) => {
  const p = 10 ** d;
  return Math.round(n * p) / p;
};

const HARDWARE_ROLE = {
  esp32: 'Central EMS controller. Runs the priority-aware allocation logic and drives the two ULN2803A driver stages in this design concept.',
  uln2803: '8-channel Darlington driver stage. Switches LED groups from low-current ESP32 outputs.',
  ina219: 'Measures the installed 5 V LED supply branch only. It does not measure the eight consumer buildings.',
  powersupply: '5 V DC supply for the logic and LED circuits. The current rating must be verified before construction.',
  ledterm: '12 terminal blocks for the 12 LED groups (44 LEDs): 4 generation groups x 3 LEDs and 8 consumer groups x 4 LEDs. Channel assignment is NOT defined.',
};

function NumInput({ value, onCommit, step = 1, disabled = false, min }) {
  const [draft, setDraft] = useState(String(round(value, 2)));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(String(round(value, 2)));
  }, [value, focused]);

  return (
    <input
      type="number"
      step={step}
      min={min}
      disabled={disabled}
      value={draft}
      onFocus={() => setFocused(true)}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        const n = parseFloat(raw);
        if (Number.isFinite(n)) onCommit(n);
      }}
      onBlur={() => {
        setFocused(false);
        const n = parseFloat(draft);
        if (Number.isFinite(n)) onCommit(n);
        else setDraft(String(round(value, 2)));
      }}
    />
  );
}

function StatusChip({ info }) {
  if (!info) return null;
  return <span className={`status-chip tone-${info.tone}`}>{info.label}</span>;
}

function EnergyInfo({ obj }) {
  const { state } = useScene();
  const { sim, ledStatus } = state;
  const led = ledStatus[obj.type] || ledStatus[obj.id];
  const ledInfo = led ? LED_STATE_INFO[led.state] : null;
  const consumer = CONSUMER_BY_TYPE[obj.type];

  if (consumer) {
    const c = sim.consumers.find((x) => x.type === consumer.type);
    if (!c) return null;
    const info = STATUS_INFO[c.status];
    const pct = c.demand > 0 ? Math.round((c.allocated / c.demand) * 100) : 0;
    return (
      <div className="section energy-section">
        <div className="section-title"><span>Energy Status</span><span className="muted">simulated</span></div>
        <div className="kv"><span>Building</span><strong>{obj.name}</strong></div>
        <div className="kv"><span>Priority score</span><strong style={{ color: priorityColor(c.priority) }}>{c.priority}</strong></div>
        <div className="kv"><span>Power demand</span><strong>{c.demand} kW</strong></div>
        <div className="kv"><span>Allocated power</span><strong>{c.allocated} kW ({pct}%)</strong></div>
        <div className="kv"><span>Supply status</span><StatusChip info={info} /></div>
        <div className="kv"><span>Load type</span><strong>{c.flexible ? 'Flexible (can be deferred)' : 'Critical'}</strong></div>
        <div className="kv"><span>Connection status</span><strong>{c.allocated > 0.05 ? 'Active' : c.status === 'deferred' ? 'Waiting' : 'Disconnected'}</strong></div>
        <div className="kv"><span>LED group</span><strong>{ledInfo ? ledInfo.label : '—'}</strong></div>
        <p className="info-text">
          Connection path: Generation source → EMS Controller (ESP32) → Distribution bus → {obj.name} terminal.
        </p>
        <p className="hint-text">Simulated allocation value. Not a hardware measurement.</p>
      </div>
    );
  }

  if (GENERATOR_TYPES.includes(obj.type)) {
    let rows;
    if (obj.type === 'battery') {
      const b = sim.generation.battery;
      rows = [
        ['Source type', 'Battery storage'],
        ['Operating status', b.status],
        ['Charge', `${b.percent}% (${b.level} / ${b.capacity} kWh)`],
        ['Discharge power', `${b.discharge} kW`],
        ['Charge power', `${b.charge} kW`],
        ['Connection status', sim.available > 0.05 ? 'Active to EMS controller' : 'Standby'],
        ['LED group', ledInfo ? ledInfo.label : '—'],
      ];
    } else {
      const g = sim.generation[obj.type];
      rows = [
        ['Source type', TYPE_LABELS[obj.type]],
        ['Simulated generation', `${g.output} kW of ${g.max} kW`],
        ['Operating status', g.status],
        ['Connection status', g.output > 0.05 ? 'Active to EMS controller' : 'Standby'],
        ['LED group', ledInfo ? ledInfo.label : '—'],
      ];
    }
    return (
      <div className="section energy-section">
        <div className="section-title"><span>Generation Status</span><span className="muted">simulated</span></div>
        {rows.map(([k, v]) => (
          <div className="kv" key={k}><span>{k}</span><strong>{v}</strong></div>
        ))}
        <p className="info-text">Connection path: {obj.name} → generation feeder → EMS Controller (ESP32).</p>
        <p className="hint-text">Simulated value. Not a hardware measurement.</p>
      </div>
    );
  }

  if (HARDWARE_TYPES.includes(obj.type)) {
    return (
      <div className="section energy-section">
        <div className="section-title"><span>Hardware Role</span><span className="muted">conceptual</span></div>
        <p className="info-text">{HARDWARE_ROLE[obj.type]}</p>
        <div className="kv"><span>System role</span><strong>{obj.type === 'esp32' ? 'EMS controller' : obj.type === 'ina219' ? 'Branch sensor' : obj.type === 'powersupply' ? '5 V supply' : obj.type === 'ledterm' ? 'LED outputs' : 'LED driver'}</strong></div>
        {obj.type === 'ina219' && (
          <div className="kv"><span>Measured branch</span><strong>5 V LED feed only</strong></div>
        )}
        <p className="hint-text">
          Wiring is conceptual. GPIO assignments, channel mapping and wire gauges are not defined.
        </p>
      </div>
    );
  }

  return null;
}

function LEDControls({ disabled }) {
  const { state, dispatch } = useScene();
  const total = state.ledGroups.reduce(
    (sum, g) => {
      const init = LED_GROUPS_INITIAL.find((x) => x.id === g.id);
      return sum + (init ? (g.id === 'solar' || g.id === 'wind' || g.id === 'thermal' || g.id === 'battery' ? 3 : 4) : 0);
    },
    0
  );
  return (
    <div className="section">
      <div className="section-title">
        <span>LED Groups</span>
        <span className="muted">{state.ledGroups.length} groups · {total} LEDs</span>
      </div>
      <div className="led-actions">
        <button className="btn tiny" disabled={disabled} onClick={() => dispatch({ type: 'SET_ALL_LEDS', payload: true })}>All ON</button>
        <button className="btn tiny" disabled={disabled} onClick={() => dispatch({ type: 'SET_ALL_LEDS', payload: false })}>All OFF</button>
      </div>
      {state.ledGroups.map((g) => {
        const st = state.ledStatus?.[g.id];
        const info = LED_STATE_INFO[st?.state] || { label: '—', tone: 'muted' };
        return (
          <div className="led-block" key={g.id}>
            <div className="led-row">
              <span
                className={`led-dot ${g.on ? 'on' : ''}`}
                style={{
                  background: g.on ? (st?.color || g.color) : '#475569',
                  boxShadow: g.on ? `0 0 8px ${st?.color || g.color}` : 'none',
                }}
              />
              <span className="led-name">{g.name}</span>
              <span className={`status-chip tone-${info.tone}`}>{info.label}</span>
              <button
                className={`switch ${g.on ? 'on' : ''}`}
                disabled={disabled}
                onClick={() => dispatch({ type: 'TOGGLE_LED', payload: g.id })}
                title={g.on ? 'Disable this LED group' : 'Enable this LED group'}
              >
                <span className="knob" />
              </button>
              <input
                type="color"
                className="color-mini"
                value={g.color}
                disabled={disabled}
                onChange={(e) => dispatch({ type: 'SET_LED_COLOR', payload: { id: g.id, color: e.target.value } })}
                title="LED group colour (used when powered)"
              />
            </div>
            <div className="led-brightness">
              <span className="muted">Brightness {g.brightness ?? 70}%</span>
              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={g.brightness ?? 70}
                disabled={disabled || !g.on}
                onChange={(e) => dispatch({ type: 'SET_LED_BRIGHTNESS', payload: { id: g.id, brightness: Number(e.target.value) } })}
              />
            </div>
          </div>
        );
      })}
      <p className="hint-text">
        States follow the simulation: powered, waiting, fault or disabled. ON/OFF, colour and brightness are software controls only.
      </p>
    </div>
  );
}

export function PropertiesPanel() {
  const { state, dispatch } = useScene();
  const isEdit = state.mode === 'edit';
  const id = state.selectedId;
  const obj = state.objects.find((o) => o.id === id);

  const dist = state.measurePoints.length === 2
    ? Math.sqrt(
        (state.measurePoints[0][0] - state.measurePoints[1][0]) ** 2 +
        (state.measurePoints[0][1] - state.measurePoints[1][1]) ** 2 +
        (state.measurePoints[0][2] - state.measurePoints[1][2]) ** 2
      )
    : null;

  if (!obj) {
    return (
      <div className="properties">
        <div className="panel-heading"><span>Properties</span></div>
        {state.measureActive ? (
          <div className="card measure-card">
            <div className="card-title">Measure Tool</div>
            <p>
              Click two points on the model.
              {' '}A third click starts a new measurement.
            </p>
            <div className="measure-result">
              {state.measurePoints.length === 0 && <span>0 of 2 points placed</span>}
              {state.measurePoints.length === 1 && <span>1 of 2 points placed</span>}
              {dist !== null && (
                <>
                  <strong>{round(dist * MM_PER_UNIT, 1)} mm</strong>
                  <span className="muted">provisional scale · 1 unit = {MM_PER_UNIT} mm</span>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="info-box">
            Select an object in the 3D view or the Scene Hierarchy to inspect it.
            {!isEdit && <div className="muted" style={{ marginTop: 6 }}>Switch to <strong>Edit</strong> to move and edit objects.</div>}
          </div>
        )}

        <div className="info-box subtle">
          <strong>Provisional data.</strong> All dimensions and positions use 1 unit = {MM_PER_UNIT} mm.
          Replace them with real measurements before construction.
        </div>

        <LEDControls disabled={false} />
        <ElectronicsInfo />
      </div>
    );
  }

  const type = obj.type;
  const size = BASE_SIZE[type] || [1, 1, 1];
  const pos = obj.position || [0, 0, 0];
  const rot = obj.rotation || [0, 0, 0];
  const scl = obj.scale || [1, 1, 1];
  const dims = [size[0] * scl[0] * MM_PER_UNIT, size[1] * scl[1] * MM_PER_UNIT, size[2] * scl[2] * MM_PER_UNIT];

  const update = (changes) => dispatch({ type: 'UPDATE_OBJECT', payload: { id, changes } });

  const setPosAxis = (axis, mm) => {
    const next = [...pos];
    next[axis] = mm / MM_PER_UNIT;
    update({ position: next });
  };
  const setRotAxis = (axis, deg) => {
    const next = [...rot];
    next[axis] = (deg * Math.PI) / 180;
    update({ rotation: next });
  };
  const setScaleAxis = (axis, val) => {
    const next = [...scl];
    next[axis] = Math.max(0.05, val);
    update({ scale: next });
  };
  const setDimAxis = (axis, mm) => {
    const next = [...scl];
    next[axis] = Math.max(0.05, mm / (size[axis] * MM_PER_UNIT));
    update({ scale: next });
  };

  const handleDuplicate = () => {
    const newId = `${id}_copy_${Date.now().toString(36)}`;
    const newPos = [pos[0] + 0.8, pos[1], pos[2] + 0.8];
    dispatch({
      type: 'ADD_OBJECT',
      payload: {
        ...obj,
        id: newId,
        name: `${obj.name} Copy`,
        position: newPos,
        rotation: [...rot],
        scale: [...scl],
        home: { position: [...newPos], rotation: [...rot], scale: [...scl] },
      },
    });
    dispatch({ type: 'SELECT', payload: newId });
  };

  const handleDelete = () => {
    if (type === 'base') return;
    if (!window.confirm(`Delete "${obj.name}"?`)) return;
    dispatch({ type: 'DELETE_OBJECT', payload: id });
  };

  const handleReset = () => dispatch({ type: 'RESET_OBJECT_TRANSFORM', payload: id });

  return (
    <div className="properties">
      <div className="panel-heading">
        <span>Properties</span>
        <span className="type-chip">{TYPE_LABELS[type] || type}</span>
      </div>

      {!isEdit && (
        <div className="info-box subtle">
          Read-only in View mode. Switch to <strong>Edit</strong> to change properties.
        </div>
      )}

      <EnergyInfo obj={obj} />

      <div className="section">
        <div className="section-title">Identity</div>
        <label className="field">
          <span>Name</span>
          <input
            type="text"
            value={obj.name}
            disabled={!isEdit}
            onChange={(e) => dispatch({ type: 'RENAME_OBJECT', payload: { id, name: e.target.value } })}
          />
        </label>
        <div className="field-row">
          <label className="field inline">
            <span>Colour</span>
            <input
              type="color"
              value={obj.color || '#64748b'}
              disabled={!isEdit}
              onChange={(e) => update({ color: e.target.value })}
            />
          </label>
          <label className="field inline checkbox">
            <input
              type="checkbox"
              checked={obj.visible !== false}
              disabled={!isEdit}
              onChange={() => dispatch({ type: 'TOGGLE_VISIBILITY', payload: id })}
            />
            <span>Visible</span>
          </label>
        </div>
      </div>

      <div className="section">
        <div className="section-title">
          <span>Position</span>
          <span className="muted">mm · world space · provisional</span>
        </div>
        <div className="grid3">
          {['X', 'Y', 'Z'].map((label, axis) => (
            <label className="field small" key={label}>
              <span>{label}</span>
              <NumInput
                value={pos[axis] * MM_PER_UNIT}
                step={10}
                disabled={!isEdit}
                onCommit={(mm) => setPosAxis(axis, mm)}
              />
            </label>
          ))}
        </div>
      </div>

      <div className="section">
        <div className="section-title"><span>Rotation</span><span className="muted">degrees</span></div>
        <div className="grid3">
          {['X', 'Y', 'Z'].map((label, axis) => (
            <label className="field small" key={label}>
              <span>{label}</span>
              <NumInput
                value={(rot[axis] * 180) / Math.PI}
                step={5}
                disabled={!isEdit}
                onCommit={(deg) => setRotAxis(axis, deg)}
              />
            </label>
          ))}
        </div>
      </div>

      <div className="section">
        <div className="section-title">
          <span>Dimensions</span>
          <span className="muted">mm · provisional</span>
        </div>
        <div className="grid3">
          <label className="field small">
            <span>Width (X)</span>
            <NumInput value={dims[0]} step={10} min={1} disabled={!isEdit} onCommit={(mm) => setDimAxis(0, mm)} />
          </label>
          <label className="field small">
            <span>Height (Y)</span>
            <NumInput value={dims[1]} step={10} min={1} disabled={!isEdit} onCommit={(mm) => setDimAxis(1, mm)} />
          </label>
          <label className="field small">
            <span>Depth (Z)</span>
            <NumInput value={dims[2]} step={10} min={1} disabled={!isEdit} onCommit={(mm) => setDimAxis(2, mm)} />
          </label>
        </div>
        <div className="grid3" style={{ marginTop: 6 }}>
          {['Sx', 'Sy', 'Sz'].map((label, axis) => (
            <label className="field small" key={label}>
              <span>{label}</span>
              <NumInput
                value={scl[axis]}
                step={0.05}
                min={0.05}
                disabled={!isEdit}
                onCommit={(v) => setScaleAxis(axis, v)}
              />
            </label>
          ))}
        </div>
      </div>

      <div className="btn-row">
        <button className="btn" disabled={!isEdit || type === 'base'} onClick={handleDuplicate}>Duplicate</button>
        <button className="btn" disabled={!isEdit} onClick={handleReset}>Reset transform</button>
        <button className="btn danger" disabled={!isEdit || type === 'base'} onClick={handleDelete}>Delete</button>
      </div>
      {type === 'base' && (
        <p className="hint-text">The common platform cannot be duplicated or deleted.</p>
      )}

      {COMPONENT_INFO[type] && (
        <div className="section">
          <div className="section-title">About this component</div>
          <p className="info-text">{COMPONENT_INFO[type]}</p>
        </div>
      )}

      <LEDControls disabled={false} />
      <ElectronicsInfo />
    </div>
  );
}

function ElectronicsInfo() {
  return (
    <details className="section electronics-info">
      <summary>Electronics — component functions</summary>
      <div className="info-list">
        <div><strong>ESP32</strong><p>{COMPONENT_INFO.esp32}</p></div>
        <div><strong>2 × ULN2803A</strong><p>{COMPONENT_INFO.uln2803}</p></div>
        <div><strong>INA219</strong><p>{COMPONENT_INFO.ina219}</p></div>
        <div><strong>LED connection terminals</strong><p>{COMPONENT_INFO.ledterm}</p></div>
        <div><strong>5V Power Supply</strong><p>{COMPONENT_INFO.powersupply}</p></div>
      </div>
      <p className="hint-text">
        The wiring shown in the 3D view is conceptual only. GPIO assignments, wire gauges and
        electrical connections are not specified and must be verified before building.
      </p>
    </details>
  );
}
