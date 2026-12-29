import { CAMERA_PRESETS } from '../utils/constants.js';

export function BottomToolbar({ mode, transformMode, setTransformMode, dispatch, state }) {
  const isEdit = mode === 'edit';

  const tools = [
    { id: 'select', label: 'Select', icon: '▣' },
    { id: 'move', label: 'Move', icon: '✥' },
    { id: 'rotate', label: 'Rotate', icon: '⟳' },
    { id: 'scale', label: 'Scale', icon: '⤢' },
  ];

  return (
    <div className="toolbar-inner">
      <div className="tool-group" role="group" aria-label="Transform tools">
        {tools.map((t) => (
          <button
            key={t.id}
            className={`tool-btn ${transformMode === t.id && !state.measureActive ? 'active' : ''}`}
            disabled={!isEdit}
            title={isEdit ? `${t.label} tool` : 'Switch to Edit mode to use transform tools'}
            onClick={() => setTransformMode(t.id)}
          >
            <span className="tool-icon">{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      <div className="tool-sep" />

      <div className="tool-group">
        <button
          className={`tool-btn ${state.measureActive ? 'active' : ''}`}
          title="Measure the distance between two points"
          onClick={() => dispatch({ type: 'TOGGLE_MEASURE' })}
        >
          <span className="tool-icon">↔</span>Measure
        </button>
        <button
          className={`tool-btn ${state.exploded ? 'active' : ''}`}
          title="Separate zones to inspect objects and restore them"
          onClick={() => dispatch({ type: 'TOGGLE_EXPLODED' })}
        >
          <span className="tool-icon">⧉</span>{state.exploded ? 'Restore View' : 'Exploded View'}
        </button>
      </div>

      <div className="tool-sep" />

      <div className="tool-group">
        <button
          className={`tool-btn ${state.grid ? 'active' : ''}`}
          title="Show or hide the ground grid"
          onClick={() => dispatch({ type: 'TOGGLE_GRID' })}
        >
          <span className="tool-icon">▦</span>Grid
        </button>
        <button
          className={`tool-btn ${state.snap ? 'active' : ''}`}
          title="Snap gizmo moves, rotations and scales"
          onClick={() => dispatch({ type: 'TOGGLE_SNAP' })}
        >
          <span className="tool-icon">⌗</span>Snap
        </button>
      </div>

      <div className="tool-sep" />

      <div className="tool-group">
        <button
          className="tool-btn"
          title="Reset the camera to the default perspective view"
          onClick={() => dispatch({ type: 'SET_CAMERA', payload: 'perspective' })}
        >
          <span className="tool-icon">⌂</span>Reset View
        </button>
      </div>

      <div className="tool-sep" />

      <div className="tool-group">
        <span className="tool-label">Camera</span>
        {CAMERA_PRESETS.map((v) => (
          <button
            key={v}
            className={`tool-btn compact ${state.cameraPreset === v ? 'active' : ''}`}
            title={`${v[0].toUpperCase() + v.slice(1)} camera view`}
            onClick={() => dispatch({ type: 'SET_CAMERA', payload: v })}
          >
            {v[0].toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
