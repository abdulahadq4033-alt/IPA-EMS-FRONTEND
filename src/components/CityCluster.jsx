import { B, Cyl, Sph, WindowsZ, WindowsX, Sign } from './primitives.jsx';

// ===========================================================================
// CITY 1 — HOSPITAL
// ===========================================================================
export function HospitalModel({ color = '#dc2626' }) {
  return (
    <group>
      <B s={[4.0, 0.03, 3.0]} p={[0, 0.015, 0]} c="#e2e8f0" ro={0.95} cast={false} />

      {/* Main block and emergency wing */}
      <B s={[2.8, 2.8, 2.8]} p={[0.4, 1.4, 0]} c="#f1f5f9" />
      <B s={[1.4, 2.0, 2.4]} p={[-1.35, 1.0, 0.1]} c="#e2e8f0" />
      <B s={[2.84, 0.3, 2.84]} p={[0.4, 2.66, 0]} c={color} />
      <B s={[1.44, 0.16, 2.44]} p={[-1.35, 1.94, 0.1]} c={color} />
      <B s={[2.88, 0.1, 2.88]} p={[0.4, 2.86, 0]} c="#cbd5e1" />
      <B s={[1.46, 0.08, 2.46]} p={[-1.35, 2.04, 0.1]} c="#cbd5e1" />

      {/* Rooftop equipment */}
      <B s={[0.55, 0.22, 0.45]} p={[0.9, 3.02, -0.6]} c="#94a3b8" />
      <B s={[0.4, 0.18, 0.4]} p={[-0.1, 3.0, -0.7]} c="#94a3b8" />
      <Cyl rt={0.08} rb={0.08} h={0.35} p={[0.4, 3.08, 0.5]} c="#94a3b8" seg={12} />

      {/* Rooftop sign with red medical cross */}
      <B s={[0.06, 0.42, 0.06]} p={[0.0, 3.12, 1.2]} c="#94a3b8" />
      <B s={[0.06, 0.42, 0.06]} p={[0.8, 3.12, 1.2]} c="#94a3b8" />
      <B s={[1.05, 0.62, 0.08]} p={[0.4, 3.32, 1.2]} c="#ffffff" />
      <B s={[1.09, 0.66, 0.04]} p={[0.4, 3.32, 1.17]} c={color} />
      <B s={[0.17, 0.46, 0.05]} p={[0.4, 3.32, 1.25]} c="#ffffff" em="#ffffff" ei={0.15} cast={false} />
      <B s={[0.46, 0.17, 0.05]} p={[0.4, 3.32, 1.25]} c="#ffffff" em="#ffffff" ei={0.15} cast={false} />

      {/* Main entrance */}
      <B s={[0.7, 0.72, 0.06]} p={[0.4, 0.36, 1.42]} c="#334155" ro={0.2} me={0.4} em="#93c5fd" ei={0.15} />
      <B s={[0.05, 0.72, 0.07]} p={[0.4, 0.36, 1.44]} c="#e2e8f0" cast={false} />
      <B s={[1.3, 0.09, 0.3]} p={[0.4, 1.0, 1.53]} c={color} />
      <B s={[1.3, 0.05, 0.3]} p={[0.4, 1.02, 1.53]} c="#ffffff" cast={false} />
      <B s={[1.5, 0.04, 0.2]} p={[0.4, 0.03, 1.5]} c="#cbd5e1" cast={false} />

      {/* Emergency entrance (wing) */}
      <B s={[0.55, 0.7, 0.06]} p={[-1.35, 0.35, 1.32]} c="#334155" ro={0.2} me={0.4} em="#93c5fd" ei={0.12} />
      <B s={[0.85, 0.16, 0.08]} p={[-1.35, 0.92, 1.33]} c={color} />
      <B s={[0.22, 0.07, 0.03]} p={[-1.35, 0.92, 1.38]} c="#ffffff" em="#ffffff" ei={0.15} cast={false} />
      <B s={[0.07, 0.22, 0.03]} p={[-1.35, 0.92, 1.38]} c="#ffffff" em="#ffffff" ei={0.15} cast={false} />
      <B s={[0.75, 0.08, 0.24]} p={[-1.35, 1.06, 1.4]} c={color} />

      {/* Signboards */}
      <Sign text="HOSPITAL" position={[0.4, 1.0, 1.7]} width={0.95} bg="#b91c1c" />
      <Sign text="EMERGENCY" position={[-1.35, 1.075, 1.535]} width={0.72} bg="#dc2626" />

      {/* Ambulance parking bay */}
      <B s={[0.44, 0.025, 0.62]} p={[1.62, 0.04, 1.62]} c="#f8fafc" cast={false} />
      <group position={[1.62, 0.055, 1.62]}>
        <B s={[0.3, 0.2, 0.46]} p={[0, 0.13, 0]} c="#f8fafc" />
        <B s={[0.26, 0.14, 0.2]} p={[0, 0.27, 0.05]} c="#f1f5f9" />
        <B s={[0.31, 0.05, 0.47]} p={[0, 0.18, 0]} c="#dc2626" />
        <B s={[0.18, 0.04, 0.06]} p={[0, 0.36, 0.04]} c="#ef4444" em="#ef4444" ei={1.4} cast={false} />
        {[[-0.16, 0.15], [0.16, 0.15], [-0.16, -0.15], [0.16, -0.15]].map((w, i) => (
          <Cyl key={i} rt={0.06} rb={0.06} h={0.06} p={[w[0], 0.06, w[1]]} r={[0, 0, Math.PI / 2]} c="#0f172a" seg={10} />
        ))}
      </group>

      {/* Windows */}
      <WindowsZ cols={4} rows={2} x0={-0.55} x1={1.35} y0={1.45} y1={2.05} z={1.4} ww={0.3} wh={0.32} />
      <WindowsZ cols={2} rows={2} x0={-1.72} x1={-0.98} y0={1.15} y1={1.6} z={1.3} ww={0.26} wh={0.3} />
      <WindowsX cols={2} rows={2} z0={-1.0} z1={0.7} y0={1.35} y1={2.15} x={1.8} ww={0.28} wh={0.34} />
      <WindowsX cols={2} rows={2} z0={-0.7} z1={0.8} y0={0.6} y1={1.4} x={-2.05} face={-1} ww={0.28} wh={0.34} />
    </group>
  );
}

