import * as T from "three";

type XYZ = readonly [number, number, number];
type Part = { matrix: T.Matrix4; color?: T.Color };

export function buildResidence(scene: T.Object3D) {
  const ground = new T.Group();
  const first = new T.Group();
  const roof = new T.Group();
  const roofSurfaces: T.Mesh[] = [];
  scene.add(ground, first, roof);

  const cube = new T.BoxGeometry();
  const cylinder = new T.CylinderGeometry(1, 1, 1, 14);
  const tile = new T.CylinderGeometry(1, 1, 1, 5);
  const leaf = new T.SphereGeometry(1, 6, 4);
  const transform = new T.Object3D();
  const batches = new Map<T.Group, Map<string, { geometry: T.BufferGeometry; material: T.MeshStandardMaterial; parts: Part[] }>>();
  const materials = {
    plaster: new T.MeshStandardMaterial({ color: "#e8d8bb" }),
    trim: new T.MeshStandardMaterial({ color: "#f1e6cf" }),
    cut: new T.MeshStandardMaterial({ color: "#cdb393" }),
    timber: new T.MeshStandardMaterial({ color: "#82512d" }),
    dark: new T.MeshStandardMaterial({ color: "#3b3028" }),
    floors: new T.MeshStandardMaterial({ color: "#efddba", roughness: 0.38 }),
    linen: new T.MeshStandardMaterial({ color: "#e3d0ac" }),
    brass: new T.MeshStandardMaterial({ color: "#c2944e", roughness: 0.42, metalness: 0.22 }),
    light: new T.MeshStandardMaterial({ color: "#ffcb78", emissive: "#c77731", emissiveIntensity: 0.5 }),
    tinted: new T.MeshStandardMaterial({ color: "#fff", roughness: 0.88 }),
  };
  type Material = keyof typeof materials;

  function part(group: T.Group, geometry: T.BufferGeometry, material: Material, position: XYZ, size: XYZ, color?: string, rotation: XYZ = [0, 0, 0]) {
    let map = batches.get(group);
    if (!map) { map = new Map(); batches.set(group, map); }
    const key = `${geometry.id}-${material}`;
    let batch = map.get(key);
    if (!batch) {
      batch = { geometry, material: materials[material], parts: [] };
      map.set(key, batch);
    }
    transform.position.set(...position);
    transform.scale.set(...size);
    transform.rotation.set(...rotation);
    transform.updateMatrix();
    batch.parts.push({ matrix: transform.matrix.clone(), color: color ? new T.Color(color) : undefined });
  }

  function box(group: T.Group, position: XYZ, size: XYZ, material: Material, color?: string) {
    part(group, cube, material, position, size, color);
  }

  function column(group: T.Group, x: number, z: number, base: number, height: number, radius: number) {
    box(group, [x, base + 0.075, z], [radius * 2.65, 0.15, radius * 2.65], "dark");
    part(group, cylinder, "timber", [x, base + height / 2, z], [radius, height - 0.18, radius]);
    [0.18, 0.26, height - 0.23, height - 0.12, height - 0.055].forEach((y, index) => {
      const ring = radius * (index === 2 ? 1.1 : 1.31);
      part(group, cylinder, "timber", [x, base + y, z], [ring, 0.086, ring]);
    });
  }

  function timberOpening(group: T.Group, x: number, z: number, bottom: number, width: number, height: number, door = false) {
    box(group, [x, bottom + height / 2, z], [width + 0.13, height + 0.13, 0.098], "timber");
    box(group, [x, bottom + height / 2, z + 0.06], [width - 0.13, height - 0.12, 0.027], door ? "timber" : "dark");
    const edges = door ? 2 : 5;
    for (let edge = 0; edge <= edges; edge++) {
      box(group, [x + width * (edge / edges - 0.5), bottom + height / 2, z + 0.085], [0.044, height, 0.055], "timber");
    }
    for (let row = 1; row < 4; row++) {
      box(group, [x, bottom + height * row / 4, z + 0.087], [width, 0.042, 0.055], "timber");
    }
    if (door) box(group, [x + 0.15, bottom + height * 0.5, z + 0.12], [0.048, 0.13, 0.05], "brass");
  }

  function wall(group: T.Group, x: number, z: number, width: number, depth: number, height = 1.97) {
    box(group, [x, 0.22 + height / 2, z], [width, height, depth], "plaster");
    box(group, [x, height + 0.23, z], [width + 0.016, 0.036, depth + 0.016], "cut");
    box(group, [x, 0.28, z], [width + 0.035, 0.11, depth + 0.025], "timber");
  }

  function bed(group: T.Group, x: number, z: number, cover: string) {
    box(group, [x, 0.39, z], [1.18, 0.28, 1.58], "timber");
    box(group, [x, 0.57, z], [1.13, 0.21, 1.53], "linen");
    box(group, [x, 0.71, z - 0.7], [1.2, 0.78, 0.09], "timber");
    box(group, [x - 0.28, 0.72, z - 0.43], [0.47, 0.15, 0.34], "trim");
    box(group, [x + 0.28, 0.72, z - 0.43], [0.47, 0.15, 0.34], "trim");
    box(group, [x, 0.69, z + 0.29], [1.13, 0.056, 0.76], "tinted", cover);
  }

  function bench(group: T.Group, x: number, z: number, width: number) {
    box(group, [x, 0.4, z], [width, 0.28, 0.58], "timber");
    box(group, [x, 0.56, z], [width - 0.12, 0.16, 0.51], "linen");
    box(group, [x, 0.79, z - 0.24], [width, 0.44, 0.15], "linen");
  }

  function sconce(group: T.Group, x: number, y: number, z: number) {
    box(group, [x, y, z], [0.09, 0.26, 0.09], "timber");
    box(group, [x, y + 0.025, z + 0.07], [0.09, 0.15, 0.1], "light");
  }

  function railing(group: T.Group, from: number, to: number, z: number, base: number) {
    const length = to - from;
    for (const y of [0.1, 0.51]) box(group, [(from + to) / 2, base + y, z], [length, 0.09, 0.13], "timber");
    const rods = Math.round(length / 0.22);
    for (let i = 0; i <= rods; i++) {
      part(group, cylinder, "timber", [from + i * length / rods, base + 0.29, z], [0.033, 0.36, 0.033]);
    }
  }

  const stones = ["#958679", "#b0a195", "#aa9480", "#c0ad9a", "#8c8178"];
  const reds = ["#87412f", "#a14a35", "#773528", "#ab553d", "#98432f"];
  const pavement = ["#a4553f", "#a8583e", "#493f38", "#4f4741"];

  box(ground, [0, -0.8, 0.66], [13.5, 0.24, 8.22], "dark");
  for (let x = 0; x < 30; x++) for (let z = 0; z < 18; z++) {
    const central = x >= 13 && x <= 16;
    box(ground, [(x - 14.5) * 0.447, -0.668, (z - 8.5) * 0.45 + 0.66], [0.434, 0.036, 0.437], "tinted", pavement[(central || (x + z) % 2 === 0 ? 0 : 2) + (x * 3 + z) % 2]);
  }
  box(ground, [0, -0.335, 0], [11.94, 0.64, 6.2], "plaster");
  box(ground, [0, 0.015, 0], [11.98, 0.13, 6.22], "dark");
  box(ground, [0, 0.12, -0.03], [11.86, 0.12, 6.12], "floors");
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 28; i++) {
      const x = (i - 13.5) * 0.42 + (row % 2 ? 0.075 : 0);
      if (Math.abs(x) > 1.05) box(ground, [x, -0.57 + row * 0.147, 3.12], [0.405, 0.13, 0.065], "tinted", stones[(i * 3 + row * 2) % stones.length]);
    }
    for (let i = 0; i < 15; i++) for (const side of [-1, 1]) {
      box(ground, [side * 5.99, -0.57 + row * 0.147, (i - 7) * 0.402], [0.07, 0.132, 0.39], "tinted", stones[(i * 2 + row + side + 1) % stones.length]);
    }
  }
  for (let step = 0; step < 5; step++) {
    box(ground, [0, -0.62 + step * 0.083, 4.45 - step * 0.27], [2.18, 0.087 + step * 0.166, 0.34], "tinted", ["#ad835e", "#c09872", "#bc9978"][step % 3]);
  }
  for (const side of [-1, 1]) {
    box(ground, [side * 2.74, 0.42, 3.07], [3.15, 0.46, 0.21], "trim");
    box(ground, [side * 2.74, 0.68, 3.07], [3.2, 0.088, 0.3], "dark");
    for (let i = 0; i < 7; i++) box(ground, [side * (1.38 + i * 0.44), 0.44, 3.19], [0.11, 0.25, 0.035], "cut");
  }
  for (const x of [-4.12, -1.66, 1.66, 4.12]) column(ground, x, 2.93, 0.17, 2.35, 0.16);
  for (const x of [-5.02, 5.02]) {
    wall(ground, x, 1.66, 1.76, 0.14, 1.86);
    timberOpening(ground, x, 1.75, 0.78, 1.25, 0.94);
  }
  for (let i = 0; i < 10; i++) {
    const x = i < 5 ? -5.65 + i * 0.92 : 1.56 + (i - 5) * 0.92;
    const z = 3.48 + (i % 3) * 0.28;
    const radius = 0.15 + (i % 3) * 0.026;
    part(ground, cylinder, "tinted", [x, -0.5, z], [radius, 0.32, radius], i % 2 ? "#9a5130" : "#60463a");
    for (let j = 0; j < 7; j++) {
      const angle = j * 2.4;
      part(ground, leaf, "tinted", [x + Math.cos(angle) * 0.13, -0.27 + (j % 3) * 0.09, z + Math.sin(angle) * 0.13], [0.09, 0.21, 0.06], ["#5c6539", "#787642", "#455b36"][j % 3], [0.38 * Math.sin(angle), angle, 0.4 * Math.cos(angle)]);
    }
  }

  for (const group of [ground, first]) {
    const upper = group === first;
    const x = upper ? 4.65 : 5.8;
    const rear = upper ? -2.44 : -2.87;
    const depth = upper ? 3.95 : 4.68;
    const height = upper ? 1.82 : 2.07;
    if (upper) {
      box(group, [0, -0.015, -0.15], [10.1, 0.27, 5.62], "cut");
      box(group, [0, 0.15, -0.15], [10.1, 0.114, 5.62], "floors");
      railing(group, -4.95, 4.95, 2.55, 0.18);
      for (const post of [-4.9, -2.5, 0, 2.5, 4.9]) box(group, [post, 0.5, 2.55], [0.14, 0.72, 0.15], "timber");
    }
    wall(group, 0, rear, x * 2, 0.16, height);
    for (const side of [-1, 1]) {
      wall(group, side * x, rear + depth / 2, 0.16, depth, height * 0.82);
      wall(group, side * 1.68, rear + depth / 2, 0.15, depth, height);
      wall(group, side * (upper ? 3.19 : 3.74), -0.5, upper ? 2.85 : 3.95, 0.16, height * 0.77);
      timberOpening(group, side * (upper ? 3.4 : 4.1), rear + 0.112, 0.75, 1.38, 0.9);
      timberOpening(group, side * 2.58, -0.39, 0.23, 0.73, height * 0.73, true);
      sconce(group, side * 3.5, 1.3, -0.39);
      sconce(group, side * 1.21, 1.56, rear + 0.11);
    }
    bed(group, upper ? -3.17 : -3.75, 0.74, "#8a8c59");
    bed(group, upper ? 3.18 : 3.85, 0.66, "#9a7752");
    if (!upper) bed(group, 3.8, -1.69, "#7a8063");
    bench(group, 0.15, rear + 0.54, 1.64);
  }

  box(ground, [0, 0.3, -0.05], [1.43, 0.27, 0.83], "trim");
  box(ground, [0, 0.455, -0.05], [1.48, 0.06, 0.86], "dark");
  for (const x of [-0.45, 0, 0.45]) {
    part(ground, cylinder, "brass", [x, 0.58, -0.05], [0.027, 0.24, 0.027]);
    part(ground, cylinder, "brass", [x, 0.7, -0.05], [0.086, 0.035, 0.086]);
  }
  for (const x of [-0.94, 0.94]) column(ground, x, -0.12, 0.2, 1.88, 0.108);
  box(ground, [0, 2.04, -0.12], [2.1, 0.21, 0.23], "timber");
  for (let i = 0; i < 9; i++) {
    const angle = i * Math.PI / 8;
    part(ground, cube, "timber", [1.46 + Math.cos(angle) * 0.49, 1.38 + Math.sin(angle) * 0.49, -1.45], [0.19, 0.14, 0.21], undefined, [0, 0, angle - Math.PI / 2]);
  }

  function hipped(group: T.Group, width: number, depth: number, ridge: number, base: number, rise: number, zOffset: number) {
    const corners = [
      new T.Vector3(-width / 2, base, zOffset + depth / 2), new T.Vector3(width / 2, base, zOffset + depth / 2),
      new T.Vector3(width / 2, base, zOffset - depth / 2), new T.Vector3(-width / 2, base, zOffset - depth / 2),
    ];
    const left = new T.Vector3(-ridge / 2, base + rise, zOffset);
    const right = new T.Vector3(ridge / 2, base + rise, zOffset);
    const panels = [[corners[0], corners[1], left, right], [corners[1], corners[2], right, right], [corners[2], corners[3], right, left], [corners[3], corners[0], left, left]];
    const slopes = new T.BufferGeometry();
    const vertices: number[] = [];
    const tileRotation = new T.Euler();
    const tileAxis = new T.Vector3(0, 1, 0);
    const direction = new T.Vector3();
    const quaternion = new T.Quaternion();
    for (const [edge, opposite, peak, otherPeak] of panels) {
      for (const vertex of [edge, opposite, peak, opposite, otherPeak, peak]) vertices.push(...vertex.toArray());
      const rows = Math.ceil(edge.distanceTo(peak) / 0.21);
      for (let row = 0; row < rows; row++) {
        const progress = (row + 0.38) / rows;
        const start = edge.clone().lerp(peak, progress);
        const end = opposite.clone().lerp(otherPeak, progress);
        const columns = Math.max(1, Math.floor(start.distanceTo(end) / 0.14));
        for (let col = 0; col < columns; col++) {
          const across = (col + 0.5) / columns;
          const center = start.clone().lerp(end, across);
          direction.copy(peak).lerp(otherPeak, across).sub(edge.clone().lerp(opposite, across)).normalize();
          tileRotation.setFromQuaternion(quaternion.setFromUnitVectors(tileAxis, direction));
          part(group, tile, "tinted", [center.x, center.y + 0.038, center.z], [0.068, 0.245, 0.068], reds[(row * 7 + col * 3) % reds.length], [tileRotation.x, tileRotation.y, tileRotation.z]);
        }
      }
    }
    slopes.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    slopes.computeVertexNormals();
    const mesh = new T.Mesh(slopes, new T.MeshStandardMaterial({ color: "#763a2c", side: T.DoubleSide }));
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    group.add(mesh);
    roofSurfaces.push(mesh);
    box(group, [0, base - 0.025, zOffset], [width + 0.04, 0.107, depth + 0.04], "trim");
    part(group, cylinder, "tinted", [0, base + rise + 0.05, zOffset], [0.086, ridge + 0.12, 0.086], "#a7523a", [0, 0, Math.PI / 2]);
  }
  hipped(roof, 12.6, 6.75, 5.2, 0.04, 1.47, -0.06);
  hipped(roof, 9.05, 4.7, 4.4, 1.14, 1.12, -0.5);
  hipped(roof, 4.45, 2.45, 1.7, 0.08, 1.05, 2.81);
  for (const side of [-1, 1]) {
    const wing = new T.Group();
    wing.position.x = side * 4.99;
    ground.add(wing);
    hipped(wing, 2.76, 2.4, 1.04, 2.1, 0.45, 1.27);
  }

  const gable = new T.Shape().moveTo(-1.71, 0).lineTo(0, 1.16).lineTo(1.71, 0).closePath();
  const centralCut = new T.Path();
  centralCut.absellipse(0, 0.63, 0.105, 0.15, 0, Math.PI * 2, true);
  gable.holes.push(centralCut);
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    const hole = new T.Path();
    hole.absellipse(side * (0.17 + i * 0.22), 0.39 - i * 0.063, 0.07, 0.11 - i * 0.014, 0, Math.PI * 2, true, side * -0.53);
    gable.holes.push(hole);
  }
  const gableMesh = new T.Mesh(new T.ShapeGeometry(gable), materials.trim);
  gableMesh.position.set(0, 0.22, 4.065);
  roof.add(gableMesh);
  for (const side of [-1, 1]) {
    part(roof, cube, "trim", [side * 0.85, 0.83, 4.11], [2.1, 0.095, 0.16], undefined, [0, 0, side * -0.611]);
  }
  part(roof, cylinder, "trim", [0, 1.52, 4.095], [0.055, 0.35, 0.055]);
  part(roof, leaf, "trim", [0, 1.62, 4.09], [0.105, 0.13, 0.09]);

  for (const [group, map] of batches) for (const { geometry, material, parts } of map.values()) {
    const mesh = new T.InstancedMesh(geometry, material, parts.length);
    parts.forEach((item, index) => { mesh.setMatrixAt(index, item.matrix); if (item.color) mesh.setColorAt(index, item.color); });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return { ground, first, roof, roofSurfaces };
}
