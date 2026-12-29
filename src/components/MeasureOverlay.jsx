import { useScene } from '../store/sceneStore.jsx';
import { Line } from '@react-three/drei';
import { useMemo } from 'react';

export function MeasureOverlay() {
  const { state } = useScene();
  const pts = state.measurePoints;
  const dist = useMemo(() => {
    if (pts.length < 2) return null;
    const a = pts[0];
    const b = pts[1];
    return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
  }, [pts]);

  if (!state.measureActive) return null;

  return (
    <group>
      {pts.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshBasicMaterial color="#ef4444" toneMapped={false} />
        </mesh>
      ))}
      {pts.length === 2 && dist !== null && (
        <Line points={[pts[0], pts[1]]} color="#ef4444" lineWidth={2.5} />
      )}
    </group>
  );
}
