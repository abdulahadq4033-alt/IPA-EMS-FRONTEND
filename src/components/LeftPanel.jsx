import { useState } from 'react';
import { SceneHierarchy } from './SceneHierarchy.jsx';
import { EnergyDashboard } from './EnergyDashboard.jsx';

export function LeftPanel() {
  const [tab, setTab] = useState('scene');
  return (
    <div className="leftpanel-inner">
      <div className="panel-tabs" role="tablist">
        <button
          className={`panel-tab ${tab === 'scene' ? 'active' : ''}`}
          onClick={() => setTab('scene')}
        >
          Scene
        </button>
        <button
          className={`panel-tab ${tab === 'dash' ? 'active' : ''}`}
          onClick={() => setTab('dash')}
        >
          EMS Dashboard
        </button>
      </div>
      {tab === 'scene' ? <SceneHierarchy /> : <EnergyDashboard />}
    </div>
  );
}
