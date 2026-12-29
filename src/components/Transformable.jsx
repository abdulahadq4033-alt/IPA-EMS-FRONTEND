import { useCallback, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useScene } from '../store/sceneStore.jsx';
import { getObjectExplodedOffset } from '../utils/constants.js';
import { registerObject } from './objectRegistry.js';
import { interaction } from '../utils/interaction.js';

// Wraps every selectable object. The group is rendered as a direct child of the
// identity world group, so its local coordinates ARE world coordinates.
// The exploded-view offset is applied only here (never stored in state).
export function Transformable({ id, children, position = [0, 0, 0] }) {
  const { state, dispatch } = useScene();
  const obj = state.objects.find((o) => o.id === id);
  const isSelected = !!obj && state.selectedId === id;
  const visible = obj?.visible ?? true;

  const offset = obj ? getObjectExplodedOffset(obj, state.viewMode, state.exploded) : [0, 0, 0];
  const basePos = obj?.position ?? position;
  const pos = [basePos[0] + offset[0], basePos[1] + offset[1], basePos[2] + offset[2]];
  const rot = obj?.rotation ?? [0, 0, 0];
  const scl = obj?.scale ?? [1, 1, 1];

  const groupRef = useRef(null);
  const helperRef = useRef(null);
  const boxRef = useRef(null);
  const meshesRef = useRef([]);
  const tmpBox = useRef(new THREE.Box3());

  const setRef = useCallback((el) => {
    groupRef.current = el;
    if (el) registerObject(id, el);
    else registerObject(id, null);
  }, [id]);

  // Selection outline: a Box3Helper around the real model meshes (sprites such
  // as name labels are excluded so the outline fits the object tightly).
  useEffect(() => {
    const group = groupRef.current;
    if (!group || !isSelected || !visible) return undefined;

    const box = new THREE.Box3();
    boxRef.current = box;
    const helper = new THREE.Box3Helper(box, 0xffb300);
    helper.material.depthTest = false;
    helper.material.transparent = true;
    helper.material.opacity = 0.95;
    helper.renderOrder = 999;
    helper.raycast = () => null;

    const meshes = [];
    group.traverse((o) => {
      if (o.isMesh && o.geometry) meshes.push(o);
    });
    meshesRef.current = meshes;

    const parent = group.parent || group;
    parent.add(helper);
    helperRef.current = helper;

    return () => {
      if (helper.parent) helper.parent.remove(helper);
      helper.geometry.dispose();
      helper.material.dispose();
      if (helperRef.current === helper) helperRef.current = null;
      boxRef.current = null;
      meshesRef.current = [];
    };
  }, [isSelected, visible, id, state.viewMode, state.exploded]);

  useFrame(() => {
    const helper = helperRef.current;
    const box = boxRef.current;
    const group = groupRef.current;
    if (!helper || !box || !group) return;
    box.makeEmpty();
    group.updateWorldMatrix(true, true);
    const tmp = tmpBox.current;
    for (const m of meshesRef.current) {
      if (!m.geometry) continue;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const bb = m.geometry.boundingBox;
      if (!bb) continue;
      tmp.copy(bb).applyMatrix4(m.matrixWorld);
      box.union(tmp);
    }
    if (!box.isEmpty()) helper.updateMatrixWorld(true);
  });

  const handleClick = (e) => {
    if (interaction.dragging) return;
    e.stopPropagation();
    if (!visible) return;
    if (state.measureActive) {
      dispatch({ type: 'ADD_MEASURE_POINT', payload: [e.point.x, e.point.y, e.point.z] });
    } else {
      dispatch({ type: 'SELECT', payload: id });
    }
  };

  return (
    <group
      ref={setRef}
      position={pos}
      rotation={rot}
      scale={scl}
      visible={visible}
      onClick={handleClick}
    >
      {children}
    </group>
  );
}
