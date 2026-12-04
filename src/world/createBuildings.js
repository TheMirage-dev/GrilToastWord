import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const material = (color, roughness = 0.82) => new THREE.MeshStandardMaterial({ color, roughness });

const places = [
  { id: 'statue', title: 'La Statue', category: 'UN POÈME POUR MA MICHE DE PAIN', copy: 'Tu es mon Ciel et mon étoile,\ntu es ma lune et mon soleil.\nTu es ma perle sans pareil,\ntous les jours tu m’émerveilles.\nLaisse-moi scanner ton corps\npour te modéliser en 3D.', position: [-3.8, 0.5, 1.8], color: '#d8a777' },
  { id: 'theatre', title: 'Le Théâtre', category: 'TES SONS PREFEREES', copy: 'Tes morceaux t’attendent ici mon Kumquat adoree.', position: [4, 0.5, 1.7], color: '#c87f83' },
  { id: 'museum', title: 'Le Musée', category: 'NOTRE PETITE BIBLIOTHÈQUE', copy: 'Des chapitres de souvenirs et d’anecdotes trouveront ici leur place, des photos aussi si tu veux bien me bombarder.', position: [0, 0.5, -4], color: '#82928b' },
  { id: 'sanctuary', title: 'Le Sanctuaire', category: 'UN ENDROIT PAISIBLE', copy: 'Ton portrait et quelques mots symboliques feront de ce lieu un refuge tout doux comme ton visage.', position: [0, 0.5, 4.9], color: '#b18eae' },
];

export function createBuildings(scene, interactiveObjects) {
  places.forEach((place, index) => {
    const building = new THREE.Group();
    building.position.set(...place.position);
    building.userData.place = place;

    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.13, 0.24, 8),
      material('#e9d8bd'),
    );
    plinth.position.y = 0.13;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    building.add(plinth);

    if (place.id === 'statue') createStatue(building, place.color);
    if (place.id === 'theatre') createTheatre(building, place.color);
    if (place.id === 'museum') createMuseum(building, place.color);
    if (place.id === 'sanctuary') createSanctuary(building, place.color);

    const labelElement = document.createElement('button');
    labelElement.className = 'building-label';
    labelElement.type = 'button';
    labelElement.dataset.placeId = place.id;
    labelElement.innerHTML = `<span>0${index + 1}</span> ${place.title}`;
    const label = new CSS2DObject(labelElement);
    label.position.set(0, place.id === 'statue' ? 7.1 : 7.35, 0);
    building.add(label);

    building.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
        object.userData.place = place;
        interactiveObjects.push(object);
      }
    });

    scene.add(building);
  });

  createCottages(scene);
}

function createCottages(scene) {
  const cottages = [
    [-9, -5.7, '#887a9e'], [9, -5.6, '#997a78'],
    [-9.3, 6.3, '#798d8a'], [9.2, 6.4, '#a08a68'],
  ];
  cottages.forEach(([x, z, color]) => {
    const home = new THREE.Group();
    home.position.set(x, 0.5, z);

    const walls = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.35, 1.5), material('#d1bd9f'));
    walls.position.y = 0.83;
    home.add(walls);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.05, 4), material(color));
    roof.position.y = 2.02;
    roof.rotation.y = Math.PI / 4;
    home.add(roof);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.72, 0.09), material('#493f4a'));
    door.position.set(0, 0.48, 0.78);
    home.add(door);

    for (const windowX of [-0.56, 0.56]) {
      const window = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.34, 0.08),
        new THREE.MeshBasicMaterial({ color: '#ffd58b' }),
      );
      window.position.set(windowX, 1.05, 0.78);
      home.add(window);
    }

    const step = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 0.4), material('#b59b7e'));
    step.position.set(0, 0.43, 1.02);
    home.add(step);

    home.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    scene.add(home);
  });
}

function createStatue(group, color) {
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.95, 0.65), material('#ead1ad'));
  pedestal.position.y = 0.72;
  group.add(pedestal);
  const bust = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.92, 7), material(color));
  body.position.y = 1.48;
  bust.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 16), material('#f3d7c3'));
  head.position.y = 2.05;
  bust.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.31, 16, 12), material('#785d59'));
  hair.scale.set(1, 0.58, 1);
  hair.position.set(0, 2.19, -0.04);
  bust.add(hair);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 8, 36), material('#f3cf83'));
  halo.position.y = 2.6;
  halo.rotation.x = Math.PI / 2;
  bust.add(halo);
  group.add(bust);

  const scaffold = new THREE.Group();
  const wood = material('#86634b');
  for (const x of [-0.7, 0.7]) {
    for (const z of [-0.56, 0.56]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.35, 6), wood);
      post.position.set(x, 1.42, z);
      scaffold.add(post);
    }
  }
  for (const y of [0.78, 1.72, 2.42]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.07, 0.07), wood);
    rail.position.set(0, y, 0.56);
    scaffold.add(rail);
  }
  group.add(scaffold);
}

function createTheatre(group, color) {
  const stage = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 0.82), material('#f2dfc9'));
  stage.position.set(0, 0.6, -0.05);
  group.add(stage);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.72, 6), material(color));
  roof.position.set(0, 1.34, -0.05);
  roof.rotation.y = Math.PI / 6;
  group.add(roof);

  for (const x of [-0.56, 0.56]) {
    const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.16), material(color));
    curtain.position.set(x, 0.72, 0.43);
    group.add(curtain);
  }
  const musicNote = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 20), material('#f4d795'));
  musicNote.position.set(0, 1.02, 0.55);
  musicNote.rotation.x = Math.PI / 2;
  group.add(musicNote);
  const noteStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8), material('#f4d795'));
  noteStem.position.set(0.18, 1.28, 0.55);
  group.add(noteStem);
}

function createMuseum(group, color) {
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.46, 1.28, 1.28), material('#f1e5d4'));
  body.position.y = 0.88;
  group.add(body);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.65, 4), material(color));
  roof.position.y = 1.82;
  roof.rotation.y = Math.PI / 4;
  group.add(roof);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.63, 0.09), material('#846e66'));
  door.position.set(0, 0.56, 0.68);
  group.add(door);
  for (const x of [-0.42, 0.42]) {
    const window = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.34, 0.08), material('#b4c6bf'));
    window.position.set(x, 1.02, 0.68);
    group.add(window);
  }
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.34), material('#e9bd7a'));
  book.position.set(0, 1.52, 0.2);
  group.add(book);
}

function createSanctuary(group, color) {
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1, 0.35, 10), material('#f1e5d4'));
  floor.position.y = 0.34;
  group.add(floor);
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.12, 1.65, 10), material(color));
    column.position.set(Math.cos(angle) * 0.69, 1.24, Math.sin(angle) * 0.69);
    group.add(column);
  }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), material('#d9b8cb'));
  dome.position.y = 1.85;
  group.add(dome);
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.25), material('#f7e6bd'));
  crystal.position.y = 2.53;
  group.add(crystal);
}
