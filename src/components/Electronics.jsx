import { B, Cyl, Sph, Sign } from './primitives.jsx';

// ===========================================================================
// ESP32 DEVELOPMENT BOARD (enlarged representation)
// ===========================================================================
export function ESP32Model({ color = '#1d4ed8' }) {
  const pins = [];
  for (let i = 0; i < 15; i++) pins.push(-1.5 + i * (3.0 / 14));
  const holes = [[-1.85, -1.05], [1.85, -1.05], [-1.85, 1.05], [1.85, 1.05]];

  return (
    <group>
      {/* PCB */}
      <B s={[4.0, 0.08, 2.4]} p={[0, 0.12, 0]} c="#0f172a" ro={0.5} me={0.2} />

      {/* Mounting holes */}
      {holes.map((h, i) => (
        <group key={i}>
          <Cyl rt={0.09} rb={0.09} h={0.025} p={[h[0], 0.165, h[1]]} c="#cbd5e1" seg={14} cast={false} />
          <Cyl rt={0.05} rb={0.05} h={0.03} p={[h[0], 0.17, h[1]]} c="#0f172a" seg={12} cast={false} />
        </group>
      ))}

      {/* ESP32 module with metal shield */}
      <B s={[1.5, 0.16, 1.05]} p={[-0.6, 0.24, -0.45]} c="#cbd5e1" ro={0.3} me={0.85} />
      <B s={[1.36, 0.035, 0.9]} p={[-0.6, 0.335, -0.45]} c="#94a3b8" ro={0.35} me={0.8} />
      <B s={[0.48, 0.04, 0.4]} p={[-0.6, 0.355, -0.45]} c="#111827" ro={0.5} me={0.2} />

      {/* PCB antenna traces */}
      {[-1.85, -1.72, -1.59].map((x) => (
        <B key={x} s={[0.05, 0.025, 0.76]} p={[x, 0.17, -0.45]} c="#fbbf24" ro={0.35} me={0.85} cast={false} />
      ))}
      <B s={[0.21, 0.025, 0.05]} p={[-1.655, 0.17, -0.76]} c="#fbbf24" ro={0.35} me={0.85} cast={false} />
      <B s={[0.21, 0.025, 0.05]} p={[-1.655, 0.17, -0.14]} c="#fbbf24" ro={0.35} me={0.85} cast={false} />

      {/* USB port */}
      <B s={[0.72, 0.22, 0.2]} p={[1.05, 0.22, 1.16]} c="#cbd5e1" ro={0.3} me={0.85} />
      <B s={[0.52, 0.1, 0.06]} p={[1.05, 0.22, 1.285]} c="#0f172a" />

      {/* Buttons */}
      <B s={[0.2, 0.1, 0.2]} p={[1.6, 0.2, 0.62]} c="#e2e8f0" />
      <B s={[0.2, 0.1, 0.2]} p={[1.6, 0.2, 0.25]} c="#e2e8f0" />

      {/* Pin headers */}
      {[-1.05, 1.05].map((z) => (
        <group key={z}>
          <B s={[3.4, 0.12, 0.17]} p={[0, 0.22, z]} c={color} />
          {pins.map((x, i) => (
            <B key={i} s={[0.055, 0.28, 0.055]} p={[x, 0.28, z]} c="#fbbf24" ro={0.35} me={0.85} cast={false} />
          ))}
        </group>
      ))}

      {/* Small components */}
      <B s={[0.26, 0.12, 0.2]} p={[0.55, 0.22, 0.05]} c="#111827" />
      <Cyl rt={0.08} rb={0.08} h={0.22} p={[0.85, 0.27, -0.55]} c="#334155" seg={12} />
      <Cyl rt={0.08} rb={0.08} h={0.22} p={[1.1, 0.27, -0.55]} c="#334155" seg={12} />
      <Cyl rt={0.085} rb={0.085} h={0.02} p={[0.85, 0.39, -0.55]} c="#cbd5e1" seg={12} cast={false} />
      <Cyl rt={0.085} rb={0.085} h={0.02} p={[1.1, 0.39, -0.55]} c="#cbd5e1" seg={12} cast={false} />
      <Sph rad={0.045} p={[0.3, 0.19, 0.9]} c="#ef4444" em="#ef4444" ei={1.5} seg={10} />
      <Sph rad={0.045} p={[0.5, 0.19, 0.9]} c="#22c55e" em="#22c55e" ei={1.5} seg={10} />
    </group>
  );
}

