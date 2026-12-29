import { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { makeLabelTexture, makeGroundTexture, makeSignTexture } from '../utils/labelTexture.js';

// ---------------------------------------------------------------------------
// Basic geometry helpers. All use standard materials so they respond to lights.
// ---------------------------------------------------------------------------

export function B({
  s = [1, 1, 1], p = [0, 0, 0], r = [0, 0, 0], c = '#888888',
  ro = 0.72, me = 0.05, em = '#000000', ei = 0, op, cast = true,
}) {
  return (
    <mesh position={p} rotation={r} castShadow={cast} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial
        color={c}
        roughness={ro}
        metalness={me}
        emissive={em}
        emissiveIntensity={ei}
        transparent={op !== undefined}
        opacity={op ?? 1}
      />
    </mesh>
  );
}

export function Cyl({
  rt = 0.5, rb = 0.5, h = 1, p = [0, 0, 0], r = [0, 0, 0], c = '#888888',
  seg = 16, ro = 0.6, me = 0.12, em = '#000000', ei = 0, op, cast = true, open = false,
}) {
  return (
    <mesh position={p} rotation={r} castShadow={cast} receiveShadow>
      <cylinderGeometry args={[rt, rb, h, seg, 1, open]} />
      <meshStandardMaterial
        color={c}
        roughness={ro}
        metalness={me}
        emissive={em}
        emissiveIntensity={ei}
        transparent={op !== undefined}
        opacity={op ?? 1}
      />
    </mesh>
  );
}

export function Sph({
  rad = 0.1, p = [0, 0, 0], s = [1, 1, 1], c = '#888888', seg = 16,
  ro = 0.5, me = 0.08, em = '#000000', ei = 0, op, cast = true,
}) {
  return (
    <mesh position={p} scale={s} castShadow={cast} receiveShadow>
      <sphereGeometry args={[rad, seg, seg]} />
      <meshStandardMaterial
        color={c}
        roughness={ro}
        metalness={me}
        emissive={em}
        emissiveIntensity={ei}
        transparent={op !== undefined}
        opacity={op ?? 1}
      />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// Window grids. Panes sit slightly in front of a wall to avoid z-fighting.
// ---------------------------------------------------------------------------
function paneColor(row, col) {
  const lit = (row * 3 + col * 5) % 7 === 0;
  return lit
    ? { c: '#fde68a', em: '#fbbf24', ei: 0.55, ro: 0.4, me: 0.05 }
    : { c: '#7fb3d5', em: '#93c5fd', ei: 0.16, ro: 0.2, me: 0.35 };
}

export function WindowsZ({ cols = 3, rows = 2, x0, x1, y0, y1, z, ww = 0.28, wh = 0.3, face = 1 }) {
  const panes = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = cols <= 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * c) / (cols - 1);
      const y = rows <= 1 ? (y0 + y1) / 2 : y0 + ((y1 - y0) * r) / (rows - 1);
      const m = paneColor(r, c);
      panes.push(
        <B key={`${r}-${c}`} s={[ww, wh, 0.05]} p={[x, y, z + face * 0.025]} c={m.c} ro={m.ro} me={m.me} em={m.em} ei={m.ei} cast={false} />
      );
    }
  }
  return <group>{panes}</group>;
}

export function WindowsX({ cols = 2, rows = 2, z0, z1, y0, y1, x, ww = 0.28, wh = 0.3, face = 1 }) {
  const panes = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const z = cols <= 1 ? (z0 + z1) / 2 : z0 + ((z1 - z0) * c) / (cols - 1);
      const y = rows <= 1 ? (y0 + y1) / 2 : y0 + ((y1 - y0) * r) / (rows - 1);
      const m = paneColor(r, c);
      panes.push(
        <B key={`${r}-${c}`} s={[0.05, wh, ww]} p={[x + face * 0.025, y, z]} c={m.c} ro={m.ro} me={m.me} em={m.em} ei={m.ei} cast={false} />
      );
    }
  }
  return <group>{panes}</group>;
}

// ---------------------------------------------------------------------------
// Non-interactive wrapper: children do not intercept pointer clicks/measurement.
// ---------------------------------------------------------------------------
export function NonInteractive({ children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.traverse((o) => {
      if (o.isMesh || o.isSprite || o.isLine) o.raycast = () => null;
    });
  });
  return <group ref={ref}>{children}</group>;
}

// ---------------------------------------------------------------------------
// Labels
// ---------------------------------------------------------------------------
export function Label({ text, position = [0, 0, 0], height = 0.34, tone = 'dark' }) {
  const tex = useMemo(() => makeLabelTexture(text, { tone }), [text, tone]);
  const aspect = tex.image.width / tex.image.height;
  return (
    <sprite
      position={position}
      scale={[height * aspect, height, 1]}
      raycast={() => null}
      renderOrder={1000}
    >
      <spriteMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
    </sprite>
  );
}

export function GroundLabel({ text, position = [0, 0.06, 0], width = 4 }) {
  const tex = useMemo(() => makeGroundTexture(text), [text]);
  const aspect = tex.image.width / tex.image.height;
  return (
    <mesh
      position={position}
      rotation={[-Math.PI / 2, 0, 0]}
      raycast={() => null}
      renderOrder={5}
    >
      <planeGeometry args={[width, width / aspect]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

// Building signboard. A small textured plate placed on a facade.
export function Sign({ text, position = [0, 0, 0], rotation = [0, 0, 0], width = 1.0, bg = '#0f172a', fg = '#ffffff' }) {
  const tex = useMemo(() => makeSignTexture(text, { bg, fg }), [text, bg, fg]);
  const aspect = tex.image.width / tex.image.height;
  return (
    <mesh position={position} rotation={rotation} raycast={() => null} renderOrder={4}>
      <planeGeometry args={[width, width / aspect]} />
      <meshBasicMaterial map={tex} transparent side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// Landscaping
// ---------------------------------------------------------------------------
export function Tree({ p = [0, 0, 0], s = 1, kind = 'round' }) {
  return (
    <group position={p} scale={s}>
      <Cyl rt={0.05} rb={0.075} h={0.5} p={[0, 0.25, 0]} c="#8b5e3c" seg={8} />
      {kind === 'cone' ? (
        <Cyl rt={0} rb={0.36} h={0.95} p={[0, 0.95, 0]} c="#2f9e5b" seg={10} ro={0.85} />
      ) : (
        <Sph rad={0.38} p={[0, 0.78, 0]} s={[1, 0.9, 1]} c="#34a15f" seg={12} ro={0.85} />
      )}
    </group>
  );
}

export function Streetlight({ p = [0, 0, 0], dir = 1 }) {
  return (
    <group position={p}>
      <Cyl rt={0.025} rb={0.045} h={1.15} p={[0, 0.575, 0]} c="#64748b" seg={8} />
      <B s={[0.36, 0.05, 0.05]} p={[dir * 0.18, 1.13, 0]} c="#64748b" />
      <Sph rad={0.065} p={[dir * 0.32, 1.08, 0]} c="#fef3c7" em="#fde68a" ei={1.2} seg={10} />
    </group>
  );
}
