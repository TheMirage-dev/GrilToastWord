import * as THREE from 'three';

const greetings = [
  'Je vous salue, ma reine !',
  'Quel honneur que vous m’ayez remarqué, ma reine.',
  'Avez-vous une bonne journée, Votre Altesse ?',
  'Que vous êtes belle, Votre Majesté.',
  'Mirage vous touve sexy mais genre woaw.',
  'Je vous admire, ma reine.',
  'Vous êtes la plus belle de toutes les reines.',
];

const residentsData = [
  { role: 'builder', x: -5.2, z: 1.5, coat: '#e5a181', hair: '#634f51', scale: 1, facing: 0.8 },
  { role: 'builder', x: -4.8, z: 3.2, coat: '#7c9b8e', hair: '#594e4d', scale: 0.92, facing: 1.2 },
  { role: 'kneeler', x: -1.35, z: 6.15, coat: '#dbc18a', hair: '#766050', scale: 0.9, facing: 0.7 },
  { role: 'kneeler', x: 1.35, z: 6.2, coat: '#ad8bac', hair: '#514a51', scale: 0.92, facing: -0.5 },
  { role: 'walker', x: -7.5, z: -2.6, coat: '#d58e8c', hair: '#644c50', scale: 0.88, route: [[-7.5, -2.6], [-5.7, -5.1], [-8.7, -7.1], [-10.2, -3.2]] },
  { role: 'walker', x: 7.3, z: -2.4, coat: '#8fa8c1', hair: '#50484c', scale: 0.94, route: [[7.3, -2.4], [9.5, -4.6], [7.6, -7.7], [5.4, -4.8]] },
  { role: 'walker', x: -7.8, z: 6.7, coat: '#d1a878', hair: '#715b4f', scale: 0.86, route: [[-7.8, 6.7], [-10.3, 5.2], [-8.6, 8.6], [-5.9, 7.1]] },
  { role: 'walker', x: 7.5, z: 6.5, coat: '#9e87ac', hair: '#544b55', scale: 0.9, route: [[7.5, 6.5], [10.1, 4.9], [9, 8.2], [6.1, 7.7]] },
  { role: 'walker', x: -1.6, z: -7.8, coat: '#91a678', hair: '#584a48', scale: 1, route: [[-1.6, -7.8], [-4.3, -9.1], [-6.4, -7.5], [-3.1, -6.5]] },
  { role: 'walker', x: 2, z: -7.4, coat: '#cd8e9f', hair: '#665052', scale: 0.87, route: [[2, -7.4], [4.5, -9.2], [6.5, -7.3], [3.7, -6.4]] },
  { role: 'walker', x: -7.8, z: 0, coat: '#b88e68', hair: '#51484a', scale: 0.9, route: [[-7.8, 0], [-9.8, -1.9], [-10.7, 1], [-8.8, 2.5]] },
  { role: 'walker', x: 7.9, z: 0.2, coat: '#839ba0', hair: '#5d4d4a', scale: 0.95, route: [[7.9, 0.2], [10, -1.7], [10.7, 1.5], [8.6, 2.8]] },
];

export function createResidents(scene, interactiveObjects) {
  return residentsData.map((resident, index) => {
    const figure = new THREE.Group();
    figure.position.set(resident.x, 0.53, resident.z);
    figure.rotation.y = resident.facing ?? 0;
    figure.scale.setScalar(resident.scale);
    figure.userData = {
      role: resident.role,
      route: resident.route,
      waypoint: 1,
      baseY: figure.position.y,
      phase: index * 0.8,
      speed: 0.55 + (index % 4) * 0.08,
    };

    const skin = new THREE.MeshStandardMaterial({ color: '#f0cbb0', roughness: 0.88 });
    const coat = new THREE.MeshStandardMaterial({ color: resident.coat, roughness: 0.9 });
    const hair = new THREE.MeshStandardMaterial({ color: resident.hair, roughness: 0.95 });
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.2, 0.48, 4, 8),
      coat,
    );
    body.position.y = resident.role === 'kneeler' ? 0.36 : 0.52;
    if (resident.role === 'kneeler') body.scale.set(0.9, 0.72, 0.9);
    figure.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), skin);
    head.position.y = resident.role === 'kneeler' ? 0.79 : 1.05;
    if (resident.role === 'kneeler') head.rotation.x = -0.28;
    figure.add(head);

    const hairstyle = new THREE.Mesh(new THREE.SphereGeometry(0.195, 14, 10), hair);
    hairstyle.scale.set(1, 0.62, 1);
    hairstyle.position.set(0, head.position.y + 0.1, -0.015);
    figure.add(hairstyle);

    if (resident.role === 'builder') addBuilderTool(figure);
    if (resident.role === 'kneeler') addKneelingLegs(figure, coat);

    const hitArea = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 10, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    hitArea.position.y = resident.role === 'kneeler' ? 0.52 : 0.78;
    figure.add(hitArea);

    figure.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = object !== hitArea;
        object.receiveShadow = object !== hitArea;
        object.userData.npc = figure.userData;
        interactiveObjects.push(object);
      }
    });

    scene.add(figure);
    return figure;
  });
}

export function updateResidents(residents, delta, elapsed) {
  residents.forEach((resident) => {
    const { role, route, speed, phase, baseY } = resident.userData;

    if (role === 'walker' && route?.length) {
      const [targetX, targetZ] = route[resident.userData.waypoint];
      const dx = targetX - resident.position.x;
      const dz = targetZ - resident.position.z;
      const distance = Math.hypot(dx, dz);

      if (distance < 0.14) {
        resident.userData.waypoint = (resident.userData.waypoint + 1) % route.length;
      } else {
        resident.position.x += (dx / distance) * speed * delta;
        resident.position.z += (dz / distance) * speed * delta;
        resident.rotation.y = Math.atan2(-dx, -dz);
      }
      resident.position.y = baseY + Math.abs(Math.sin(elapsed * 5 + phase)) * 0.035;
    } else if (role === 'builder') {
      resident.position.y = baseY + Math.sin(elapsed * 3 + phase) * 0.025;
      const tool = resident.getObjectByName('builder-tool');
      if (tool) tool.rotation.x = Math.sin(elapsed * 4 + phase) * 0.22;
    }
  });
}

export function getNpcGreeting(role) {
  if (role === 'builder') return 'Je travaille à la statue en votre honneur, Votre Majesté !';
  if (role === 'kneeler') return 'Que la paix de ce sanctuaire vous accompagne, ma reine.';
  return greetings[Math.floor(Math.random() * greetings.length)];
}

function addBuilderTool(figure) {
  const tool = new THREE.Group();
  tool.name = 'builder-tool';
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 0.58, 7),
    new THREE.MeshStandardMaterial({ color: '#896447' }),
  );
  handle.position.y = 0.68;
  tool.add(handle);

  const hammer = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.12, 0.13),
    new THREE.MeshStandardMaterial({ color: '#b5a69c', metalness: 0.4, roughness: 0.5 }),
  );
  hammer.position.y = 0.98;
  tool.add(hammer);
  tool.position.set(0.32, 0.18, 0.18);
  figure.add(tool);
}

function addKneelingLegs(figure, coat) {
  const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.28, 3, 7), coat);
  leg.rotation.z = Math.PI / 2;
  leg.position.set(0, 0.12, 0.12);
  figure.add(leg);

  const secondLeg = leg.clone();
  secondLeg.position.z = -0.13;
  figure.add(secondLeg);
}