// ===========================================================================
// ULN2803A DARLINGTON DRIVER (DIP-18 IC on breakout board)
// ===========================================================================
export function ULN2803Model({ color = '#1e293b' }) {
  const pins = [];
  for (let i = 0; i < 9; i++) pins.push(-0.8 + i * 0.2);
  const screws = [-0.24, -0.08, 0.08, 0.24];
  const holes = [[-1.22, -0.5], [1.22, -0.5], [-1.22, 0.5], [1.22, 0.5]];

  return (
    <group>
      {/* Breakout board */}
      <B s={[2.6, 0.06, 1.15]} p={[0, 0.11, 0]} c="#1d4ed8" ro={0.5} me={0.15} />
      {holes.map((h, i) => (
        <Cyl key={i} rt={0.055} rb={0.055} h={0.065} p={[h[0], 0.145, h[1]]} c="#fbbf24" seg={12} cast={false} />
      ))}

      {/* DIP-18 IC body */}
      <B s={[1.7, 0.24, 0.55]} p={[0, 0.26, 0]} c={color} ro={0.55} me={0.1} />
      <B s={[0.12, 0.04, 0.22]} p={[-0.78, 0.39, 0]} c="#94a3b8" cast={false} />
      <Cyl rt={0.045} rb={0.045} h={0.02} p={[-0.68, 0.385, 0.17]} c="#cbd5e1" seg={10} cast={false} />

      {/* Gull-wing pins */}
      {pins.map((x) => (
        <group key={x}>
          <B s={[0.065, 0.035, 0.24]} p={[x, 0.19, 0.37]} c="#cbd5e1" ro={0.3} me={0.85} cast={false} />
          <B s={[0.065, 0.035, 0.24]} p={[x, 0.19, -0.37]} c="#cbd5e1" ro={0.3} me={0.85} cast={false} />
          <B s={[0.065, 0.1, 0.035]} p={[x, 0.155, 0.275]} c="#cbd5e1" ro={0.3} me={0.85} cast={false} />
          <B s={[0.065, 0.1, 0.035]} p={[x, 0.155, -0.275]} c="#cbd5e1" ro={0.3} me={0.85} cast={false} />
        </group>
      ))}

      {/* Screw terminal blocks */}
      {[-1.05, 1.05].map((x) => (
        <group key={x}>
          <B s={[0.34, 0.34, 0.72]} p={[x, 0.31, 0]} c="#16a34a" />
          {screws.map((z) => (
            <Cyl key={z} rt={0.055} rb={0.055} h={0.03} p={[x, 0.495, z]} c="#cbd5e1" seg={10} cast={false} />
          ))}
        </group>
      ))}
    </group>
  );
}

// ===========================================================================
// INA219 CURRENT / VOLTAGE SENSOR BREAKOUT
// ===========================================================================
export function INA219Model({ color = '#1d4ed8' }) {
  const headerPins = [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5];
  const holes = [[-1.05, -0.67], [1.05, -0.67], [-1.05, 0.67], [1.05, 0.67]];

  return (
    <group>
      {/* Breakout board */}
      <B s={[2.3, 0.06, 1.5]} p={[0, 0.12, 0]} c={color} ro={0.5} me={0.15} />
      {holes.map((h, i) => (
        <Cyl key={i} rt={0.06} rb={0.06} h={0.065} p={[h[0], 0.155, h[1]]} c="#fbbf24" seg={12} cast={false} />
      ))}

      {/* INA219 IC */}
      <B s={[0.5, 0.13, 0.4]} p={[-0.35, 0.215, 0.1]} c="#111827" ro={0.5} me={0.1} />
      {[-0.52, -0.35, -0.18].map((x) => (
        <group key={x}>
          <B s={[0.06, 0.03, 0.15]} p={[x, 0.18, 0.36]} c="#cbd5e1" ro={0.3} me={0.85} cast={false} />
          <B s={[0.06, 0.03, 0.15]} p={[x, 0.18, -0.16]} c="#cbd5e1" ro={0.3} me={0.85} cast={false} />
        </group>
      ))}

      {/* Shunt resistor */}
      <B s={[0.75, 0.13, 0.4]} p={[0.45, 0.215, -0.25]} c="#cbd5e1" ro={0.25} me={0.9} />
      <B s={[0.68, 0.03, 0.3]} p={[0.45, 0.29, -0.25]} c="#94a3b8" cast={false} />

      {/* Pin header */}
      <B s={[1.2, 0.12, 0.15]} p={[0, 0.2, -0.62]} c="#111827" />
      {headerPins.map((x) => (
        <B key={x} s={[0.055, 0.26, 0.055]} p={[x, 0.26, -0.62]} c="#fbbf24" ro={0.35} me={0.85} cast={false} />
      ))}

      {/* Screw terminals */}
      {[-0.7, 0.7].map((x) => (
        <group key={x}>
          <B s={[0.5, 0.32, 0.36]} p={[x, 0.3, 0.5]} c="#16a34a" />
          {[-0.12, 0.12].map((dx) => (
            <Cyl key={dx} rt={0.05} rb={0.05} h={0.03} p={[x + dx, 0.475, 0.5]} c="#cbd5e1" seg={10} cast={false} />
          ))}
        </group>
      ))}

      {/* Small passive components */}
      <B s={[0.22, 0.08, 0.14]} p={[-0.75, 0.19, -0.3]} c="#334155" cast={false} />
      <B s={[0.16, 0.07, 0.1]} p={[0.75, 0.185, 0.15]} c="#334155" cast={false} />
    </group>
  );
}

