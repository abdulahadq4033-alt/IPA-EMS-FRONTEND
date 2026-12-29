import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScene } from '../store/sceneStore.jsx';
import {
  CONSUMER_TYPES, GENERATOR_TYPES, WIRE_COLORS,
  THREE_PHASE_CABLE_RADIUS, THREE_PHASE_HEIGHT,
  CABLE_SUPPORT_COLOR,
} from '../utils/constants.js';
import {
  NET_Y, WIRE_Y, DIST_X, CTRL, GENERATOR_NETWORK, GENERATION_TRUNK,
  DISTRIBUTION_TRUNK, CITY_BUSES, CONSUMER_BRANCHES, HARDWARE_WIRES,
  HARDWARE_NODES, THREE_PHASE_INCOMING, THREE_PHASE_OUTGOING, CITY_DIST_POINT,
  pathLength, pointOnPath,
} from '../utils/network.js';
import { Label, GroundLabel } from './primitives.jsx';

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// ---------------------------------------------------------------------------
// 3D cable segment between two world points (cylinder oriented to the segment).
// ---------------------------------------------------------------------------
function Segment({ a, b, radius, color, emissive, opacity = 1 }) {
  const data = useMemo(() => {
    const va = new THREE.Vector3(a[0], a[1], a[2]);
    const vb = new THREE.Vector3(b[0], b[1], b[2]);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const mid = va.clone().add(vb).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { pos: [mid.x, mid.y, mid.z], quat: q, len };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);

  return (
    <mesh
      position={data.pos}
      quaternion={data.quat}
      castShadow={false}
      receiveShadow={false}
      raycast={() => null}
    >
      <cylinderGeometry args={[radius, radius, Math.max(0.001, data.len), 8]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={emissive}
        roughness={0.4}
        metalness={0.35}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}

function Cable({ path, y, color, radius = 0.042, emissive = 0.5, opacity = 1, highlight = false }) {
  const r = radius * (highlight ? 1.7 : 1);
  return (
    <group>
      {path.slice(1).map((pt, i) => {
        const prev = path[i];
        return (
          <Segment
            key={`${i}-${prev[0]},${prev[1]}-${pt[0]},${pt[1]}`}
            a={[prev[0], y, prev[1]]}
            b={[pt[0], y, pt[1]]}
            radius={r}
            color={color}
            emissive={emissive}
            opacity={opacity}
          />
        );
      })}
    </group>
  );
}

// ---------------------------------------------------------------------------
// Animated energy-flow dots along a path.
// ---------------------------------------------------------------------------
function FlowDots({ path, y, color, speed = 0.5, count = 2, radius = 0.075, highlight = false, reverse = false }) {
  const geo = useMemo(() => ({ path, ...pathLength(path) }), [path]);
  const dots = useRef([]);

  useFrame((state) => {
    const t0 = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const mesh = dots.current[i];
      if (!mesh) continue;
      let t = (t0 * speed + i / count) % 1;
      if (reverse) t = 1 - t;
      const p = pointOnPath(geo.path, geo.cum, geo.total, t);
      mesh.position.set(p[0], y + 0.075, p[1]);
    }
  });

  return (
    <group>
      {Array.from({ length: count }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => { dots.current[i] = el; }}
          raycast={() => null}
          renderOrder={20}
        >
          <sphereGeometry args={[radius * (highlight ? 1.35 : 1), 10, 10]} />
          <meshBasicMaterial color={color} toneMapped={false} transparent opacity={0.95} />
        </mesh>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------------------
// Junction / connection node.
// ---------------------------------------------------------------------------
function Junction({ pos, y = NET_Y, color = WIRE_COLORS.distribution, highlight = false, size = 0.11 }) {
  const s = size * (highlight ? 1.35 : 1);
  return (
    <group position={[pos[0], y + 0.035, pos[1]]}>
      <mesh castShadow={false} receiveShadow={false} raycast={() => null}>
        <cylinderGeometry args={[s * 1.5, s * 1.75, 0.09, 12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.085, 0]} raycast={() => null}>
        <sphereGeometry args={[s * 0.72, 12, 12]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Cable support post for the elevated three-phase power cables.
// ---------------------------------------------------------------------------
function SupportPost({ pos, height = THREE_PHASE_HEIGHT, color = CABLE_SUPPORT_COLOR }) {
  return (
    <group position={[pos[0], 0, pos[1]]}>
      <mesh position={[0, height / 2, 0]} castShadow={false} receiveShadow={false} raycast={() => null}>
        <cylinderGeometry args={[0.025, 0.032, height, 6]} />
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh position={[0, height + 0.02, 0]} castShadow={false} receiveShadow={false} raycast={() => null}>
        <boxGeometry args={[0.18, 0.025, 0.12]} />
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.3} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Three-phase power cables (incoming R-Y-B and outgoing R-Y-B).
// These represent the physical three-phase power distribution architecture.
// They are elevated on supports so they stay visually distinct from the
// low-voltage conceptual energy-flow network at ground level.
// ---------------------------------------------------------------------------
function ThreePhaseCables() {
  const { state } = useScene();
  const { viewMode } = state;
  const visible = viewMode !== 'hardware' && viewMode !== 'exploded';
  if (!visible) return null;

  // Support posts along the incoming run.
  const inSupports = [];
  for (let x = -11.0; x <= -6.0; x += 1.5) {
    inSupports.push([x, -0.8]);
    inSupports.push([x, 0.8]);
  }
  // Support posts along the outgoing run.
  const outSupports = [];
  for (let x = -1.5; x <= 1.5; x += 1.5) {
    outSupports.push([x, -0.8]);
    outSupports.push([x, 0.8]);
  }

  return (
    <group>
      {/* Incoming R-Y-B: generation zone -> central control */}
      {THREE_PHASE_INCOMING.map((c) => (
        <group key={`in-${c.phase}`}>
          <Cable
            path={c.path}
            y={THREE_PHASE_HEIGHT}
            color={c.color}
            radius={THREE_PHASE_CABLE_RADIUS}
            emissive={0.55}
            opacity={0.95}
          />
          <FlowDots
            path={c.path}
            y={THREE_PHASE_HEIGHT}
            color={c.color}
            speed={0.22}
            count={1}
            radius={0.045}
          />
        </group>
      ))}
      {/* Incoming junctions at both ends */}
      {THREE_PHASE_INCOMING.map((c) => (
        <group key={`inj-${c.phase}`}>
          <Junction pos={[c.path[0][0], c.path[0][1]]} y={THREE_PHASE_HEIGHT + 0.02} color={c.color} size={0.09} />
          <Junction pos={[c.path[c.path.length - 1][0], c.path[c.path.length - 1][1]]} y={THREE_PHASE_HEIGHT + 0.02} color={c.color} size={0.09} />
        </group>
      ))}

      {/* Outgoing R-Y-B: central control -> city distribution point */}
      {THREE_PHASE_OUTGOING.map((c) => (
        <group key={`out-${c.phase}`}>
          <Cable
            path={c.path}
            y={THREE_PHASE_HEIGHT}
            color={c.color}
            radius={THREE_PHASE_CABLE_RADIUS}
            emissive={0.55}
            opacity={0.95}
          />
          <FlowDots
            path={c.path}
            y={THREE_PHASE_HEIGHT}
            color={c.color}
            speed={0.22}
            count={1}
            radius={0.045}
          />
        </group>
      ))}
      {THREE_PHASE_OUTGOING.map((c) => (
        <group key={`outj-${c.phase}`}>
          <Junction pos={[c.path[0][0], c.path[0][1]]} y={THREE_PHASE_HEIGHT + 0.02} color={c.color} size={0.09} />
          <Junction pos={[c.path[c.path.length - 1][0], c.path[c.path.length - 1][1]]} y={THREE_PHASE_HEIGHT + 0.02} color={c.color} size={0.09} />
        </group>
      ))}

      {/* Support posts */}
      {inSupports.map((p, i) => (
        <SupportPost key={`ins-${i}`} pos={p} />
      ))}
      {outSupports.map((p, i) => (
        <SupportPost key={`outs-${i}`} pos={p} />
      ))}

      {/* Terminal blocks at the input/output sides of the central area */}
      <group position={[-6.0, THREE_PHASE_HEIGHT + 0.05, 0]}>
        <mesh position={[0, 0, 0]} raycast={() => null}>
          <boxGeometry args={[0.35, 0.12, 1.6]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.4} />
        </mesh>
        <Label text="INCOMING TERMINAL" position={[0, 0.25, 0]} height={0.18} />
      </group>
      <group position={[-1.6, THREE_PHASE_HEIGHT + 0.05, 0]}>
        <mesh position={[0, 0, 0]} raycast={() => null}>
          <boxGeometry args={[0.35, 0.12, 1.6]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.4} />
        </mesh>
        <Label text="OUTGOING TERMINAL" position={[0, 0.25, 0]} height={0.18} />
      </group>

      {/* City-side distribution point */}
      <group position={[CITY_DIST_POINT[0], 0, CITY_DIST_POINT[1]]}>
        <mesh position={[0, 0.22, 0]} raycast={() => null}>
          <boxGeometry args={[0.9, 0.44, 0.9]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.46, 0]} raycast={() => null}>
          <boxGeometry args={[0.95, 0.06, 0.95]} />
          <meshStandardMaterial color="#0d9488" roughness={0.5} metalness={0.4} />
        </mesh>
        <Label text="CITY DISTRIBUTION POINT" position={[0, 0.75, 0]} height={0.2} />
      </group>

      {/* Labels for the three-phase cable runs */}
      <Label text="INCOMING THREE-PHASE SUPPLY — R / Y / B" position={[-8.6, 0.95, 0]} height={0.22} />
      <Label text="OUTGOING THREE-PHASE DISTRIBUTION — R / Y / B" position={[-0.1, 0.95, 0]} height={0.22} />

      {/* Phase legend on the ground */}
      <GroundLabel text="RED R · YELLOW Y · BLUE B — THREE-PHASE POWER CABLES (CONCEPTUAL)" position={[-4, 0.078, -9.6]} width={12} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Energy distribution network: generation -> controller -> consumers.
// ---------------------------------------------------------------------------
function EnergyNetwork() {
  const { state } = useScene();
  const { sim, viewMode, selectedId } = state;
  const selected = state.objects.find((o) => o.id === selectedId);
  const selType = selected ? selected.type : null;
  const selIsConsumer = CONSUMER_TYPES.includes(selType);
  const selIsGenerator = GENERATOR_TYPES.includes(selType);
  const isPriority = viewMode === 'priority';
  const modeFactor = isPriority ? 0.55 : 1;

  const allocByType = Object.fromEntries(sim.consumers.map((c) => [c.type, c]));

  const genInfo = {
    solar: { output: sim.generation.solar.output },
    wind: { output: sim.generation.wind.output },
    thermal: { output: sim.generation.thermal.output },
    battery: { output: Math.abs(sim.batteryFlow) },
  };

  return (
    <group>
      {/* Generation feeders */}
      {GENERATOR_NETWORK.map((g) => {
        const info = genInfo[g.type];
        const active = info.output > 0.05;
        const color = active ? WIRE_COLORS[g.type] : '#475569';
        const highlight = selIsGenerator && selType === g.type;
        const dim = selIsConsumer || (selIsGenerator && !highlight);
        const opacity = dim ? 0.35 : modeFactor;
        const emissive = active ? (highlight ? 1.8 : 0.65) : 0.05;
        const speed = 0.18 + Math.min(0.55, info.output / 90);
        const count = active ? clamp(Math.round(info.output / 22), 1, 3) : 0;
        return (
          <group key={g.type}>
            <Cable path={g.feeder} y={NET_Y} color={color} emissive={emissive} opacity={opacity} highlight={highlight} />
            {active && count > 0 && (
              <FlowDots path={g.feeder} y={NET_Y} color={active && highlight ? '#ffffff' : WIRE_COLORS[g.type]} speed={speed} count={count} highlight={highlight} />
            )}
            <Junction pos={g.terminal} color={color} highlight={highlight} size={0.1} />
            <Junction pos={[g.feeder[g.feeder.length - 1][0], g.feeder[g.feeder.length - 1][1]]} color={color} highlight={highlight} size={0.09} />
          </group>
        );
      })}

      {/* Main generation route to the EMS controller */}
      <Cable
        path={GENERATION_TRUNK}
        y={NET_Y}
        color={sim.available > 0.05 ? WIRE_COLORS.distribution : '#475569'}
        emissive={sim.available > 0.05 ? (selIsGenerator ? 1.6 : 0.6) : 0.05}
        opacity={selIsConsumer ? 0.45 : modeFactor}
        highlight={selIsGenerator}
      />
      {sim.available > 0.05 && (
        <FlowDots
          path={GENERATION_TRUNK}
          y={NET_Y}
          color={WIRE_COLORS.solar}
          speed={0.2 + Math.min(0.5, sim.available / 160)}
          count={2}
          highlight={selIsGenerator}
        />
      )}
      <Junction pos={CTRL} color={sim.available > 0.05 ? WIRE_COLORS.distribution : '#475569'} highlight={selIsGenerator} size={0.13} />

      {/* Main distribution route from the controller */}
      <Cable
        path={DISTRIBUTION_TRUNK}
        y={NET_Y}
        color={sim.totalAllocated > 0.05 ? WIRE_COLORS.distribution : WIRE_COLORS.fault}
        emissive={sim.totalAllocated > 0.05 ? (selIsConsumer ? 1.5 : 0.6) : 0.35}
        opacity={modeFactor}
        highlight={selIsConsumer}
      />
      {sim.totalAllocated > 0.05 && (
        <FlowDots
          path={DISTRIBUTION_TRUNK}
          y={NET_Y}
          color={WIRE_COLORS.distribution}
          speed={0.22 + Math.min(0.5, sim.totalAllocated / 180)}
          count={3}
          highlight={selIsConsumer}
        />
      )}

      {/* City buses and consumer branches */}
      {CITY_BUSES.map((bus) => {
        const alloc = bus.consumers.reduce((s, t) => s + (allocByType[t]?.allocated || 0), 0);
        const allDeferred = bus.consumers.every((t) => allocByType[t]?.status === 'deferred');
        const anyActive = alloc > 0.05;
        const highlight = selIsConsumer && bus.consumers.includes(selType);
        const dim = selIsConsumer && !highlight;
        const color = anyActive
          ? WIRE_COLORS.distribution
          : allDeferred
            ? WIRE_COLORS.waiting
            : WIRE_COLORS.fault;
        const opacity = dim ? 0.25 : modeFactor;
        return (
          <group key={bus.id}>
            <Cable
              path={bus.path}
              y={NET_Y}
              color={color}
              emissive={anyActive ? (highlight ? 1.5 : 0.55) : 0.3}
              opacity={opacity}
              highlight={highlight}
            />
            {anyActive && (
              <FlowDots
                path={bus.path}
                y={NET_Y}
                color={color}
                speed={0.18 + Math.min(0.45, alloc / 80)}
                count={2}
                highlight={highlight}
              />
            )}
            <Junction pos={[DIST_X, bus.path[0][1]]} color={color} highlight={highlight} size={0.09} />
            <Junction pos={[bus.path[bus.path.length - 1][0], bus.path[bus.path.length - 1][1]]} color={color} highlight={highlight} size={0.09} />
          </group>
        );
      })}

      {Object.values(CONSUMER_BRANCHES).map((br) => {
        const c = allocByType[br.type];
        const status = c ? c.status : 'disconnected';
        const alloc = c ? c.allocated : 0;
        const active = alloc > 0.05;
        const highlight = selIsConsumer && selType === br.type;
        const dim = selIsConsumer && !highlight;

        let color = WIRE_COLORS.distribution;
        if (status === 'restored') color = '#34d399';
        else if (status === 'partial') color = '#38bdf8';
        else if (status === 'deferred') color = WIRE_COLORS.waiting;
        else if (status === 'disconnected') color = WIRE_COLORS.fault;
        else if (!active) color = '#475569';

        const opacity = dim ? 0.22 : modeFactor;
        const emissive = active
          ? (highlight ? 1.9 : 0.65)
          : status === 'deferred' || status === 'disconnected' ? 0.45 : 0.05;

        return (
          <group key={br.type}>
            <Cable
              path={br.path}
              y={NET_Y}
              color={color}
              radius={0.046}
              emissive={emissive}
              opacity={opacity}
              highlight={highlight}
            />
            {active && (
              <FlowDots
                path={br.path}
                y={NET_Y}
                color={highlight ? '#ffffff' : color}
                speed={0.25 + 0.45 * (alloc / Math.max(1, c.demand))}
                count={alloc > 10 ? 2 : 1}
                highlight={highlight}
              />
            )}
            <Junction pos={br.terminal} color={color} highlight={highlight} size={0.11} />
          </group>
        );
      })}

      {/* Connection labels (shown in energy / wiring modes) */}
      {viewMode !== 'priority' && (
        <>
          <Label text="EMS CONTROLLER" position={[CTRL[0], 1.15, CTRL[1]]} height={0.24} />
          <Label text="GENERATION ROUTE" position={[-9.5, 0.9, 4.72]} height={0.22} />
          <Label text="DISTRIBUTION ROUTE" position={[DIST_X, 0.9, -2.2]} height={0.22} />
        </>
      )}

      {/* Ground legend for connection colours */}
      {viewMode === 'energy' && (
        <GroundLabel
          text="YELLOW SOLAR · BLUE WIND · ORANGE THERMAL · GREEN BATTERY · CYAN DISTRIBUTION · AMBER WAITING · RED FAULT"
          position={[0, 0.078, -9.62]}
          width={15}
        />
      )}
    </group>
  );
}

// ---------------------------------------------------------------------------
// Electronics / hardware conceptual wiring.
// ---------------------------------------------------------------------------
function HardwareWiring() {
  const { state } = useScene();
  const { viewMode } = state;

  return (
    <group>
      {HARDWARE_WIRES.map((w) => {
        const isFlow = w.kind === 'control' || w.kind === 'power' || w.kind === 'measured';
        const dim = viewMode === 'wiring' ? 0.85 : 0.6;
        return (
          <group key={w.id}>
            <Cable
              path={w.path}
              y={WIRE_Y}
              color={w.color}
              radius={w.kind === 'power' || w.kind === 'ground' ? 0.036 : 0.028}
              emissive={0.5}
              opacity={dim}
            />
            {isFlow && (
              <FlowDots
                path={w.path}
                y={WIRE_Y}
                color={w.color}
                speed={w.kind === 'measured' ? 0.16 : 0.1}
                count={w.kind === 'control' ? 1 : 1}
                radius={0.045}
              />
            )}
          </group>
        );
      })}

      {HARDWARE_NODES.map((n) => (
        <Junction key={n.id} pos={n.pos} y={WIRE_Y} color={WIRE_COLORS[n.kind] || WIRE_COLORS.control} size={0.075} />
      ))}

      <Label text="ESP32 = EMS CONTROLLER" position={[-4, 1.35, 6.4]} height={0.24} />
      <Label text="CONTROL SIGNALS" position={[-2.28, 0.62, 3.85]} height={0.19} />
      <Label text="ULN2803A → LED TERMINALS" position={[-4.0, 0.5, -1.45]} height={0.18} />
      <Label text="INA219 → 5V LED BRANCH ONLY" position={[-2.3, 1.25, -2.6]} height={0.2} />
      <Label text="5V + GND FROM PSU" position={[-1.9, 0.55, 1.2]} height={0.18} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Rendered by App inside the scene. Visibility depends on the view mode.
// ---------------------------------------------------------------------------
export function Wiring() {
  const { state } = useScene();
  const { viewMode } = state;

  const showEnergy = viewMode === 'energy' || viewMode === 'wiring' || viewMode === 'priority';
  const showHardware = viewMode === 'wiring' || viewMode === 'hardware' || viewMode === 'exploded';
  // Three-phase power cables are part of the physical model: visible in all
  // modes except the hardware-focused ones, where the camera is close up.
  const showThreePhase = viewMode !== 'hardware' && viewMode !== 'exploded';

  return (
    <group>
      {showThreePhase && <ThreePhaseCables />}
      {showEnergy && <EnergyNetwork />}
      {showHardware && <HardwareWiring />}
    </group>
  );
}
