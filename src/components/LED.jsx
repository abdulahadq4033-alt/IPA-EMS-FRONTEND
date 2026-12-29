import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScene } from '../store/sceneStore.jsx';

// Software-simulated LED indicator. This is NOT physical LED control.
// State (powered / restored / waiting / fault / off) comes from the simulation
// and the user's group switch + brightness setting.
export function LED({ groupId, position, size = 0.075 }) {
  const { state } = useScene();
  const st = state.ledStatus?.[groupId] || { state: 'off', brightness: 70, color: '#334155' };
  const matRef = useRef(null);
  const baseColor = st.state === 'off' ? '#334155' : st.color;

  useFrame(({ clock }) => {
    if (!matRef.current) return;
    const t = clock.elapsedTime;
    const b = st.brightness / 100;
    let intensity = 0;
    if (st.state === 'powered') intensity = 1.1 + 1.3 * b;
    else if (st.state === 'restored') intensity = (0.9 + 1.1 * b) * (0.72 + 0.28 * Math.sin(t * 5));
    else if (st.state === 'waiting') intensity = (0.35 + 0.25 * Math.sin(t * 2.2)) * (0.5 + 0.5 * b);
    else if (st.state === 'fault') intensity = 0.7 + 0.7 * Math.abs(Math.sin(t * 4));
    matRef.current.emissiveIntensity = intensity;
  });

  const showGlow = st.state !== 'off';
  return (
    <group position={position}>
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.095, 0.12, 0.07, 16]} />
        <meshStandardMaterial color="#1f2937" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.14, 0]}>
        <sphereGeometry args={[size, 16, 16]} />
        <meshStandardMaterial
          ref={matRef}
          color={baseColor}
          emissive={baseColor}
          emissiveIntensity={st.state === 'off' ? 0 : 1}
          roughness={0.25}
          metalness={0.1}
          toneMapped={false}
        />
      </mesh>
      {showGlow && (
        <mesh position={[0, 0.14, 0]} raycast={() => null}>
          <sphereGeometry args={[size * 1.7, 12, 12]} />
          <meshBasicMaterial
            color={st.color}
            transparent
            opacity={st.state === 'powered' || st.state === 'restored' ? 0.14 : 0.08}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
}

export function LEDRow({ groupId, count = 4, spacing = 0.38, position = [0, 0, 0] }) {
  return (
    <group position={position}>
      {Array.from({ length: count }).map((_, i) => (
        <LED
          key={i}
          groupId={groupId}
          position={[(i - (count - 1) / 2) * spacing, 0, 0]}
        />
      ))}
    </group>
  );
}