// ===========================================================================
// LED CONNECTION TERMINALS (12 groups: 4 generation + 8 consumer)
// ===========================================================================
export function LEDTerminalsModel({ color = '#0f766e' }) {
  const rows = [0.33, -0.33];
  const cols = [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5];
  const holes = [[-1.62, -0.52], [1.62, -0.52], [-1.62, 0.52], [1.62, 0.52]];
  return (
    <group>
      {/* Carrier board */}
      <B s={[3.5, 0.07, 1.25]} p={[0, 0.115, 0]} c="#0f172a" ro={0.55} me={0.15} />
      {holes.map((h, i) => (
        <Cyl key={i} rt={0.05} rb={0.05} h={0.07} p={[h[0], 0.14, h[1]]} c="#fbbf24" seg={12} cast={false} />
      ))}

      {/* 12 screw terminal blocks */}
      {rows.map((rz, ri) => cols.map((cx, ci) => (
        <group key={`${ri}-${ci}`} position={[cx, 0.15, rz]}>
          <B s={[0.46, 0.34, 0.4]} p={[0, 0.17, 0]} c={ci < 3 ? color : '#15803d'} ro={0.55} me={0.1} />
          <Cyl rt={0.075} rb={0.075} h={0.03} p={[0, 0.35, 0]} c="#cbd5e1" seg={10} cast={false} />
          <B s={[0.3, 0.02, 0.05]} p={[0, 0.345, -0.12]} c="#94a3b8" cast={false} />
          <B s={[0.045, 0.02, 0.14]} p={[0, 0.345, -0.12]} c="#94a3b8" cast={false} />
        </group>
      )))}

      <Sign text="LED TERMINALS · 12 GROUPS" position={[0, 0.14, 0.637]} width={1.95} bg="#0f766e" />
    </group>
  );
}

// ===========================================================================
// 5V POWER SUPPLY UNIT (enclosed chassis, fan grille, terminals, switch)
// ===========================================================================
export function PowerSupplyModel({ color = '#6b7280' }) {
  const feet = [[-1.25, -0.65], [1.25, -0.65], [-1.25, 0.65], [1.25, 0.65]];
  return (
    <group>
      {/* Feet */}
      {feet.map((f, i) => (
        <Cyl key={i} rt={0.1} rb={0.11} h={0.1} p={[f[0], 0.05, f[1]]} c="#111827" seg={12} />
      ))}

      {/* Chassis */}
      <B s={[3.0, 1.0, 1.7]} p={[0, 0.6, 0]} c={color} ro={0.45} me={0.55} />

      {/* Top vents */}
      {[-0.85, -0.55, -0.25, 0.05, 0.35].map((z) => (
        <B key={z} s={[1.2, 0.025, 0.08]} p={[-0.75, 1.11, z]} c="#374151" cast={false} />
      ))}

      {/* Fan grille */}
      <mesh position={[0.7, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.32, 0.045, 10, 28]} />
        <meshStandardMaterial color="#111827" roughness={0.6} metalness={0.4} />
      </mesh>
      <B s={[0.56, 0.03, 0.055]} p={[0.7, 1.125, 0]} c="#111827" cast={false} />
      <B s={[0.055, 0.03, 0.56]} p={[0.7, 1.125, 0]} c="#111827" cast={false} />
      <Cyl rt={0.08} rb={0.08} h={0.04} p={[0.7, 1.125, 0]} c="#374151" seg={14} cast={false} />

      {/* Front panel: AC inlet */}
      <B s={[0.42, 0.36, 0.22]} p={[-0.95, 0.42, 0.94]} c="#111827" />
      {[-0.1, 0, 0.1].map((dx) => (
        <B key={dx} s={[0.035, 0.12, 0.03]} p={[-0.95 + dx, 0.44, 1.045]} c="#cbd5e1" cast={false} />
      ))}
      {/* Rocker switch */}
      <B s={[0.24, 0.15, 0.06]} p={[-0.95, 0.78, 0.87]} c="#ef4444" em="#ef4444" ei={0.15} />

      {/* Power LED */}
      <Sph rad={0.05} p={[0.0, 0.82, 0.87]} c="#22c55e" em="#22c55e" ei={1.8} seg={10} />

      {/* Front vents */}
      {[0, 1, 2].map((i) => (
        <B key={i} s={[0.66, 0.035, 0.03]} p={[-0.25, 0.26 + i * 0.08, 0.87]} c="#374151" cast={false} />
      ))}

      {/* DC output terminal block */}
      <B s={[0.95, 0.38, 0.26]} p={[0.85, 0.42, 0.95]} c="#16a34a" />
      {[0.55, 0.85, 1.15].map((x) => (
        <Cyl key={x} rt={0.06} rb={0.06} h={0.035} p={[x, 0.62, 0.95]} c="#cbd5e1" seg={10} cast={false} />
      ))}
    </group>
  );
}