// ===========================================================================
// CITY 1 — RESIDENTIAL AREA (two pitched-roof houses + small apartment)
// ===========================================================================
export function ResidentialModel({ color = '#f59e0b' }) {
  return (
    <group>
      <B s={[4.0, 0.03, 3.0]} p={[0, 0.015, 0]} c="#dcfce7" ro={0.95} cast={false} />

      {/* House A (left) */}
      <group position={[-1.25, 0.03, 0.15]}>
        <B s={[1.5, 1.15, 1.6]} p={[0, 0.575, 0]} c="#fde68a" />
        <mesh position={[0, 1.525, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0, 1.15, 0.75, 4]} />
          <meshStandardMaterial color={color} roughness={0.8} metalness={0.05} />
        </mesh>
        <B s={[0.34, 0.55, 0.05]} p={[0, 0.3, 0.81]} c="#7c2d12" />
        <B s={[0.3, 0.3, 0.05]} p={[-0.48, 0.72, 0.82]} c="#7fb3d5" ro={0.2} me={0.35} em="#93c5fd" ei={0.18} cast={false} />
        <B s={[0.3, 0.3, 0.05]} p={[0.48, 0.72, 0.82]} c="#fde68a" ro={0.4} em="#fbbf24" ei={0.5} cast={false} />
        <B s={[0.05, 0.3, 0.32]} p={[0.76, 0.72, 0.15]} c="#7fb3d5" ro={0.2} me={0.35} em="#93c5fd" ei={0.18} cast={false} />
        <B s={[0.05, 0.3, 0.32]} p={[-0.76, 0.72, -0.1]} c="#7fb3d5" ro={0.2} me={0.35} em="#93c5fd" ei={0.18} cast={false} />
        <B s={[0.18, 0.6, 0.18]} p={[-0.45, 1.6, -0.3]} c="#9ca3af" />
      </group>

      {/* House B (right) */}
      <group position={[1.25, 0.03, 0.2]}>
        <B s={[1.4, 1.3, 1.6]} p={[0, 0.65, 0]} c="#bfdbfe" />
        <mesh position={[0, 1.62, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0, 1.13, 0.62, 4]} />
          <meshStandardMaterial color={color} roughness={0.8} metalness={0.05} />
        </mesh>
        <B s={[0.32, 0.58, 0.05]} p={[-0.3, 0.31, 0.81]} c="#7c2d12" />
        <B s={[0.32, 0.32, 0.05]} p={[0.3, 0.82, 0.82]} c="#7fb3d5" ro={0.2} me={0.35} em="#93c5fd" ei={0.18} cast={false} />
        <B s={[0.05, 0.3, 0.4]} p={[0.71, 0.85, 0.1]} c="#fde68a" ro={0.4} em="#fbbf24" ei={0.5} cast={false} />
        <B s={[0.05, 0.3, 0.4]} p={[-0.71, 0.85, 0.1]} c="#7fb3d5" ro={0.2} me={0.35} em="#93c5fd" ei={0.18} cast={false} />
        <B s={[0.18, 0.5, 0.18]} p={[0.4, 1.7, -0.35]} c="#9ca3af" />
      </group>

      {/* Apartment block (rear centre) */}
      <group position={[0, 0.03, -0.85]}>
        <B s={[0.9, 1.9, 0.95]} p={[0, 0.95, 0]} c="#e2e8f0" />
        <B s={[1.0, 0.08, 1.05]} p={[0, 1.94, 0]} c={color} />
        {[0.55, 1.1, 1.6].map((y) => (
          <group key={y}>
            <B s={[0.95, 0.05, 0.22]} p={[0, y - 0.18, 0.56]} c="#cbd5e1" />
            <B s={[0.95, 0.05, 0.04]} p={[0, y - 0.02, 0.66]} c="#94a3b8" />
          </group>
        ))}
        <WindowsZ cols={2} rows={3} x0={-0.24} x1={0.24} y0={0.62} y1={1.62} z={0.475} ww={0.3} wh={0.34} />
        <B s={[0.28, 0.55, 0.05]} p={[0, 0.3, 0.5]} c="#475569" />
      </group>

      {/* Front lawn patches and internal path */}
      <B s={[0.7, 0.02, 0.4]} p={[-1.3, 0.05, 1.2]} c="#4ade80" ro={0.95} cast={false} />
      <B s={[0.7, 0.02, 0.4]} p={[1.3, 0.05, 1.2]} c="#4ade80" ro={0.95} cast={false} />
      <B s={[0.26, 0.02, 0.9]} p={[0, 0.04, 1.05]} c="#94a3b8" cast={false} />
      <B s={[0.08, 0.022, 1.3]} p={[0, 0.041, 0.1]} c="#cbd5e1" cast={false} />

      {/* Rooftop sign */}
      <B s={[0.05, 0.2, 0.05]} p={[-0.35, 2.1, -0.38]} c="#64748b" cast={false} />
      <B s={[0.05, 0.2, 0.05]} p={[0.35, 2.1, -0.38]} c="#64748b" cast={false} />
      <Sign text="RESIDENTIAL" position={[0, 2.24, -0.36]} width={0.95} bg="#b45309" />
    </group>
  );
}

