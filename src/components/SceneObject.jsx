import * as THREE from 'three';
import { Transformable } from './Transformable.jsx';
import { LEDRow } from './LED.jsx';
import { Label } from './primitives.jsx';
import { Model } from './Model.jsx';
import { useScene } from '../store/sceneStore.jsx';
import {
  BASE_SIZE, LED_LAYOUT, CONSUMER_BY_TYPE, priorityColor,
} from '../utils/constants.js';

export function SceneObject({ obj }) {
  const { state } = useScene();
  const size = BASE_SIZE[obj.type] || BASE_SIZE.base;
  const labelY = (size ? size[1] * Math.abs(obj.scale?.[1] ?? 1) : 2) + 0.45;
  const led = LED_LAYOUT[obj.type];
  const consumer = CONSUMER_BY_TYPE[obj.type];
  const showPriority = state.viewMode === 'priority' && !!consumer;
  const prioColor = consumer ? priorityColor(consumer.priority) : '#22d3ee';

  return (
    <Transformable id={obj.id}>
      <Model type={obj.type} color={obj.color} />
      {led && (
        <LEDRow
          groupId={led.groupId}
          count={led.count}
          spacing={led.spacing}
          position={[0, 0, led.z]}
        />
      )}
      {obj.type !== 'base' && (
        <Label text={obj.name} position={[0, labelY, 0]} height={0.34} />
      )}
      {showPriority && (
        <group>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.066, 0]}
            raycast={() => null}
            renderOrder={3}
          >
            <ringGeometry args={[2.2, 2.58, 56]} />
            <meshBasicMaterial
              color={prioColor}
              transparent
              opacity={0.85}
              depthWrite={false}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.064, 0]}
            raycast={() => null}
          >
            <circleGeometry args={[2.2, 48]} />
            <meshBasicMaterial
              color={prioColor}
              transparent
              opacity={0.1}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <Label
            text={`PRIORITY ${consumer.priority}`}
            position={[0, labelY + 0.52, 0]}
            height={0.3}
          />
        </group>
      )}
    </Transformable>
  );
}
