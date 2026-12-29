import { useEffect, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { TransformControls as ThreeTransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { useScene } from '../store/sceneStore.jsx';
import { getObjectExplodedOffset } from '../utils/constants.js';
import { getObjectRef } from './objectRegistry.js';
import { interaction } from '../utils/interaction.js';

// One shared transform gizmo, attached imperatively to the selected object's
// world-space group. OrbitControls is disabled while dragging.
export function Gizmo() {
  const { camera, gl, scene } = useThree();
  const orbit = useThree((s) => s.controls);
  const { state, dispatch } = useScene();
  const [tc, setTc] = useState(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const orbitRef = useRef(orbit);
  orbitRef.current = orbit;

  useEffect(() => {
    let controls;
    try {
      controls = new ThreeTransformControls(camera, gl.domElement);
    } catch (err) {
      console.error('Transform gizmo could not be created:', err);
      return undefined;
    }
    controls.setSize(0.85);
    const helper = controls.getHelper ? controls.getHelper() : controls;
    scene.add(helper);

    const onDrag = (e) => {
      interaction.dragging = !!e.value;
      if (orbitRef.current) orbitRef.current.enabled = !e.value;
    };

    const onUp = () => {
      const st = stateRef.current;
      if (st.selectedId) {
        const target = getObjectRef(st.selectedId);
        const obj = st.objects.find((o) => o.id === st.selectedId);
        if (target && obj) {
          const off = getObjectExplodedOffset(obj, st.viewMode, st.exploded);
          dispatch({
            type: 'UPDATE_OBJECT',
            payload: {
              id: obj.id,
              changes: {
                position: [
                  target.position.x - off[0],
                  target.position.y - off[1],
                  target.position.z - off[2],
                ],
                rotation: [target.rotation.x, target.rotation.y, target.rotation.z],
                scale: [target.scale.x, target.scale.y, target.scale.z],
              },
            },
          });
        }
      }
      window.setTimeout(() => { interaction.dragging = false; }, 60);
    };

    controls.addEventListener('dragging-changed', onDrag);
    controls.addEventListener('mouseUp', onUp);
    setTc(controls);

    return () => {
      controls.removeEventListener('dragging-changed', onDrag);
      controls.removeEventListener('mouseUp', onUp);
      controls.detach();
      scene.remove(helper);
      if (typeof controls.dispose === 'function') controls.dispose();
      if (orbitRef.current) orbitRef.current.enabled = true;
      interaction.dragging = false;
      helper.traverse?.((o) => {
        if (o.geometry) o.geometry.dispose?.();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose?.());
          else o.material.dispose?.();
        }
      });
    };
  }, [camera, gl, scene, dispatch]);

  const selected = state.objects.find((o) => o.id === state.selectedId);
  const enabled =
    state.mode === 'edit' &&
    state.transformMode !== 'select' &&
    !!selected &&
    selected.visible !== false;
  const mode = state.transformMode === 'move'
    ? 'translate'
    : state.transformMode;

  useEffect(() => {
    if (!tc) return;
    if (!enabled) {
      if (tc.object) tc.detach();
      return;
    }
    const target = getObjectRef(state.selectedId);
    if (!target) {
      if (tc.object) tc.detach();
      return;
    }
    tc.setMode(mode);
    tc.setSpace(mode === 'scale' ? 'local' : 'world');
    tc.translationSnap = state.snap ? 0.25 : null;
    tc.rotationSnap = state.snap ? Math.PI / 24 : null;
    tc.scaleSnap = state.snap ? 0.1 : null;
    tc.attach(target);
  }, [tc, enabled, mode, state.selectedId, state.exploded, state.viewMode, state.snap]);

  return null;
}