// ===========================================================================
// CITY 2 — SCHOOL (wings, clock tower, flag, playground)
// ===========================================================================
export function SchoolModel({ color = '#7c3aed' }) {
  return (
    <group>
      <B s={[4.0, 0.03, 3.0]} p={[0, 0.015, 0]} c="#fef9c3" ro={0.95} cast={false} />

      {/* Main block and wings */}
      <B s={[2.2, 2.0, 2.4]} p={[0, 1.0, -0.1]} c="#fef3c7" />
      <B s={[2.3, 0.08, 2.5]} p={[0, 2.04, -0.1]} c="#e2e8f0" />
      <B s={[0.9, 1.5, 1.8]} p={[-1.55, 0.75, -0.1]} c="#fde68a" />
      <B s={[0.9, 1.5, 1.8]} p={[1.55, 0.75, -0.1]} c="#fde68a" />
      <B s={[1.0, 0.08, 1.9]} p={[-1.55, 1.54, -0.1]} c="#e2e8f0" />
      <B s={[1.0, 0.08, 1.9]} p={[1.55, 1.54, -0.1]} c="#e2e8f0" />

      {/* Entrance / clock tower */}
      <B s={[0.9, 2.5, 0.7]} p={[0, 1.25, 0.95]} c="#fde68a" />
      <mesh position={[0, 2.71, 0.95]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0, 0.64, 0.42, 4]} />
        <meshStandardMaterial color={color} roughness={0.75} metalness={0.05} />
      </mesh>
      {/* Clock */}
      <Cyl rt={0.2} rb={0.2} h={0.06} p={[0, 2.05, 1.33]} r={[Math.PI / 2, 0, 0]} c="#ffffff" seg={24} cast={false} />
      <Cyl rt={0.15} rb={0.15} h={0.07} p={[0, 2.05, 1.335]} r={[Math.PI / 2, 0, 0]} c="#fef3c7" seg={24} cast={false} />
      <B s={[0.025, 0.13, 0.02]} p={[0, 2.09, 1.375]} c="#0f172a" cast={false} />
      <B s={[0.1, 0.025, 0.02]} p={[0.04, 2.05, 1.375]} c="#0f172a" cast={false} />
      {/* Entrance */}
      <B s={[0.46, 0.68, 0.05]} p={[0, 0.38, 1.33]} c="#78350f" />
      <B s={[0.05, 0.68, 0.06]} p={[0, 0.38, 1.345]} c="#fde68a" cast={false} />
      <B s={[0.95, 0.07, 0.28]} p={[0, 0.88, 1.45]} c={color} />
      <B s={[0.8, 0.2, 0.06]} p={[0, 1.12, 1.34]} c={color} />
      <Sign text="SCHOOL" position={[0, 1.125, 1.375]} width={0.7} bg="#6d28d9" />
      <B s={[1.0, 0.07, 0.26]} p={[0, 0.035, 1.45]} c="#d6d3d1" cast={false} />
      <B s={[0.85, 0.07, 0.16]} p={[0, 0.105, 1.4]} c="#e7e5e4" cast={false} />

      {/* Flag */}
      <Cyl rt={0.022} rb={0.025} h={0.72} p={[0, 3.24, 0.95]} c="#94a3b8" seg={10} />
      <B s={[0.36, 0.22, 0.02]} p={[0.19, 3.42, 0.95]} c={color} cast={false} />

      {/* Windows */}
      <WindowsZ cols={1} rows={2} x0={-1.0} x1={-0.55} y0={0.65} y1={1.6} z={1.1} ww={0.3} wh={0.34} />
      <WindowsZ cols={1} rows={2} x0={0.55} x1={1.0} y0={0.65} y1={1.6} z={1.1} ww={0.3} wh={0.34} />
      <WindowsZ cols={2} rows={2} x0={-1.75} x1={-1.35} y0={0.55} y1={1.05} z={0.8} ww={0.24} wh={0.3} />
      <WindowsZ cols={2} rows={2} x0={1.35} x1={1.75} y0={0.55} y1={1.05} z={0.8} ww={0.24} wh={0.3} />

      {/* Playground (front right): sand pit + swing */}
      <B s={[0.85, 0.025, 0.4]} p={[1.45, 0.045, 1.2]} c="#fcd34d" cast={false} />
      <Cyl rt={0.028} rb={0.028} h={0.42} p={[1.15, 0.25, 1.2]} c="#ef4444" seg={8} />
      <Cyl rt={0.028} rb={0.028} h={0.42} p={[1.75, 0.25, 1.2]} c="#ef4444" seg={8} />
      <B s={[0.66, 0.045, 0.045]} p={[1.45, 0.46, 1.2]} c="#ef4444" />
      <B s={[0.02, 0.24, 0.02]} p={[1.38, 0.32, 1.2]} c="#94a3b8" cast={false} />
      <B s={[0.02, 0.24, 0.02]} p={[1.52, 0.32, 1.2]} c="#94a3b8" cast={false} />
      <B s={[0.2, 0.04, 0.1]} p={[1.45, 0.2, 1.2]} c="#2563eb" />
    </group>
  );
}

