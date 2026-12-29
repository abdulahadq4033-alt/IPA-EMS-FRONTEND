import { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { SceneProvider, useScene } from './store/sceneStore.jsx';
import { SceneObject } from './components/SceneObject.jsx';
import { Wiring } from './components/Wiring.jsx';
import { MeasureOverlay } from './components/MeasureOverlay.jsx';
import { Gizmo } from './components/Gizmo.jsx';
import { CameraRig } from './components/CameraRig.jsx';
import { LeftPanel } from './components/LeftPanel.jsx';
import { PropertiesPanel } from './components/PropertiesPanel.jsx';
import { BottomToolbar } from './components/BottomToolbar.jsx';
import { TopBar } from './components/TopBar.jsx';
import { ViewModeBar } from './components/ViewModeBar.jsx';
import { useTheme } from './hooks/useTheme.jsx';
import { CAMERA_VIEWS, MM_PER_UNIT, VIEW_MODE_INFO } from './utils/constants.js';
import { interaction } from './utils/interaction.js';

function AppInner() {
  const { theme, toggleTheme, isDark } = useTheme();
  const { state, dispatch } = useScene();
  const selected = state.objects.find((o) => o.id === state.selectedId);
  const viewInfo = VIEW_MODE_INFO[state.viewMode];

  // Fairness rotation cycle: advances while fairness sharing is enabled.
  useEffect(() => {
    if (!state.energy.fairness) return undefined;
    const id = window.setInterval(() => dispatch({ type: 'STEP_SIM' }), 9000);
    return () => window.clearInterval(id);
  }, [state.energy.fairness, dispatch]);

  const measureDist = state.measurePoints.length === 2
    ? Math.sqrt(
        (state.measurePoints[0][0] - state.measurePoints[1][0]) ** 2 +
        (state.measurePoints[0][1] - state.measurePoints[1][1]) ** 2 +
        (state.measurePoints[0][2] - state.measurePoints[1][2]) ** 2
      )
    : null;

  const handleMissed = () => {
    if (interaction.dragging || state.measureActive) return;
    dispatch({ type: 'SELECT', payload: null });
  };

  let hint;
  if (state.measureActive) {
    hint = 'Measure: click two points on the model. A third click starts a new measurement.';
  } else if (state.mode === 'view') {
    hint = 'View mode: drag to orbit, scroll to zoom, right-drag to pan. Click an object to inspect it.';
  } else if (!selected) {
    hint = 'Edit mode: click an object to select it, then use Move, Rotate or Scale.';
  } else if (state.transformMode === 'select') {
    hint = `Selected "${selected.name}". Pick Move, Rotate or Scale to change it with the gizmo.`;
  } else if (state.exploded) {
    hint = 'Exploded view is active. Gizmo changes are applied to the real object positions.';
  } else {
    hint = `Dragging the gizmo edits "${selected.name}". Orbit is paused while you drag.`;
  }

  return (
    <div className="app">
      <TopBar
        theme={theme}
        toggleTheme={toggleTheme}
        isDark={isDark}
        mode={state.mode}
        setMode={(m) => dispatch({ type: 'SET_MODE', payload: m })}
        dispatch={dispatch}
        state={state}
      />

      <ViewModeBar />

      <main className="main">
        <aside className="leftpanel">
          <LeftPanel />
        </aside>

        <section className="viewport">
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{
              position: CAMERA_VIEWS.perspective.position,
              fov: 45,
              near: 0.1,
              far: 220,
            }}
            gl={{ antialias: true, preserveDrawingBuffer: true }}
            onPointerMissed={handleMissed}
          >
            <color attach="background" args={[isDark ? '#060b16' : '#eef2f7']} />
            <fog attach="fog" args={[isDark ? '#060b16' : '#eef2f7', 58, 140]} />

            <hemisphereLight
              args={[isDark ? '#9db4e0' : '#ffffff', isDark ? '#162033' : '#b8c0cc', isDark ? 0.6 : 0.5]}
            />
            <ambientLight intensity={isDark ? 0.3 : 0.22} />
            <directionalLight
              position={[16, 24, 14]}
              intensity={isDark ? 1.65 : 1.7}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
              shadow-camera-left={-18}
              shadow-camera-right={18}
              shadow-camera-top={17}
              shadow-camera-bottom={-17}
              shadow-camera-near={1}
              shadow-camera-far={70}
              shadow-bias={-0.0004}
            />
            <directionalLight position={[-14, 12, -12]} intensity={isDark ? 0.45 : 0.45} color="#8fb8ff" />
            <directionalLight position={[-16, 9, 14]} intensity={isDark ? 0.35 : 0.25} color="#ffd9a0" />

            <OrbitControls
              makeDefault
              enableDamping
              dampingFactor={0.08}
              minDistance={6}
              maxDistance={80}
              maxPolarAngle={Math.PI / 2 - 0.02}
              target={CAMERA_VIEWS.perspective.target}
            />

            <CameraRig />

            <group>
              {state.objects.map((o) => (
                <SceneObject key={o.id} obj={o} />
              ))}
              <Wiring />
            </group>

            {state.grid && (
              <gridHelper
                args={[48, 48, isDark ? '#22d3ee' : '#64748b', isDark ? '#1e3a5f' : '#cbd5e1']}
                position={[0, -0.36, 0]}
              />
            )}

            <Gizmo />
            <MeasureOverlay />
          </Canvas>

          <div className="hud hud-tl">
            <span className={`mode-badge ${state.mode}`}>
              {state.mode === 'edit' ? 'EDIT MODE' : 'VIEW MODE'}
            </span>
            <span className="hud-chip accent-blue">{viewInfo ? viewInfo.label : 'City'} VIEW</span>
            {state.exploded && <span className="hud-chip accent">EXPLODED VIEW</span>}
            {state.measureActive && <span className="hud-chip accent">MEASURE</span>}
          </div>

          <div className="hud hud-tr">
            <span className="hud-chip">Scale: 1 unit = {MM_PER_UNIT} mm (provisional)</span>
          </div>

          {state.measureActive && (
            <div className="measure-hud">
              {measureDist !== null ? (
                <>
                  <span className="measure-label">Distance</span>
                  <strong>{Math.round(measureDist * MM_PER_UNIT * 10) / 10} mm</strong>
                  <span className="muted">provisional scale</span>
                </>
              ) : (
                <span>{state.measurePoints.length} of 2 points placed</span>
              )}
            </div>
          )}

          <div className="hud hud-bl">{hint}</div>
        </section>

        <aside className="rightpanel">
          <PropertiesPanel />
        </aside>
      </main>

      <footer className="toolbar">
        <BottomToolbar
          mode={state.mode}
          transformMode={state.transformMode}
          setTransformMode={(m) => dispatch({ type: 'SET_TRANSFORM', payload: m })}
          dispatch={dispatch}
          state={state}
        />
      </footer>
    </div>
  );
}

export function App() {
  return (
    <SceneProvider>
      <AppInner />
    </SceneProvider>
  );
}

export default App;
