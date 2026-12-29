import * as THREE from 'three';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScene } from '../store/sceneStore.jsx';
import { B, Cyl, Sph, Sign } from './primitives.jsx';

// ===========================================================================
// SOLAR POWER PLANT — 6 tilted panels with frames, legs and grid lines
// ===========================================================================
function SolarPanel({ position, color }) {
  const tilt = 0.42;
  return (
    <group position={position}>
      {/* Supporting legs */}
      <B s={[1.0, 0.4, 0.07]} p={[0, 0.2, 0.36]} c="#94a3b8" />
      <B s={[1.0, 0.76, 0.07]} p={[0, 0.38, -0.36]} c="#94a3b8" />
      {/* Tilted panel surface */}
      <group position={[0, 0.58, 0]} rotation={[tilt, 0, 0]}>
        <B s={[1.2, 0.045, 1.16]} p={[0, 0, 0]} c="#1e3a8a" ro={0.25} me={0.45} />
        {/* Frame (uses object colour) */}
        <B s={[1.27, 0.07, 0.055]} p={[0, 0, 0.58]} c={color} />
        <B s={[1.27, 0.07, 0.055]} p={[0, 0, -0.58]} c={color} />
        <B s={[0.055, 0.07, 1.2]} p={[0.61, 0, 0]} c={color} />
        <B s={[0.055, 0.07, 1.2]} p={[-0.61, 0, 0]} c={color} />
        {/* Cell grid */}
        {[-0.3, 0, 0.3].map((x) => (
          <B key={`v-${x}`} s={[0.022, 0.052, 1.1]} p={[x, 0.006, 0]} c="#93c5fd" cast={false} />
        ))}
        {[-0.28, 0, 0.28].map((z) => (
          <B key={`h-${z}`} s={[1.16, 0.052, 0.022]} p={[0, 0.006, z]} c="#93c5fd" cast={false} />
        ))}
      </group>
    </group>
  );
}

export function SolarModel({ color = '#1d4ed8' }) {
  const rows = [0.85, -0.65];
  const cols = [-1.75, 0, 1.75];
  return (
    <group>
      <B s={[5.4, 0.05, 3.5]} p={[0, 0.025, 0]} c="#d6d3d1" ro={0.95} cast={false} />
      {rows.map((z) =>
        cols.map((x) => (
          <SolarPanel key={`${x}-${z}`} position={[x, 0.05, z]} color={color} />
        ))
      )}
      {/* Inverter cabinet */}
      <B s={[0.8, 0.75, 0.3]} p={[0, 0.425, -1.5]} c="#e2e8f0" />
      <B s={[0.82, 0.14, 0.32]} p={[0, 0.7, -1.5]} c={color} />
      {[0, 1, 2].map((i) => (
        <B key={i} s={[0.5, 0.04, 0.02]} p={[0, 0.3 + i * 0.1, -1.34]} c="#64748b" cast={false} />
      ))}
    </group>
  );
}

// ===========================================================================
// WIND POWER PLANT — 3 turbines (tower, nacelle, hub, 3 blades)
// ===========================================================================
function Turbine({ position, color, phase = 0, speed = 0.7 }) {
  const rotorRef = useRef(null);
  useFrame((_, dt) => {
    if (rotorRef.current) rotorRef.current.rotation.z += dt * speed;
  });
  return (
    <group position={position}>
      <Cyl rt={0.3} rb={0.34} h={0.12} p={[0, 0.06, 0]} c="#94a3b8" seg={20} />
      <Cyl rt={0.07} rb={0.14} h={3.2} p={[0, 1.72, 0]} c="#f1f5f9" seg={16} ro={0.45} me={0.2} />
      <Cyl rt={0.085} rb={0.085} h={0.14} p={[0, 3.2, 0]} c={color} seg={16} />
      {/* Nacelle */}
      <B s={[0.24, 0.24, 0.58]} p={[0, 3.32, 0.12]} c="#e2e8f0" />
      <B s={[0.2, 0.1, 0.12]} p={[0, 3.32, 0.43]} c={color} />
      {/* Hub */}
      <Sph rad={0.1} p={[0, 3.32, 0.48]} c={color} seg={14} />
      {/* Rotor: three blades */}
      <group ref={rotorRef} position={[0, 3.32, 0.52]} rotation={[0, 0, phase]}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
            <B s={[0.085, 0.28, 0.035]} p={[0, 0.16, 0]} c={color} />
            <B s={[0.13, 0.5, 0.028]} p={[0, 0.52, 0]} c="#f8fafc" />
          </group>
        ))}
      </group>
    </group>
  );
}