// ===========================================================================
// CITY 2 — SHOPPING COMPLEX (glass storefront, canopy, signage, car park)
// ===========================================================================
export function ShoppingModel({ color = '#0891b2' }) {
  return (
    <group>
      <B s={[4.0, 0.03, 3.0]} p={[0, 0.015, 0]} c="#e2e8f0" ro={0.95} cast={false} />

      {/* Car park (right side) */}
      <B s={[0.95, 0.03, 2.6]} p={[1.55, 0.03, 0]} c="#475569" ro={0.9} cast={false} />
      {[-0.85, -0.25, 0.35, 0.95].map((z) => (
        <B key={z} s={[0.85, 0.012, 0.045]} p={[1.55, 0.05, z]} c="#f8fafc" cast={false} />
      ))}
      {[{ x: 1.34, z: 0.05, c: '#ef4444' }, { x: 1.77, z: 0.65, c: '#f8fafc' }].map((car, i) => (
        <group key={i} position={[car.x, 0.05, car.z]}>
          <B s={[0.32, 0.14, 0.56]} p={[0, 0.15, 0]} c={car.c} />
          <B s={[0.27, 0.12, 0.28]} p={[0, 0.27, -0.02]} c="#bae6fd" ro={0.2} me={0.3} />
          {[[-0.16, 0.2], [0.16, 0.2], [-0.16, -0.2], [0.16, -0.2]].map((w, j) => (
            <Cyl key={j} rt={0.06} rb={0.06} h={0.06} p={[w[0], 0.07, w[1]]} r={[0, 0, Math.PI / 2]} c="#0f172a" seg={10} />
          ))}
        </group>
      ))}

      {/* Mall block */}
      <B s={[3.0, 2.2, 2.2]} p={[-0.45, 1.1, -0.3]} c="#e0f2fe" />
      <B s={[3.1, 0.1, 2.3]} p={[-0.45, 2.25, -0.3]} c="#cbd5e1" />

      {/* Glass storefront + mullions */}
      <B s={[2.7, 1.15, 0.06]} p={[-0.45, 0.78, 0.82]} c="#7dd3fc" ro={0.15} me={0.35} em="#38bdf8" ei={0.16} cast={false} />
      {[-1.8, -1.35, -0.9, -0.45, 0, 0.45, 0.9].map((x) => (
        <B key={x} s={[0.07, 1.25, 0.09]} p={[x, 0.8, 0.84]} c={color} />
      ))}
      <B s={[0.72, 1.05, 0.08]} p={[-0.45, 0.56, 0.86]} c="#334155" ro={0.2} me={0.4} em="#7dd3fc" ei={0.12} cast={false} />
      <B s={[0.035, 0.28, 0.03]} p={[-0.5, 0.55, 0.91]} c="#e2e8f0" cast={false} />
      <B s={[0.035, 0.28, 0.03]} p={[-0.4, 0.55, 0.91]} c="#e2e8f0" cast={false} />

      {/* Canopy and sign */}
      <B s={[1.9, 0.1, 0.5]} p={[-0.45, 1.38, 1.04]} c={color} />
      <B s={[1.8, 0.3, 0.08]} p={[-0.45, 1.68, 0.84]} c={color} />
      <Sign text="SHOPPING" position={[-0.45, 1.68, 0.895]} width={1.5} bg="#0e7490" />

      {/* Upper windows */}
      {[-1.4, -0.45, 0.5].map((x) => (
        <B key={x} s={[0.55, 0.36, 0.05]} p={[x, 1.93, 0.82]} c="#7fb3d5" ro={0.2} me={0.35} em="#93c5fd" ei={0.16} cast={false} />
      ))}
      <WindowsX cols={2} rows={2} z0={-1.0} z1={0.3} y0={1.35} y1={1.95} x={1.05} ww={0.3} wh={0.32} />
      <WindowsX cols={2} rows={3} z0={-1.0} z1={0.4} y0={0.55} y1={1.8} x={-1.95} face={-1} ww={0.3} wh={0.32} />

      {/* Roof equipment and skylight */}
      <B s={[0.6, 0.32, 0.5]} p={[-1.2, 2.46, -0.6]} c="#94a3b8" />
      <B s={[0.5, 0.28, 0.45]} p={[0.2, 2.44, -0.7]} c="#94a3b8" />
      <B s={[1.2, 0.1, 0.8]} p={[-0.45, 2.36, -0.2]} c="#bae6fd" ro={0.15} me={0.4} />
    </group>
  );
}

