import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { createWorld } from './world/createWorld.js';
import { getNpcGreeting, updateResidents } from './world/createResidents.js';
import { bindPlaceCard } from './ui/placeCard.js';
import './styles.css';

const mount = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#10172b');
scene.fog = new THREE.Fog('#10172b', 34, 68);

const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
camera.position.set(24, 18.5, 34);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
mount.appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
labelRenderer.domElement.className = 'world-labels';
mount.appendChild(labelRenderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 30;
controls.maxDistance = 52;
controls.minPolarAngle = Math.PI * 0.22;
controls.maxPolarAngle = Math.PI * 0.43;
controls.target.set(0, 3.5, 0);
controls.enablePan = false;

const { interactiveObjects, residents } = createWorld(scene);
const { showPlace, toggleMute, stopAudio } = bindPlaceCard();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const npcBubble = document.querySelector('#npc-bubble');
let bubbleTimeout;

renderer.domElement.addEventListener('pointerup', (event) => {
  const bounds = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const [hit] = raycaster.intersectObjects(interactiveObjects, true);
  if (hit) {
    if (hit.object.userData.npc) {
      showNpcGreeting(hit.object.userData.npc, event.clientX, event.clientY);
    } else {
      const place = hit.object;
      showPlace(place.userData.place ?? place.parent?.userData.place);
    }
  }
});

labelRenderer.domElement.addEventListener('click', (event) => {
  const label = event.target.closest('.building-label');
  if (!label) return;
  const place = interactiveObjects
    .map((object) => object.userData.place)
    .find((item) => item?.id === label.dataset.placeId);
  showPlace(place);
});

function showNpcGreeting(npc, x, y) {
  window.clearTimeout(bubbleTimeout);
  npcBubble.textContent = getNpcGreeting(npc.role);
  npcBubble.style.left = `${x}px`;
  npcBubble.style.top = `${Math.max(92, y)}px`;
  npcBubble.classList.add('is-visible');
  bubbleTimeout = window.setTimeout(() => npcBubble.classList.remove('is-visible'), 3800);
}

function resize() {
  const { width, height } = mount.getBoundingClientRect();
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  labelRenderer.setSize(width, height);
}

const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(mount);
resize();

const clock = new THREE.Clock();
function animate() {
  const elapsed = clock.getElapsedTime();
  controls.update();
  updateResidents(residents, clock.getDelta(), elapsed);
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

document.querySelector('#close-card').addEventListener('click', () => {
  stopAudio();
  document.querySelector('#place-card').classList.remove('is-visible');
});

document.querySelector('#sound-button').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const muted = toggleMute();
  const label = muted ? 'SON DÉSACTIVÉ' : 'SON ACTIVÉ';
  button.setAttribute('aria-label', label);
  button.querySelector('span:last-child').textContent = label;
});