export function WindModel({ color = '#38bdf8' }) {
  const { state } = useScene();
  const windOut = state.sim?.generation?.wind?.output ?? 0;
  const speed = windOut > 0.05 ? 0.55 + Math.min(1.5, windOut / 32) : 0.04;
  return (
    <group>
      <B s={[5.4, 0.04, 3.5]} p={[0, 0.02, 0]} c="#e2e8f0" ro={0.9} cast={false} />
      <Turbine position={[-1.8, 0.04, -0.45]} color={color} phase={0.5} speed={speed} />
      <Turbine position={[0, 0.04, -0.45]} color={color} phase={1.6} speed={speed * 1.08} />
      <Turbine position={[1.8, 0.04, -0.45]} color={color} phase={2.7} speed={speed * 0.93} />
      <Sign text="WIND PLANT" position={[-1.5, 0.62, 1.315]} width={0.95} bg="#1d4ed8" />
      {/* Small transformer substation */}
      <B s={[0.8, 0.55, 0.5]} p={[-1.5, 0.315, 1.05]} c="#cbd5e1" />
      <B s={[0.82, 0.12, 0.52]} p={[-1.5, 0.52, 1.05]} c={color} />
      {[-0.25, 0, 0.25].map((x) => (
        <B key={x} s={[0.05, 0.4, 0.04]} p={[-1.5 + x, 0.28, 1.32]} c="#64748b" cast={false} />
      ))}
    </group>
  );
}

// ===========================================================================
// THERMAL POWER PLANT — hall, cooling tower, chimney, boiler, transformer
// ===========================================================================
const TOWER_PROFILE = [
  new THREE.Vector2(0.52, 0),
  new THREE.Vector2(0.43, 0.55),
  new THREE.Vector2(0.34, 1.15),
  new THREE.Vector2(0.37, 1.65),
  new THREE.Vector2(0.45, 2.05),
];

export function ThermalModel({ color = '#b45309' }) {
  return (
    <group>
      <B s={[5.4, 0.05, 3.5]} p={[0, 0.025, 0]} c="#d6d3d1" ro={0.95} cast={false} />

      {/* Turbine hall */}
      <B s={[2.6, 1.3, 2.0]} p={[-0.9, 0.7, -0.3]} c="#e7e5e4" />
      <B s={[2.64, 0.22, 2.04]} p={[-0.9, 1.16, -0.3]} c={color} />
      <B s={[2.72, 0.08, 2.12]} p={[-0.9, 1.39, -0.3]} c="#a8a29e" />
      {[-0.75, -0.05].map((x) => (
        <B key={x} s={[0.42, 0.34, 0.05]} p={[x, 0.9, 0.72]} c="#7fb3d5" ro={0.25} me={0.3} em="#93c5fd" ei={0.15} cast={false} />
      ))}
      <B s={[0.62, 0.8, 0.06]} p={[-1.55, 0.44, 0.73]} c="#475569" />
      {[-1.8, -1.55, -1.3].map((x) => (
        <B key={x} s={[0.04, 0.62, 0.02]} p={[x, 0.44, 0.765]} c="#64748b" cast={false} />
      ))}

      {/* Cooling tower (lathe profile) */}
      <mesh position={[1.35, 0.05, -0.55]} castShadow receiveShadow>
        <latheGeometry args={[TOWER_PROFILE, 28]} />
        <meshStandardMaterial color="#d6d3d1" roughness={0.9} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>
      <Cyl rt={0.58} rb={0.62} h={0.14} p={[1.35, 0.12, -0.55]} c="#a8a29e" seg={24} />
      <Cyl rt={0.47} rb={0.45} h={0.1} p={[1.35, 2.1, -0.55]} c="#a8a29e" seg={24} />
      <Cyl rt={0.4} rb={0.4} h={0.03} p={[1.35, 2.165, -0.55]} c="#57534e" seg={24} cast={false} />

      {/* Chimneys */}
      <Cyl rt={0.15} rb={0.19} h={2.9} p={[0.1, 1.55, -1.47]} c="#e7e5e4" seg={18} />
      <Cyl rt={0.17} rb={0.17} h={0.12} p={[0.1, 2.4, -1.47]} c={color} seg={18} />
      <Cyl rt={0.17} rb={0.17} h={0.12} p={[0.1, 1.7, -1.47]} c={color} seg={18} />
      <Cyl rt={0.13} rb={0.15} h={0.12} p={[0.1, 3.02, -1.47]} c="#57534e" seg={18} />
      <Cyl rt={0.095} rb={0.115} h={2.1} p={[0.65, 1.1, -1.5]} c="#e7e5e4" seg={16} />
      <Cyl rt={0.12} rb={0.12} h={0.1} p={[0.65, 1.85, -1.5]} c={color} seg={16} />
      <Cyl rt={0.085} rb={0.095} h={0.1} p={[0.65, 2.16, -1.5]} c="#57534e" seg={16} />

      {/* Boiler tank */}
      <Cyl rt={0.3} rb={0.34} h={1.15} p={[-1.55, 0.63, 1.05]} c="#94a3b8" seg={20} />
      <Cyl rt={0.36} rb={0.36} h={0.1} p={[-1.55, 1.18, 1.05]} c={color} seg={20} />
      <Cyl rt={0.36} rb={0.36} h={0.1} p={[-1.55, 0.2, 1.05]} c={color} seg={20} />
      <Sph rad={0.3} p={[-1.55, 1.2, 1.05]} s={[1, 0.5, 1]} c="#cbd5e1" seg={20} />

      {/* Transformer unit */}
      <B s={[0.55, 0.5, 0.42]} p={[0.5, 0.3, 1.25]} c="#cbd5e1" />
      {[0.34, 0.5, 0.66].map((x) => (
        <B key={x} s={[0.05, 0.36, 0.46]} p={[x, 0.3, 1.25]} c="#94a3b8" />
      ))}
    </group>
  );
}