// ===========================================================================
// CITY 3 — GOVERNMENT OFFICE (colonnade, pediment, wings, flag)
// ===========================================================================
export function GovernmentModel({ color = '#475569' }) {
  return (
    <group>
      <B s={[4.0, 0.04, 2.9]} p={[0, 0.02, 0]} c="#e2e8f0" ro={0.95} cast={false} />

      {/* Podium */}
      <B s={[3.9, 0.14, 2.8]} p={[0, 0.07, 0]} c="#cbd5e1" />
      <B s={[3.6, 0.14, 2.5]} p={[0, 0.2, -0.05]} c="#e2e8f0" />
      <B s={[1.4, 0.07, 0.2]} p={[0, 0.035, 1.5]} c="#e7e5e4" cast={false} />

      {/* Main block and side wings */}
      <B s={[3.0, 2.2, 2.2]} p={[0, 1.4, -0.15]} c="#f8fafc" />
      <B s={[0.5, 1.6, 1.8]} p={[-1.75, 1.1, -0.15]} c="#e2e8f0" />
      <B s={[0.5, 1.6, 1.8]} p={[1.75, 1.1, -0.15]} c="#e2e8f0" />
      <B s={[0.55, 0.1, 1.85]} p={[-1.75, 1.95, -0.15]} c={color} />
      <B s={[0.55, 0.1, 1.85]} p={[1.75, 1.95, -0.15]} c={color} />

      {/* Cornice and hipped roof */}
      <B s={[3.3, 0.12, 2.45]} p={[0, 2.56, -0.15]} c="#e2e8f0" />
      <group position={[0, 2.5, -0.15]} scale={[1, 1, 0.82]}>
        <mesh position={[0, 0.31, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0, 2.26, 0.62, 4]} />
          <meshStandardMaterial color={color} roughness={0.75} metalness={0.08} />
        </mesh>
      </group>

      {/* Portico */}
      {[-1.05, -0.35, 0.35, 1.05].map((x) => (
        <group key={x}>
          <Cyl rt={0.1} rb={0.11} h={1.9} p={[x, 1.24, 1.05]} c="#e2e8f0" seg={14} />
          <Cyl rt={0.14} rb={0.14} h={0.06} p={[x, 0.32, 1.05]} c="#cbd5e1" seg={14} />
          <Cyl rt={0.14} rb={0.14} h={0.08} p={[x, 2.18, 1.05]} c="#cbd5e1" seg={14} />
        </group>
      ))}
      <B s={[2.6, 0.22, 0.45]} p={[0, 2.27, 1.0]} c={color} />
      <Sign text="GOVT OFFICE" position={[0, 2.27, 1.24]} width={1.35} bg="#334155" />
      {/* Pediment */}
      <group position={[0, 2.56, 1.0]} scale={[1, 1, 0.18]}>
        <mesh rotation={[0, Math.PI / 4, 0]} castShadow>
          <cylinderGeometry args={[0, 1.84, 0.36, 4]} />
          <meshStandardMaterial color={color} roughness={0.75} metalness={0.08} />
        </mesh>
      </group>

      {/* Door and windows */}
      <B s={[0.62, 0.88, 0.06]} p={[0, 0.74, 0.97]} c="#78350f" />
      <B s={[0.05, 0.88, 0.07]} p={[0, 0.74, 0.985]} c="#b45309" cast={false} />
      <WindowsZ cols={4} rows={2} x0={-1.35} x1={1.35} y0={1.3} y1={2.05} z={0.95} ww={0.32} wh={0.36} />
      <WindowsZ cols={1} rows={2} x0={-1.85} x1={-1.65} y0={0.65} y1={1.5} z={0.75} ww={0.28} wh={0.34} />
      <WindowsZ cols={1} rows={2} x0={1.65} x1={1.85} y0={0.65} y1={1.5} z={0.75} ww={0.28} wh={0.34} />

      {/* Flag */}
      <Cyl rt={0.025} rb={0.03} h={0.68} p={[0, 3.4, -0.15]} c="#cbd5e1" seg={10} />
      <B s={[0.36, 0.22, 0.02]} p={[0.19, 3.62, -0.15]} c={color} cast={false} />
    </group>
  );
}

