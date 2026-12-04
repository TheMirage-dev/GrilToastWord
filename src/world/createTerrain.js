import * as THREE from 'three';

const material = (color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });

function cylinder(radiusTop, radiusBottom, height, color, segments = 64) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
    material(color),
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createTerrain(scene) {
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(200, 80),
    new THREE.MeshBasicMaterial({ color: '#101b30' }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -1.32;
  scene.add(water);

  const island = cylinder(14.5, 12.9, 1.55, '#514f63');
  island.position.y = -0.58;
  scene.add(island);

  const shoreline = cylinder(14.55, 14.32, 0.2, '#c6a678');
  shoreline.position.y = 0.22;
  scene.add(shoreline);

  const meadow = new THREE.Mesh(
    new THREE.CylinderGeometry(14.32, 14.32, 0.22, 96),
    material('#314c50'),
  );
  meadow.position.y = 0.37;
  meadow.receiveShadow = true;
  scene.add(meadow);

  const pathMaterial = material('#b8a78d');
  const paths = [
    [0, 0.5, 0, 2.1, 10.1],
    [-3.55, 0.5, 1.7, 7.1, 1.55],
    [3.8, 0.5, 1.7, 6.8, 1.55],
    [0, 0.5, -3.1, 1.55, 6.9],
    [-6.15, 0.5, -4.7, 5.2, 1.25],
    [6.25, 0.5, -4.5, 5.3, 1.25],
    [-7.3, 0.5, 4.8, 4.7, 1.25],
    [7.4, 0.5, 4.7, 4.8, 1.25],
  ];
  paths.forEach(([x, y, z, width, depth]) => {
    const path = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, depth), pathMaterial);
    path.position.set(x, y, z);
    path.receiveShadow = true;
    scene.add(path);
  });

  addFlowerGardens(scene);
  addLanterns(scene);
}

function addFlowerGardens(scene) {
  const random = seededRandom(2026);
  const flowers = ['#e7a5bc', '#ff0000', '#a8bddb', '#d2a7d8', '#f3ddd0'];
  const stemInstances = [];
  const centerInstances = [];
  const petalsByColor = new Map(flowers.map((color) => [color, []]));
  const beds = [
    [-8.7, -1.8, 1.9], [8.8, -1.3, 1.8], [-8.9, 2.8, 1.7],
    [8.7, 3.2, 1.8], [-5.7, -8.3, 1.9], [5.8, -8.1, 1.9],
    [-4.7, 8.3, 1.8], [4.9, 8.2, 1.8], [-10.8, -6.2, 1.35],
    [10.7, -6.0, 1.4], [-10.8, 6.4, 1.35], [10.8, 6.5, 1.35],
  ];

  beds.forEach(([centerX, centerZ, radius], bedIndex) => {
    const bed = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 0.09, 32),
      material(bedIndex % 2 ? '#526c54' : '#5c7053'),
    );
    bed.position.set(centerX, 0.52, centerZ);
    scene.add(bed);

    for (let i = 0; i < 13; i += 1) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * radius * 0.84;
      const x = centerX + Math.cos(angle) * distance;
      const z = centerZ + Math.sin(angle) * distance;
      const color = flowers[(i + bedIndex) % flowers.length];
      const size = 0.65 + random() * 0.55;
      const bloomY = 0.88 + 0.3 * size;
      stemInstances.push({ position: [x, 0.69 + 0.15 * size, z], scale: [size, size, size] });
      centerInstances.push({ position: [x, bloomY, z], scale: [size, size, size] });
      for (let petalIndex = 0; petalIndex < 5; petalIndex += 1) {
        const petalAngle = (petalIndex / 5) * Math.PI * 2;
        petalsByColor.get(color).push({
          position: [
            x + Math.cos(petalAngle) * 0.07 * size,
            bloomY,
            z + Math.sin(petalAngle) * 0.07 * size,
          ],
          scale: [size, 0.6 * size, size],
        });
      }
    }
  });

  addInstances(
    scene,
    new THREE.CylinderGeometry(0.018, 0.027, 0.3, 6),
    material('#89a278'),
    stemInstances,
  );
  addInstances(
    scene,
    new THREE.SphereGeometry(0.035, 8, 8),
    material('#f4d781'),
    centerInstances,
  );
  const petalGeometry = new THREE.SphereGeometry(0.065, 9, 7);
  flowers.forEach((color) => {
    const petalMaterial = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.12,
      roughness: 0.65,
    });
    addInstances(scene, petalGeometry, petalMaterial, petalsByColor.get(color));
  });

  const shrubMaterial = material('#435e50');
  for (let i = 0; i < 40; i += 1) {
    const angle = random() * Math.PI * 2;
    const radius = 9.5 + random() * 3.7;
    const shrub = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.25 + random() * 0.28, 1),
      shrubMaterial,
    );
    shrub.position.set(Math.cos(angle) * radius, 0.7, Math.sin(angle) * radius);
    shrub.scale.y = 0.75;
    shrub.castShadow = true;
    scene.add(shrub);
  }
}

function addInstances(scene, geometry, instanceMaterial, transforms) {
  const instances = new THREE.InstancedMesh(geometry, instanceMaterial, transforms.length);
  const transform = new THREE.Object3D();
  transforms.forEach(({ position, scale }, index) => {
    transform.position.set(...position);
    transform.scale.set(...scale);
    transform.updateMatrix();
    instances.setMatrixAt(index, transform.matrix);
  });
  instances.instanceMatrix.needsUpdate = true;
  instances.castShadow = true;
  instances.receiveShadow = true;
  scene.add(instances);
}

function addLanterns(scene) {
  const postMaterial = material('#403d48');
  const glowMaterial = new THREE.MeshBasicMaterial({ color: '#ffd997' });
  const positions = [
    [-1.4, -5.3], [1.4, -5.3], [-5.5, 0], [5.5, 0],
    [-1.4, 6.2], [1.4, 6.2], [-9.2, 0], [9.2, 0],
  ];

  positions.forEach(([x, z], index) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 1.35, 8), postMaterial);
    post.position.set(x, 1.18, z);
    post.castShadow = true;
    scene.add(post);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), glowMaterial);
    lamp.position.set(x, 1.95, z);
    scene.add(lamp);

    if (index < 6) {
      const light = new THREE.PointLight('#ffc982', 3.2, 5, 2);
      light.position.set(x, 2, z);
      scene.add(light);
    }
  });
}

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}
