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

// 3. CONFIGURATION DES ÉTAPES, CAMÉRAS, OBJETS CLIQUABLES ET LIENS
// Vérifie bien que 'cam' et 'mesh' correspondent aux noms exacts dans Blender
const stops = [
    {
        cam: 'Stop_0'
    },
    {
        cam: 'Stop_1',
        mesh: 'Tableau_0',
        title: 'AI Room',
        url: './salles/ai-room/index.html'
    },
    {
        cam: 'Stop_2',
        mesh: 'Porte_0',
        invisible: true,
        title: 'noogene',
        url: './salles/noogene-room/index.html'
    },
    {
        cam: 'Stop_3',
        mesh: 'Tableau_4',
        title: 'Blob Room',
        url: './salles/blob-room/index.html'
    },
    {
        cam: 'Stop_4',
        mesh: 'Tableau_6',
        title: 'Toaster Room',
        url: './salles/toaster-room/index.html'
    },
    {
        cam: 'Stop_5',
        mesh: 'Tableau_7',
        title: 'Flying Car Room',
        url: './salles/voiture-room/index.html'
    },
    {
        cam: 'Stop_6',
        mesh: 'Porte_1',
        invisible: true,
        title: 'All In Room',
        url: './defis/all_in/index.html'
    },
    {
        cam: 'Stop_7',
        mesh: 'Tableau_9',
        title: 'Ovni Room',
        url: './salles/ovni-room/index.html'
    },
];

const cameraMap = {};
const clickableMeshes = [];
let currentIndex = 0;

// 4. Chargement du modèle GLB et indexation
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://unpkg.com/three@0.160.0/examples/jsm/libs/draco/');

const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);
loader.load('./assets/gallery.glb', (gltf) => {
    scene.add(gltf.scene);

    // Indexation des caméras Stop_X
    gltf.scene.traverse((obj) => {
        if (obj.name.startsWith('Stop_')) {
            const pos = new THREE.Vector3();
            const quat = new THREE.Quaternion();
            obj.getWorldPosition(pos);
            obj.getWorldQuaternion(quat);
            cameraMap[obj.name] = { pos, quat };
        }
    });

    // Indexation des tableaux et portes cliquables définis dans stops
    stops.forEach((step, idx) => {
        if (!step.mesh) return;
        const targetObj = gltf.scene.getObjectByName(step.mesh);
        if (targetObj) {
            targetObj.traverse((child) => {
                if (child.isMesh) {
                    if (step.invisible) {
                        child.material = new THREE.MeshBasicMaterial({
                            transparent: true,
                            opacity: 0,
                            depthWrite: false // Évite tout bug d'affichage sur les objets derrière
                        });
                    } else {
                        child.material = child.material.clone();
                    }
                    child.userData.stepData = step;
                    child.userData.stepIndex = idx;
                    clickableMeshes.push(child);
                }
            });
        } else {
            console.warn(`Objet 3D introuvable dans le GLB : ${step.mesh}`);
        }
    });

    // Position initiale sur Stop_0
    const firstCam = cameraMap[stops[0]?.cam];
    if (firstCam) {
        camera.position.copy(firstCam.pos);
        camera.quaternion.copy(firstCam.quat);
    }
    updateHUD();
}, undefined, (err) => console.error('Erreur GLB :', err));

// 5. Navigation HUD + Clavier + Molette
function updateHUD() {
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

// 6. Ouverture des liens (Modale Iframe ou Redirection directe)
const modal = document.getElementById('modal');
const frame = document.getElementById('room-frame');

function openStepPage(step) {
    if (!step || !step.url) return;

    // MODE A : Ouverture dans l'iframe intégrée (garde le musée chargé derrière)
    document.getElementById('modal-title').textContent = `${step.period} — ${step.title}`;
    frame.src = step.url;
    modal.classList.add('active');

    // MODE B : Si tu préfères ouvrir une vraie nouvelle page HTML à la place de l'iframe,
    // commente les 3 lignes ci-dessus et décommente celle-ci :
    // window.location.href = step.url;
}

document.getElementById('close-modal').onclick = () => {
    modal.classList.remove('active');
    frame.src = '';
};

// 7. Survol lumineux et clic direct sur les tableaux / portes (Raycasting)
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hoveredMesh = null;

window.addEventListener('mousemove', (e) => {
    if (modal.classList.contains('active')) return;

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);

    if (hoveredMesh && hoveredMesh.material.emissive) {
        hoveredMesh.material.emissive.setHex(0x000000);
    }

    if (hits.length > 0) {
        document.body.style.cursor = 'pointer';
        hoveredMesh = hits[0].object;
        if (hoveredMesh.material.emissive) {
            hoveredMesh.material.emissive.setHex(0x223355);
        }
    } else {
        document.body.style.cursor = 'default';
        hoveredMesh = null;
    }
});

window.addEventListener('click', (e) => {
    if (e.target.closest('#hud') || modal.classList.contains('active')) return;

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);

    if (hits.length > 0) {
        const hitData = hits[0].object.userData;
        goToStop(hitData.stepIndex); // Synchronise le HUD du bas avec l'objet cliqué
        openStepPage(hitData.stepData);
    }
});

// 8. Boucle d'animation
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
// 9. API pour le guide IA (js/musee-ia.js) : il pilote la caméra comme un visiteur
function fermerSalle() {
    modal.classList.remove('active');
    frame.src = '';
}
const cheminDe = (url) => new URL(url, location.href).pathname.replace(/\/index\.html$/, '/');
window.musee3D = {
    /** Déplace la caméra jusqu'au tableau de cette salle. Renvoie l'étape, ou null si aucun tableau ne correspond. */
    allerVers(url) {
        const i = stops.findIndex((s) => s.url && cheminDe(s.url) === cheminDe(url));
        if (i < 0) return null;
        fermerSalle();
        goToStop(i);
        return stops[i];
    },
    ouvrir(step) { goToStop(stops.indexOf(step)); openStepPage(step); },
    /** Salle sans tableau dans la galerie : on l'ouvre directement dans la fenêtre intégrée. */
    ouvrirSalle(url, titre) {
        document.getElementById('modal-title').textContent = titre;
        frame.src = url;
        modal.classList.add('active');
    },
    fermer: fermerSalle,
};
