import { useScene } from '../store/sceneStore.jsx';
import { VIEW_MODES, VIEW_MODE_INFO } from '../utils/constants.js';

export function ViewModeBar() {
  const { state, dispatch } = useScene();
  const info = VIEW_MODE_INFO[state.viewMode];

  return (
    <div className="modebar">
      <span className="modebar-label">VIEW</span>
      <div className="modebar-modes" role="group" aria-label="Visualisation mode">
        {VIEW_MODES.map((m) => (
          <button
            key={m.id}
            className={`mode-btn ${state.viewMode === m.id ? 'active' : ''}`}
            title={m.desc}
            onClick={() => dispatch({ type: 'SET_VIEW_MODE', payload: m.id })}
          >
            <span className="mode-icon">{m.icon}</span>{m.label}
          </button>
        ))}
      </div>
      <span className="modebar-desc">{info ? info.desc : ''}</span>
      <span className="modebar-spacer" />
      <span className="status-pill sim-pill">SIMULATED VALUES · NOT HARDWARE READINGS</span>
    </div>
  );
}