// ===========================================================================
// CITY 3 — INDUSTRIAL FACTORY (sawtooth roof, roller doors, silo, chimneys)
// ===========================================================================
export function IndustrialModel({ color = '#b45309' }) {
  const bays = [-1.5, -0.55, 0.4];
  return (
    <group>
      <B s={[4.0, 0.04, 2.9]} p={[0, 0.02, 0]} c="#d6d3d1" ro={0.95} cast={false} />

      {/* Factory hall */}
      <B s={[2.9, 1.6, 2.2]} p={[-0.55, 0.84, -0.35]} c="#cbd5e1" />
      {[-1.95, -1.3, -0.65, 0, 0.65, 0.86].map((x) => (
        <B key={x} s={[0.07, 1.6, 0.05]} p={[x, 0.84, 0.76]} c="#94a3b8" cast={false} />
      ))}

      {/* Sawtooth roof with glazing strips */}
      {bays.map((x) => (
        <group key={x}>
          <B s={[0.98, 0.07, 2.24]} p={[x, 1.85, -0.35]} r={[0, 0, 0.4]} c="#94a3b8" />
          <B s={[0.05, 0.34, 2.1]} p={[x + 0.45, 1.87, -0.35]} c="#7fb3d5" ro={0.2} me={0.3} em="#93c5fd" ei={0.18} cast={false} />
        </group>
      ))}

      {/* Roller doors */}
      {[-1.35, 0.05].map((x) => (
        <group key={x}>
          <B s={[0.8, 1.0, 0.06]} p={[x, 0.54, 0.78]} c="#475569" />
          {[0.3, 0.55, 0.8].map((y) => (
            <B key={y} s={[0.72, 0.03, 0.03]} p={[x, y, 0.815]} c="#64748b" cast={false} />
          ))}
          <B s={[0.88, 0.08, 0.08]} p={[x, 1.1, 0.79]} c={color} />
          <B s={[0.07, 1.1, 0.08]} p={[x - 0.42, 0.56, 0.79]} c={color} />
          <B s={[0.07, 1.1, 0.08]} p={[x + 0.42, 0.56, 0.79]} c={color} />
        </group>
      ))}

      {/* Silo + pipe */}
      <Cyl rt={0.28} rb={0.32} h={1.25} p={[1.4, 0.665, 0.85]} c="#e2e8f0" seg={20} />
      <Sph rad={0.3} p={[1.4, 1.27, 0.85]} s={[1, 0.45, 1]} c={color} seg={20} />
      <Cyl rt={0.31} rb={0.31} h={0.08} p={[1.4, 0.5, 0.85]} c="#94a3b8" seg={20} />
      <Cyl rt={0.06} rb={0.06} h={0.5} p={[0.95, 1.05, 0.85]} r={[0, 0, Math.PI / 2]} c="#94a3b8" seg={12} />

      {/* Chimneys */}
      <Cyl rt={0.17} rb={0.21} h={2.6} p={[1.45, 1.34, -0.85]} c="#e7e5e4" seg={18} />
      <Cyl rt={0.2} rb={0.2} h={0.14} p={[1.45, 2.3, -0.85]} c={color} seg={18} />
      <Cyl rt={0.15} rb={0.17} h={0.14} p={[1.45, 2.66, -0.85]} c="#57534e" seg={18} />
      <Cyl rt={0.12} rb={0.15} h={2.0} p={[1.45, 1.04, -0.3]} c="#e7e5e4" seg={16} />
      <Cyl rt={0.14} rb={0.14} h={0.1} p={[1.45, 1.8, -0.3]} c={color} seg={16} />
      <Cyl rt={0.11} rb={0.12} h={0.1} p={[1.45, 2.06, -0.3]} c="#57534e" seg={16} />

      {/* Electrical cabinet */}
      <B s={[0.4, 0.6, 0.28]} p={[1.4, 0.34, 0.3]} c="#64748b" />
      <B s={[0.42, 0.1, 0.3]} p={[1.4, 0.56, 0.3]} c={color} />

      {/* Signboard and storage crates */}
      <Sign text="FACTORY" position={[-0.55, 1.4, 0.765]} width={1.25} bg="#92400e" />
      <B s={[0.32, 0.28, 0.32]} p={[-1.75, 0.16, 1.08]} c="#a16207" />
      <B s={[0.26, 0.22, 0.26]} p={[-1.42, 0.13, 1.15]} c="#b45309" />
      <B s={[0.24, 0.2, 0.24]} p={[-1.72, 0.4, 1.1]} c="#ca8a04" />
    </group>
  );
}

