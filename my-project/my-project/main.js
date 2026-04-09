import * as THREE from 'three';
import { createBuilding }   from './building.js';
import { createPlayground } from './playground.js';
import { createLighting }   from './lighting.js';
import { createControls }   from './controls.js';


const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);


const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);


const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled   = true;
renderer.shadowMap.type      = THREE.PCFSoftShadowMap;
renderer.toneMapping         = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.appendChild(renderer.domElement);


const textureLoader = new THREE.TextureLoader();

const buildingTextures = [
    textureLoader.load('textures/building1.jpg'),
    textureLoader.load('textures/building2.jpg'),
    textureLoader.load('textures/building3.jpg'),
];

const courtTexture  = textureLoader.load('textures/court.jpg');
const groundTexture = textureLoader.load('textures/ground.jpg');

groundTexture.wrapS = THREE.RepeatWrapping;
groundTexture.wrapT = THREE.RepeatWrapping;
groundTexture.repeat.set(12, 12);

courtTexture.wrapS = THREE.RepeatWrapping;
courtTexture.wrapT = THREE.RepeatWrapping;
courtTexture.repeat.set(1, 1);


const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    new THREE.MeshLambertMaterial({ map: groundTexture })
);
ground.rotation.x   = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);


const { buildingGroup, floorMeshes, shaderUniforms } = createBuilding(buildingTextures);
buildingGroup.position.set(-16, 0, 0);
scene.add(buildingGroup);


const playground = createPlayground(courtTexture);
playground.position.set(8, 0, 0);
scene.add(playground);


const { sunLight, sunGroup } = createLighting(scene);


const BUILDING_CENTER = new THREE.Vector3(-4, 8, 0);
const controls = createControls(camera, floorMeshes, buildingTextures, BUILDING_CENTER);

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
});


let sunAngle = 0;
const sunOrbitRadius = 30;
const sunHeight      = 22;

function animate() {
    requestAnimationFrame(animate);

    sunAngle += 0.02;

    const sx = BUILDING_CENTER.x + Math.cos(sunAngle) * sunOrbitRadius;
    const sz = BUILDING_CENTER.z + Math.sin(sunAngle) * sunOrbitRadius;

    sunLight.position.set(sx, sunHeight, sz);
    sunGroup.position.set(sx, sunHeight, sz);

    const pulse = 1.0 + 0.05 * Math.sin(sunAngle * 3);
    sunGroup.scale.set(pulse, pulse, pulse);

    shaderUniforms.uTime.value  += 0.01;
    shaderUniforms.uSunPos.value.copy(sunLight.position);

    controls.update();

    renderer.render(scene, camera);
}
animate();