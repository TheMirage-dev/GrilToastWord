import * as THREE from 'three';

export function createNightSky(scene) {
  const starPositions = [];
  let seed = 193;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 900; i += 1) {
    starPositions.push(-38 + random() * 65, 10 + random() * 18, -12 - random() * 72);
  }

  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: '#fff0d0',
      size: 0.1,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.9,
      fog: false,
    }),
  );
  scene.add(stars);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 32, 24),
    new THREE.MeshBasicMaterial({ color: '#f3dfb2', fog: false }),
  );
  moon.position.set(-4, 12, -25);
  scene.add(moon);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(2.7, 24, 16),
    new THREE.MeshBasicMaterial({ color: '#c4b8dd', transparent: true, opacity: 0.12, fog: false }),
  );
  halo.position.copy(moon.position);
  scene.add(halo);
}
