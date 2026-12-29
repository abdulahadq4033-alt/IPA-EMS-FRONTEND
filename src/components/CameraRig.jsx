import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useScene } from '../store/sceneStore.jsx';
import { CAMERA_VIEWS } from '../utils/constants.js';

// Moves the camera smoothly when a camera preset is chosen or Reset View is used.
export function CameraRig() {
  const { state } = useScene();
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls);
  const controlsRef = useRef(controls);
  controlsRef.current = controls;
  const anim = useRef(null);

  useEffect(() => {
    const view = CAMERA_VIEWS[state.cameraPreset] || CAMERA_VIEWS.perspective;
    const c = controlsRef.current;
    anim.current = {
      t: 0,
      fromPos: camera.position.clone(),
      fromTarget: c && c.target ? c.target.clone() : new THREE.Vector3(...CAMERA_VIEWS.perspective.target),
      toPos: new THREE.Vector3(...view.position),
      toTarget: new THREE.Vector3(...view.target),
    };
  }, [state.cameraPreset, state.cameraNonce, camera]);

  useFrame((_, dt) => {
    const a = anim.current;
    if (!a) return;
    a.t = Math.min(1, a.t + Math.min(dt, 0.05) / 0.55);
    const k = 1 - Math.pow(1 - a.t, 3);
    camera.position.lerpVectors(a.fromPos, a.toPos, k);
    const c = controlsRef.current;
    if (c && c.target) {
      c.target.lerpVectors(a.fromTarget, a.toTarget, k);
      c.update();
    } else {
      camera.lookAt(
        a.fromTarget.x + (a.toTarget.x - a.fromTarget.x) * k,
        a.fromTarget.y + (a.toTarget.y - a.fromTarget.y) * k,
        a.fromTarget.z + (a.toTarget.z - a.fromTarget.z) * k
      );
    }
    if (a.t >= 1) anim.current = null;
  });

  return null;
}