// ===========================================================================
// CITY 4 — WATER PUMPING STATION (tanks, pump house, pipes, valve)
// ===========================================================================
export function WaterPumpModel({ color = '#0284c7' }) {
  return (
    <group>
      <B s={[4.0, 0.04, 2.9]} p={[0, 0.02, 0]} c="#e2e8f0" ro={0.95} cast={false} />

      {/* Storage tank 1 */}
      <group position={[-1.35, 0.04, -0.75]}>
        <Cyl rt={0.52} rb={0.54} h={0.1} p={[0, 0.05, 0]} c="#94a3b8" seg={24} />
        <Cyl rt={0.52} rb={0.52} h={1.4} p={[0, 0.8, 0]} c="#e2e8f0" seg={24} ro={0.4} me={0.35} />
        <Cyl rt={0.535} rb={0.535} h={0.12} p={[0, 1.3, 0]} c={color} seg={24} />
        <Cyl rt={0.535} rb={0.535} h={0.12} p={[0, 0.35, 0]} c={color} seg={24} />
        <Sph rad={0.52} p={[0, 1.5, 0]} s={[1, 0.42, 1]} c={color} seg={24} />
        <Cyl rt={0.06} rb={0.06} h={0.18} p={[0, 1.78, 0]} c="#94a3b8" seg={12} />
      </group>

      {/* Storage tank 2 */}
      <group position={[-0.15, 0.04, -0.8]}>
        <Cyl rt={0.43} rb={0.45} h={0.1} p={[0, 0.05, 0]} c="#94a3b8" seg={20} />
        <Cyl rt={0.43} rb={0.43} h={1.1} p={[0, 0.65, 0]} c="#e2e8f0" seg={20} ro={0.4} me={0.35} />
        <Cyl rt={0.445} rb={0.445} h={0.1} p={[0, 1.05, 0]} c={color} seg={20} />
        <Cyl rt={0.445} rb={0.445} h={0.1} p={[0, 0.3, 0]} c={color} seg={20} />
        <Sph rad={0.43} p={[0, 1.2, 0]} s={[1, 0.42, 1]} c={color} seg={20} />
      </group>

      {/* Pump house */}
      <group position={[1.25, 0.04, -0.7]}>
        <B s={[1.2, 1.2, 1.2]} p={[0, 0.6, 0]} c="#dbeafe" />
        <B s={[1.3, 0.09, 1.3]} p={[0, 1.245, 0]} c={color} />
        <B s={[0.45, 0.72, 0.05]} p={[0, 0.38, 0.61]} c="#475569" />
        <B s={[0.3, 0.28, 0.05]} p={[-0.38, 0.82, 0.61]} c="#7fb3d5" ro={0.2} me={0.3} em="#93c5fd" ei={0.16} cast={false} />
        <B s={[0.34, 0.5, 0.05]} p={[0.36, 0.82, 0.61]} c="#7fb3d5" ro={0.2} me={0.3} em="#93c5fd" ei={0.16} cast={false} />
        <Sign text="WATER" position={[0, 1.09, 0.62]} width={0.62} bg="#0369a1" />
      </group>

      {/* Connecting pipes */}
      <Cyl rt={0.07} rb={0.07} h={0.55} p={[-0.72, 0.55, -0.8]} r={[0, 0, Math.PI / 2]} c="#94a3b8" seg={12} />
      <Cyl rt={0.07} rb={0.07} h={0.5} p={[0.46, 0.55, -0.75]} r={[0, 0, Math.PI / 2]} c="#94a3b8" seg={12} />

      {/* Distribution pipe and valve */}
      <Cyl rt={0.075} rb={0.075} h={2.6} p={[-0.5, 0.2, 1.1]} r={[0, 0, Math.PI / 2]} c={color} seg={14} />
      <Cyl rt={0.075} rb={0.075} h={0.45} p={[-1.7, 0.42, 1.1]} c={color} seg={14} />
      <Cyl rt={0.075} rb={0.075} h={0.45} p={[0.7, 0.42, 1.1]} c={color} seg={14} />
      <Cyl rt={0.035} rb={0.035} h={0.25} p={[-0.2, 0.32, 1.1]} c="#64748b" seg={10} />
      <mesh position={[-0.2, 0.48, 1.1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.14, 0.035, 10, 22]} />
        <meshStandardMaterial color="#dc2626" roughness={0.5} metalness={0.2} />
      </mesh>

      {/* Pump unit */}
      <B s={[1.0, 0.08, 0.55]} p={[-1.0, 0.04, 0.7]} c="#64748b" />
      <B s={[0.45, 0.4, 0.45]} p={[-1.35, 0.25, 0.7]} c={color} />
      <Cyl rt={0.18} rb={0.18} h={0.5} p={[-0.85, 0.24, 0.7]} r={[0, 0, Math.PI / 2]} c="#94a3b8" seg={18} />
      <Cyl rt={0.06} rb={0.06} h={0.45} p={[-0.85, 0.24, 0.925]} r={[Math.PI / 2, 0, 0]} c="#94a3b8" seg={12} />
    </group>
  );
}