// ===========================================================================
// BATTERY STORAGE — 3 cabinets with module lines, status LEDs, inverter
// ===========================================================================
export function BatteryModel({ color = '#16a34a' }) {
  return (
    <group>
      <B s={[5.4, 0.04, 3.5]} p={[0, 0.02, 0]} c="#e2e8f0" ro={0.9} cast={false} />

      {[-1.8, 0, 1.8].map((x) => (
        <group key={x} position={[x, 0.04, -0.3]}>
          <B s={[1.35, 1.5, 1.0]} p={[0, 0.75, 0]} c="#f1f5f9" />
          <B s={[1.18, 1.18, 0.05]} p={[0, 0.72, 0.52]} c={color} />
          {[0, 1, 2, 3].map((i) => (
            <B key={i} s={[1.06, 0.035, 0.05]} p={[0, 0.3 + i * 0.26, 0.555]} c="#e2e8f0" cast={false} />
          ))}
          <B s={[0.06, 0.3, 0.06]} p={[0.47, 0.72, 0.56]} c="#475569" />
          {[-0.35, 0, 0.35].map((dx, i) => (
            <Sph
              key={dx}
              rad={0.045}
              p={[dx, 1.4, 0.51]}
              c={i === 0 ? '#22c55e' : i === 1 ? '#facc15' : '#38bdf8'}
              em={i === 0 ? '#22c55e' : i === 1 ? '#facc15' : '#38bdf8'}
              ei={1.2}
              seg={10}
              cast={false}
            />
          ))}
          <B s={[1.42, 0.07, 1.07]} p={[0, 1.565, 0]} c="#cbd5e1" />
        </group>
      ))}

      {/* Control inverter */}
      <B s={[1.2, 0.85, 0.42]} p={[0, 0.465, 1.15]} c="#f8fafc" />
      <B s={[1.22, 0.12, 0.44]} p={[0, 0.82, 1.15]} c={color} />
      <B s={[0.45, 0.3, 0.03]} p={[-0.25, 0.5, 1.37]} c="#0f172a" em="#38bdf8" ei={0.35} cast={false} />
      {[0.2, 0.35].map((x) => (
        <B key={x} s={[0.08, 0.08, 0.03]} p={[x, 0.55, 1.37]} c="#94a3b8" cast={false} />
      ))}
      {[0, 1, 2].map((i) => (
        <B key={i} s={[0.4, 0.035, 0.02]} p={[0.28, 0.36 - i * 0.07, 1.37]} c="#64748b" cast={false} />
      ))}

      {/* Cables to the cabinets */}
      {[-0.4, 0.4].map((x) => (
        <B key={x} s={[0.08, 0.06, 0.72]} p={[x, 0.07, 0.6]} c="#1f2937" cast={false} />
      ))}
    </group>
  );
}
