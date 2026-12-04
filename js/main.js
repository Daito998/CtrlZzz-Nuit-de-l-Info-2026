import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// 1. Scène, Caméra et Rendu
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a24);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// 2. Éclairage
scene.add(new THREE.AmbientLight(0xffffff, 1.4));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

// 3. Étapes du parcours (Modifie l'ordre de 'cam', les titres et les URLs ici)
const stops = [
    {
        cam: 'Stop_1',
        period: '2006 - 2010',
        title: 'Étape 1',
        url: './salles/salle-1/index.html'
    },
    {
        cam: 'Stop_2',
        period: '2010 - 2016',
        title: 'Étape 2',
        url: './salles/salle-2/index.html'
    },
    {
        cam: 'Stop_3',
        period: '2016 - 2021',
        title: 'Étape 3',
        url: './salles/salle-3/index.html'
    },
    {
        cam: 'Stop_4',
        period: '2021 - 2026',
        title: 'Étape 4',
        url: './salles/salle-4/index.html'
    },
    {
        cam: 'Stop_5',
        period: '2026 - 2033',
        title: 'Étape 5',
        url: './salles/salle-5/index.html'
    },
    {
        cam: 'Stop_6',
        period: '2033 - 2040',
        title: 'Étape 6',
        url: './salles/salle-6/index.html'
    },
    {
        cam: 'Stop_0',
        period: '2040 - 2046',
        title: 'Étape 7',
        url: './salles/salle-7/index.html'
    }
];

const cameraMap = {};
let currentIndex = 0;

// 4. Chargement du modèle GLB et indexation des caméras par leur nom
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://unpkg.com/three@0.160.0/examples/jsm/libs/draco/');

const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);
loader.load('./assets/gallery.glb', (gltf) => {
    scene.add(gltf.scene);

    gltf.scene.traverse((obj) => {
        if (obj.name.startsWith('Stop_')) {
            const pos = new THREE.Vector3();
            const quat = new THREE.Quaternion();
            obj.getWorldPosition(pos);
            obj.getWorldQuaternion(quat);
            cameraMap[obj.name] = { pos, quat };
        }
    });

    console.table(
        Object.entries(cameraMap).map(([name, data]) => ({
            name,
            x: data.pos.x.toFixed(2),
            y: data.pos.y.toFixed(2),
            z: data.pos.z.toFixed(2)
        }))
    );

    // Positionne immédiatement la caméra sur la 1ère étape
    const firstCam = cameraMap[stops[0].cam];
    if (firstCam) {
        camera.position.copy(firstCam.pos);
        camera.quaternion.copy(firstCam.quat);
    }
    updateHUD();
}, undefined, (err) => console.error('Erreur GLB :', err));

// 5. Navigation (Boutons + Molette + Flèches clavier)
function updateHUD() {
    console.log(`Étape ${currentIndex + 1} / ${stops.length}`);
    const s = stops[currentIndex];
    if (!s) return;
    document.getElementById('step-period').textContent = `${s.period} (${currentIndex + 1}/${stops.length})`;
    document.getElementById('step-title').textContent = s.title;
}

function goToStop(index) {
    currentIndex = Math.max(0, Math.min(stops.length - 1, index));
    updateHUD();
}

document.getElementById('prev-btn').onclick = () => goToStop(currentIndex - 1);
document.getElementById('next-btn').onclick = () => goToStop(currentIndex + 1);

let scrollLock = false;
window.addEventListener('wheel', (e) => {
    if (scrollLock || document.getElementById('modal').classList.contains('active')) return;
    scrollLock = true;
    goToStop(currentIndex + (e.deltaY > 0 ? 1 : -1));
    setTimeout(() => (scrollLock = false), 600);
});

window.addEventListener('keydown', (e) => {
    if (document.getElementById('modal').classList.contains('active')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goToStop(currentIndex + 1);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') goToStop(currentIndex - 1);
});

// 6. Ouverture / Fermeture des salles (Iframe)
const modal = document.getElementById('modal');
const frame = document.getElementById('room-frame');

document.getElementById('enter-btn').onclick = () => {
    const s = stops[currentIndex];
    if (!s) return;
    document.getElementById('modal-title').textContent = `${s.period} — ${s.title}`;
    frame.src = s.url;
    modal.classList.add('active');
};

document.getElementById('close-modal').onclick = () => {
    modal.classList.remove('active');
    frame.src = '';
};

// 7. Boucle d'animation fluide
function animate() {
    requestAnimationFrame(animate);
    const currentStep = stops[currentIndex];
    const targetCam = currentStep ? cameraMap[currentStep.cam] : null;
    if (targetCam) {
        camera.position.lerp(targetCam.pos, 0.06);
        camera.quaternion.slerp(targetCam.quat, 0.06);
    }
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});