// ===========================================================================
// CITY 4 — EV CHARGING STATION (solar canopy, 3 chargers, bays, 2 cars)
// ===========================================================================
export function EVChargingModel({ color = '#22c55e' }) {
  const cars = [
    { x: -0.9, z: 0.35, c: '#ef4444' },
    { x: 0.9, z: 0.35, c: '#3b82f6' },
  ];
  const chargers = [-0.9, 0, 0.9];

  return (
    <group>
      {/* Parking pad and bay lines */}
      <B s={[3.9, 0.04, 2.7]} p={[0, 0.02, 0.1]} c="#475569" ro={0.9} cast={false} />
      {[-1.35, -0.45, 0.45, 1.35].map((x) => (
        <B key={x} s={[0.05, 0.012, 2.1]} p={[x, 0.046, 0.25]} c="#f8fafc" cast={false} />
      ))}

      {/* Charging posts */}
      {chargers.map((x) => (
        <group key={x}>
          <B s={[0.24, 0.85, 0.2]} p={[x, 0.48, -0.95]} c="#e2e8f0" />
          <B s={[0.28, 0.1, 0.24]} p={[x, 0.94, -0.95]} c={color} />
          <B s={[0.16, 0.2, 0.02]} p={[x, 0.74, -0.845]} c="#0f172a" em="#38bdf8" ei={0.3} cast={false} />
          <B s={[0.035, 0.5, 0.035]} p={[x + 0.17, 0.55, -0.93]} c="#1f2937" cast={false} />
        </group>
      ))}
      {cars.map((car) => (
        <B key={`cable-${car.x}`} s={[0.035, 0.035, 0.42]} p={[car.x + 0.17, 0.3, -0.65]} c="#1f2937" cast={false} />
      ))}

      {/* Solar canopy */}
      {[-1.65, 0, 1.65].map((x) => (
        <Cyl key={x} rt={0.04} rb={0.045} h={1.85} p={[x, 0.965, -1.05]} c="#94a3b8" seg={10} />
      ))}
      <group position={[0, 1.95, -0.95]} rotation={[-0.1, 0, 0]}>
        <B s={[3.8, 0.07, 0.85]} p={[0, 0, 0]} c="#1e3a8a" ro={0.25} me={0.45} />
        <B s={[3.9, 0.1, 0.07]} p={[0, 0, 0.44]} c={color} />
        <B s={[3.9, 0.1, 0.07]} p={[0, 0, -0.44]} c={color} />
        <B s={[0.07, 0.1, 0.88]} p={[1.9, 0, 0]} c={color} />
        <B s={[0.07, 0.1, 0.88]} p={[-1.9, 0, 0]} c={color} />
        {[-0.14, 0.14].map((z) => (
          <B key={z} s={[3.7, 0.085, 0.025]} p={[0, 0.006, z]} c="#93c5fd" cast={false} />
        ))}
        {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => (
          <B key={x} s={[0.025, 0.085, 0.78]} p={[x, 0.006, 0]} c="#93c5fd" cast={false} />
        ))}
        <Sign text="EV CHARGING" position={[0, -0.045, 0.47]} width={1.55} bg="#15803d" />
      </group>

      {/* Cars */}
      {cars.map((car) => (
        <group key={car.x} position={[car.x, 0.05, car.z]}>
          <B s={[0.62, 0.2, 1.25]} p={[0, 0.2, 0]} c={car.c} ro={0.35} me={0.3} />
          <B s={[0.54, 0.2, 0.62]} p={[0, 0.4, -0.06]} c="#bae6fd" ro={0.15} me={0.35} />
          {[[-0.29, 0.4], [0.29, 0.4], [-0.29, -0.4], [0.29, -0.4]].map((w, j) => (
            <Cyl key={j} rt={0.1} rb={0.1} h={0.08} p={[w[0], 0.1, w[1]]} r={[0, 0, Math.PI / 2]} c="#0f172a" seg={12} />
          ))}
          <B s={[0.5, 0.05, 0.06]} p={[0, 0.2, 0.635]} c="#fef9c3" em="#fde68a" ei={0.6} cast={false} />
        </group>
      ))}
    </group>
  );
}
