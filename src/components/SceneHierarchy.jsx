import { useState } from 'react';
import { useScene } from '../store/sceneStore.jsx';
import {
  ZONES, zoneOfType, DEFAULT_COLORS, TYPE_LABELS, ADDABLE_TYPES, MM_PER_UNIT,
} from '../utils/constants.js';

export function SceneHierarchy() {
  const { state, dispatch } = useScene();
  const [collapsed, setCollapsed] = useState({});
  const [addType, setAddType] = useState('solar');

  const toggleGroup = (id) =>
    setCollapsed((c) => ({ ...c, [id]: !c[id] }));

  const addObject = () => {
    const count = state.objects.filter((o) => o.type === addType).length;
    const newId = `${addType}_${Date.now().toString(36)}`;
    const label = TYPE_LABELS[addType] || addType;
    const position = [1.8, 0, 0];
    dispatch({
      type: 'ADD_OBJECT',
      payload: {
        id: newId,
        name: `${label} ${count + 1}`,
        type: addType,
        position,
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
        color: DEFAULT_COLORS[addType] || '#64748b',
        visible: true,
        home: { position: [...position], rotation: [0, 0, 0], scale: [1, 1, 1] },
      },
    });
    dispatch({ type: 'SELECT', payload: newId });
  };

  return (
    <div className="hierarchy">
      <div className="panel-heading">
        <span>Scene Hierarchy</span>
        <span className="count-badge">{state.objects.length}</span>
      </div>

      {ZONES.map((zone) => {
        const items = state.objects.filter((o) => zoneOfType(o.type) === zone.id);
        if (!items.length) return null;
        const isClosed = !!collapsed[zone.id];
        return (
          <div className="zone-group" key={zone.id}>
            <button className="zone-header" onClick={() => toggleGroup(zone.id)}>
              <span className={`chevron ${isClosed ? '' : 'open'}`}>▸</span>
              <span className="zone-name">{zone.label}</span>
              <span className="zone-count">{items.length}</span>
            </button>
            {!isClosed && (
              <div className="zone-items">
                {items.map((o) => (
                  <div
                    key={o.id}
                    className={`tree-item ${state.selectedId === o.id ? 'selected' : ''} ${o.visible ? '' : 'hidden-item'}`}
                    onClick={() => dispatch({ type: 'SELECT', payload: o.id })}
                    title={`${o.name} — X ${Math.round(o.position[0] * MM_PER_UNIT)} mm, Z ${Math.round(o.position[2] * MM_PER_UNIT)} mm`}
                  >
                    <span className="swatch" style={{ background: o.color }} />
                    <span className="tree-name">{o.name}</span>
                    <button
                      className="eye-btn"
                      title={o.visible ? 'Hide object' : 'Show object'}
                      onClick={(e) => {
                        e.stopPropagation();
                        dispatch({ type: 'TOGGLE_VISIBILITY', payload: o.id });
                      }}
                    >
                      {o.visible ? '👁' : '🚫'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <div className="library">
        <div className="library-title">Component Library</div>
        <select value={addType} onChange={(e) => setAddType(e.target.value)}>
          {ADDABLE_TYPES.map((t) => (
            <option key={t} value={t}>{TYPE_LABELS[t] || t}</option>
          ))}
        </select>
        <button className="btn primary" onClick={addObject}>＋ Add Component</button>
        <p className="hint-text">
          New components are added at the centre road and can be moved with the Move tool.
        </p>
      </div>
    </div>
  );
}
