import { useRef, useState, useEffect } from 'react';
import { serializeProject } from '../store/sceneStore.jsx';

const STORAGE_KEY = 'ipa-ems-project';

export function TopBar({ theme, toggleTheme, isDark, mode, setMode, dispatch, state }) {
  const fileInputRef = useRef(null);
  const [status, setStatus] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const notify = (msg, kind = 'ok') => {
    setStatus({ msg, kind });
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setStatus(null), 3200);
  };

  const handleSave = () => {
    try {
      const data = serializeProject(state);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      notify('Project saved in this browser.');
    } catch (e) {
      notify('Save failed: ' + e.message, 'err');
    }
  };

  const handleLoad = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        notify('No saved project found in this browser.', 'err');
        return;
      }
      dispatch({ type: 'LOAD_PROJECT', payload: JSON.parse(raw) });
      notify('Saved project loaded.');
    } catch (e) {
      notify('Load failed: ' + e.message, 'err');
    }
  };

  const handleExport = () => {
    try {
      const data = serializeProject(state);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ipa-ems-project.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      notify('Project exported as JSON.');
    } catch (e) {
      notify('Export failed: ' + e.message, 'err');
    }
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        dispatch({ type: 'LOAD_PROJECT', payload: parsed });
        notify('Project imported.');
      } catch (err) {
        notify('Import failed: ' + err.message, 'err');
      }
    };
    reader.onerror = () => notify('Import failed: could not read the file.', 'err');
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleScreenshot = () => {
    try {
      const canvas = document.querySelector('canvas');
      if (!canvas) {
        notify('Screenshot failed: 3D view not found.', 'err');
        return;
      }
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ipa-ems-screenshot.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      notify('Screenshot saved as PNG.');
    } catch (e) {
      notify('Screenshot failed: ' + e.message, 'err');
    }
  };

  const handleReset = () => {
    if (!window.confirm('Reset the project to its default layout and LED states?')) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // ignore storage errors
    }
    dispatch({ type: 'RESET_PROJECT' });
    notify('Project reset to defaults.');
  };

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark">⚡</span>
        <div>
          <div className="logo">IPA-EMS <span>3D Studio</span></div>
          <div className="title">Intelligent Priority-Aware Energy Management System</div>
        </div>
      </div>

      <div className="toggle" role="group" aria-label="Mode">
        <button className={mode === 'view' ? 'active' : ''} onClick={() => setMode('view')}>View</button>
        <button className={mode === 'edit' ? 'active' : ''} onClick={() => setMode('edit')}>Edit</button>
      </div>

      <button className="btn ghost" onClick={toggleTheme} title="Toggle light / dark theme">
        {isDark ? '☀ Light' : '☾ Dark'}
      </button>

      {status && (
        <span className={`status-pill ${status.kind === 'err' ? 'err' : ''}`}>{status.msg}</span>
      )}

      <div className="spacer" />

      <div className="top-actions">
        <button className="btn" onClick={handleSave} title="Save project in this browser">Save</button>
        <button className="btn" onClick={handleLoad} title="Load the project saved in this browser">Load</button>
        <button className="btn" onClick={handleExport} title="Download project as JSON">Export</button>
        <button className="btn" onClick={() => fileInputRef.current?.click()} title="Import a project JSON file">Import</button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          style={{ display: 'none' }}
          onChange={handleImport}
        />
        <button className="btn" onClick={handleScreenshot} title="Download a PNG screenshot of the 3D view">Screenshot</button>
        <button className="btn danger" onClick={handleReset} title="Reset to the default project">Reset</button>
      </div>
    </header>
  );
}
