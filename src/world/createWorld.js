import * as THREE from 'three';
import { createTerrain } from './createTerrain.js';
import { createBuildings } from './createBuildings.js';
import { createResidents } from './createResidents.js';
import { createNightSky } from './createSky.js';

export function createWorld(scene) {
  const hemisphere = new THREE.HemisphereLight('#9aa8d8', '#273342', 1.05);
  scene.add(hemisphere);

  const sunlight = new THREE.DirectionalLight('#d3d9ff', 1.55);
  sunlight.position.set(-10, 18, -8);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(2048, 2048);
  sunlight.shadow.camera.left = -12;
  sunlight.shadow.camera.right = 12;
  sunlight.shadow.camera.top = 12;
  sunlight.shadow.camera.bottom = -12;
  sunlight.shadow.bias = -0.0004;
  scene.add(sunlight);

  const fillLight = new THREE.DirectionalLight('#d49bd2', 0.55);
  fillLight.position.set(10, 8, 12);
  scene.add(fillLight);

  const interactiveObjects = [];
  createNightSky(scene);
  createTerrain(scene);
  createBuildings(scene, interactiveObjects);
  const residents = createResidents(scene, interactiveObjects);

  return { interactiveObjects, residents };
}
