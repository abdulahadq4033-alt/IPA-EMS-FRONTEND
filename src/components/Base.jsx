import { B, Cyl, NonInteractive, GroundLabel, Label, Tree, Streetlight } from './primitives.jsx';

const CITY_ROWS = [7.15, 2.55, -2.55, -7.15];
const H_ROADS = [4.85, 0, -4.85];

function Outline({ x, z, w, d, color, y = 0.055, t = 0.07 }) {
  return (
    <>
      <B s={[w, 0.02, t]} p={[x, y, z - d / 2 + t / 2]} c={color} cast={false} />
      <B s={[w, 0.02, t]} p={[x, y, z + d / 2 - t / 2]} c={color} cast={false} />
      <B s={[t, 0.02, d]} p={[x - w / 2 + t / 2, y, z]} c={color} cast={false} />
      <B s={[t, 0.02, d]} p={[x + w / 2 - t / 2, y, z]} c={color} cast={false} />
    </>
  );
}

// Common platform with zones, roads, markings, green spaces, trees,
// street lights and zone labels. Kept inside the selectable "base" object.
export function BaseModel() {
  const trees = [];
  CITY_ROWS.forEach((z, i) => {
    trees.push({ p: [1.5, 0.065, z + 1.0], s: 0.9, kind: i % 2 ? 'cone' : 'round' });
    trees.push({ p: [1.5, 0.065, z - 1.0], s: 0.9, kind: i % 2 ? 'round' : 'cone' });
  });
  [-8, -4, 0, 4, 8].forEach((z, i) => {
    trees.push({ p: [-14.2, 0.065, z], s: 1.0, kind: i % 2 ? 'round' : 'cone' });
  });
  trees.push({ p: [14.15, 0.065, 9.0], s: 0.95, kind: 'round' });
  trees.push({ p: [14.15, 0.065, -9.0], s: 0.95, kind: 'cone' });

  const lights = [];
  [-8, -4, 0, 4, 8].forEach((z) => {
    lights.push({ p: [-8.5, 0, z], dir: 1 });
    lights.push({ p: [0.0, 0, z], dir: -1 });
  });

  const dashesA = [];
  for (let z = -9; z <= 9.01; z += 1.3) {
    if (H_ROADS.some((hz) => Math.abs(z - hz) < 0.65)) continue;
    dashesA.push(z);
  }
  const dashesH = [];
  for (let x = -4.8; x <= 8.41; x += 1.3) dashesH.push(x);

  return (
    <group>
      {/* Platform slab and deck (top surface at y = 0) */}
      <B s={[30, 0.3, 20]} p={[0, -0.19, 0]} c="#27303f" ro={0.85} me={0.1} cast={false} />
      <B s={[29.9, 0.04, 19.9]} p={[0, -0.02, 0]} c="#d5dbe3" ro={0.95} me={0.02} cast={false} />

      <NonInteractive>
        {/* Blue trim around the platform edge */}
        <B s={[30.08, 0.06, 0.08]} p={[0, -0.07, 10.02]} c="#2563eb" cast={false} />
        <B s={[30.08, 0.06, 0.08]} p={[0, -0.07, -10.02]} c="#2563eb" cast={false} />
        <B s={[0.08, 0.06, 20.08]} p={[15.02, -0.07, 0]} c="#2563eb" cast={false} />
        <B s={[0.08, 0.06, 20.08]} p={[-15.02, -0.07, 0]} c="#2563eb" cast={false} />

        {/* Zone pads */}
        <B s={[6.4, 0.04, 19.2]} p={[-13, 0.02, 0]} c="#dbeafe" ro={0.95} cast={false} />
        <Outline x={-13} z={0} w={6.4} d={19.2} color="#0284c7" />
        <B s={[5.2, 0.04, 19.2]} p={[-4, 0.02, 0]} c="#d1fae5" ro={0.95} cast={false} />
        <Outline x={-4} z={0} w={5.2} d={19.2} color="#0d9488" />
        {CITY_ROWS.map((z) => (
          <group key={z}>
            <B s={[13.8, 0.04, 3.7]} p={[7.5, 0.02, z]} c="#e5e7eb" ro={0.95} cast={false} />
            <Outline x={7.5} z={z} w={13.8} d={3.7} color="#64748b" />
          </group>
        ))}

        {/* Roads */}
        <B s={[1.0, 0.04, 19.2]} p={[-8.5, 0.02, 0]} c="#3d4552" ro={0.95} cast={false} />
        <B s={[0.8, 0.04, 19.2]} p={[0.0, 0.02, 0]} c="#3d4552" ro={0.95} cast={false} />
        {H_ROADS.map((z) => (
          <B key={z} s={[13.95, 0.04, 0.75]} p={[7.5, 0.02, z]} c="#3d4552" ro={0.95} cast={false} />
        ))}

        {/* Road centre dashes */}
        {dashesA.map((z) => (
          <group key={`dash-${z}`}>
            <B s={[0.07, 0.012, 0.45]} p={[-8.5, 0.046, z]} c="#fbbf24" cast={false} />
            <B s={[0.065, 0.012, 0.45]} p={[13.15, 0.046, z]} c="#fbbf24" cast={false} />
          </group>
        ))}
        {H_ROADS.map((z) => (
          <group key={`hdash-${z}`}>
            {dashesH.map((x) => (
              <B key={x} s={[0.45, 0.012, 0.07]} p={[x, 0.046, z]} c="#fbbf24" cast={false} />
            ))}
          </group>
        ))}

        {/* Zebra crossings on the vertical roads near each junction */}
        {H_ROADS.map((hz) => (
          <group key={`crossV-${hz}`}>
            {[-8.5, 0.0].map((cx) => (
              <group key={cx}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <B
                    key={i}
                    s={[0.055, 0.012, 0.6]}
                    p={[cx + (i - 2.5) * 0.105, 0.047, hz + 0.72]}
                    c="#f8fafc"
                    cast={false}
                  />
                ))}
              </group>
            ))}
            {/* Crossing on the horizontal road */}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <B
                key={`h-${i}`}
                s={[0.6, 0.012, 0.055]}
                p={[1.8, 0.047, hz + (i - 2.5) * 0.1]}
                c="#f8fafc"
                cast={false}
              />
            ))}
          </group>
        ))}

        {/* Green spaces */}
        {CITY_ROWS.map((z) => (
          <B key={`lawn-${z}`} s={[1.7, 0.025, 2.9]} p={[7.5, 0.052, z]} c="#86efac" ro={0.95} cast={false} />
        ))}
        <B s={[0.45, 0.025, 18.6]} p={[-14.2, 0.052, 0]} c="#86efac" ro={0.95} cast={false} />
        <B s={[0.45, 0.025, 18.6]} p={[-5.5, 0.052, 0]} c="#86efac" ro={0.95} cast={false} />

        {/* Trees */}
        {trees.map((t, i) => (
          <Tree key={i} p={t.p} s={t.s} kind={t.kind} />
        ))}

        {/* Street lights */}
        {lights.map((l, i) => (
          <Streetlight key={i} p={l.p} dir={l.dir} />
        ))}

        {/* Zone titles flat on the platform */}
        <GroundLabel text="GENERATION ZONE" position={[-13, 0.075, 9.1]} width={4.0} />
        <GroundLabel text="CENTRAL CONTROL ZONE" position={[-4, 0.075, 9.1]} width={4.4} />
        <GroundLabel text="CITY ZONE" position={[7.5, 0.075, 9.1]} width={3.2} />
      </NonInteractive>

      {/* City labels between the two buildings of each cluster */}
      {CITY_ROWS.map((z, i) => (
        <Label key={z} text={`CITY ${i + 1}`} position={[7.5, 1.45, z]} height={0.3} />
      ))}
    </group>
  );
}
