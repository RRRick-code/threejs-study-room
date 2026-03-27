import * as THREE from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from './utils/OrbitControls.js';
import './style.scss'
import gsap from 'gsap';

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

const canvas = document.querySelector('#experience-canvas')
const sizes = { width: window.innerWidth, height: window.innerHeight };

const yAxisFans = [];
const xAxisFans = [];

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const raycasterObjects = [];
let currentIntersects = [];
let hoveredObject = null;
let chairTop;
let plank1;
let plank2;
let workBtn;
let aboutBtn;
let contactBtn;
let trophy;

const modals = {
    work: document.querySelector('.modal.work'),
    about: document.querySelector('.modal.about'),
    contact: document.querySelector('.modal.contact'),
}

function showModal(modal) {
    modal.style.display = 'block';
    gsap.set(modal, { opacity: 0 });
    gsap.to(modal, { opacity: 1, duration: 0.5 });
}

function hideModal(modal) {
    gsap.to(modal, { opacity: 0, duration: 0.5, onComplete: () => { modal.style.display = 'none'; }});
}

function handleRaycasterClick() {
    if (currentIntersects.length > 0) {
        const object = currentIntersects[0].object;
        if (object.name.includes("Click_Work")) {
            showModal(modals.work);
        } else if (object.name.includes("Click_About")) {
            showModal(modals.about);
        } else if (object.name.includes("Click_Contact")) {
            showModal(modals.contact);
        }
    }
}

function playHoverAnimation(object, isHovering) {
    gsap.killTweensOf(object.scale);
    if (isHovering) {
        gsap.to(object.scale, { 
            x: 1.2 * object.userData.initialScale.x, 
            y: 1.2 * object.userData.initialScale.y, 
            z: 1.2 * object.userData.initialScale.z, 
            duration: 0.5, 
            ease: "bounce.out(1.5)",
        });
    } else {
        gsap.to(object.scale, { 
            x: object.userData.initialScale.x, 
            y: object.userData.initialScale.y, 
            z: object.userData.initialScale.z, 
            duration: 0.3, 
            ease: "bounce.out(1.5)",
        });
    }
}

function playIntroAnimation() {
    const t1 = gsap.timeline({ defaults: { duration: 0.5, ease: "back.out(1.8)" } });
    t1.to(plank1.scale, { x: 1, z: 1 }, "+=0.1")
    .to(plank2.scale, { x: 1, y: 1, z: 1 }, "-=0.2")
    .to(workBtn.scale, { x: 1, y: 1, z: 1 }, "-=0.2")
    .to(aboutBtn.scale, { x: 1, y: 1, z: 1 }, "-=0.2")
    .to(contactBtn.scale, { x: 1, y: 1, z: 1 }, "-=0.2")
    .to(trophy.scale, { x: 1.3, y: 1.3, z: 1.3, duration: 0.3 }, "-=0.2")
    .to(trophy.scale, { x: 1, y: 1, z: 1, duration: 0.3, ease: "bounce.out(1.5)" }, "+=0.1");
}


/* 
================================
Loading Manager
================================
*/
const manager = new THREE.LoadingManager();
const loadingScreen = document.querySelector('.loading-screen');
const loadingScreenButton = document.querySelector('.loading-screen-button');

// Progress (counts loaded items; total may increase during parsing)
manager.onProgress = function (url, itemsLoaded, itemsTotal) {
    const progress = itemsTotal > 0 ? itemsLoaded / itemsTotal : 0;
    loadingScreenButton.textContent = `Loading ${Math.round(progress * 100)}%`;
};

// Initial state
loadingScreenButton.textContent = 'Loading 0%';
loadingScreenButton.style.cursor = 'default';

manager.onLoad = function () {
    loadingScreenButton.style.border = "8px solid #2a0f4e";
    loadingScreenButton.style.background = "#401d49";
    loadingScreenButton.style.color = "#e6dede";
    loadingScreenButton.style.boxShadow = "rgba(0, 0, 0, 0.24) 0px 3px 8px";
    loadingScreenButton.textContent = "Enter!";
    loadingScreenButton.style.cursor = "pointer";
    loadingScreenButton.style.transition = "transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)";
    
    let isDisabled = false;
    let touchHappened = false;

    function handleEnter(){
        if (isDisabled) return;
        loadingScreenButton.style.display = "none";
        loadingScreen.style.background = "#ead7ef";
        isDisabled = true;
        playIntroAnimation();
        loadingScreen.remove();
    }
    loadingScreenButton.addEventListener("mouseenter", () => {
        loadingScreenButton.style.transform = "scale(1.3)";
    });
    loadingScreenButton.addEventListener("mouseleave", () => {
        loadingScreenButton.style.transform = "none";
    });
    loadingScreenButton.addEventListener("touchend", (e) => {
        touchHappened = true;
        e.preventDefault();
        handleEnter();
    });
    loadingScreenButton.addEventListener("click", (e) => {
        if (touchHappened) return;
        handleEnter(true);
    });
}


/* 
================================
Scene
================================
*/
const scene = new THREE.Scene();


/* 
================================
Camera
================================
*/
const camera = new THREE.PerspectiveCamera(36, sizes.width / sizes.height, 0.1, 1000);
camera.position.set(4.6, 2.1, 4.8); // x, y, z
scene.add(camera);


/* 
================================
Loaders
================================
*/
// Texture Loader
const textureLoader = new THREE.TextureLoader(manager);

// DRACO Loader
const dracoloader = new DRACOLoader(manager);
dracoloader.setDecoderPath(asset('draco/'));

// GLTF Loader
const loader = new GLTFLoader(manager);
loader.setDRACOLoader( dracoloader );

// Cube Texture Loader
const environmentMap = new THREE.CubeTextureLoader(manager)
    .setPath(asset('textures/skybox/'))
    .load(['px.webp', 'nx.webp', 'py.webp', 'ny.webp', 'pz.webp', 'nz.webp']);

// Texture mapping (model part name <-> texture path)
const textureMapping = {
    First: {
        day: asset('textures/room/FirstSet.webp'),
        night: null
    },
    Second: {
        day: asset('textures/room/SecondSet.webp'),
        night: null
    },
    Third: {
        day: asset('textures/room/ThirdSet.webp'),
        night: null
    },
    BG: {
        day: asset('textures/room/FourthSet.webp'),
        night: null
    }
}

// Preload textures
const loadedTextures = {day: {}, night: {}};
Object.entries(textureMapping).forEach(([key, value]) => {
    const dayTexture = textureLoader.load(value.day);
    dayTexture.flipY = false;
    dayTexture.colorSpace = THREE.SRGBColorSpace;
    loadedTextures.day[key] = dayTexture; // add a key-value pair to the day object, where the key is the part name and the value is the loaded texture
    // const nightTexture = textureLoader.load(value.night);
    // nightTexture.flipY = false;
    // nightTexture.colorSpace = THREE.SRGBColorSpace;
    // loadedTextures.night[key] = nightTexture;
});

// Set materials
const glassMaterial = new THREE.MeshPhysicalMaterial({
    transmission: 1,
    opacity: 1,
    metalness: 0,
    roughness: 0,
    ior: 1.5,
    thickness: 0.01,
    specularIntensity: 1,
    envMap: environmentMap,
    envMapIntensity: 1,
});

const videoElement = document.createElement('video');
videoElement.src = asset('textures/video/Screen.mp4');
videoElement.loop = true;
videoElement.muted = true;
videoElement.play();
const videoTexture = new THREE.VideoTexture(videoElement);
videoTexture.flipY = false;
videoTexture.colorSpace = THREE.SRGBColorSpace;

const photoTexture1 = textureLoader.load(asset('textures/photo/1.webp'));
photoTexture1.flipY = false;
photoTexture1.colorSpace = THREE.SRGBColorSpace;
const photoMaterial1 = new THREE.MeshBasicMaterial({ map: photoTexture1 });

const photoTexture2 = textureLoader.load(asset('textures/photo/2.webp'));
photoTexture2.flipY = false;
photoTexture2.colorSpace = THREE.SRGBColorSpace;
const photoMaterial2 = new THREE.MeshBasicMaterial({ map: photoTexture2 });

// Load model
loader.load(asset('models/Room.glb'), (glb) => {
    glb.scene.traverse((child) => {
        if (child.isMesh) {
            if (child.name.includes("Click") || child.name.includes("Hover")) {
                raycasterObjects.push(child);
                child.userData.initialPosition = new THREE.Vector3().copy(child.position);
                child.userData.initialScale = new THREE.Vector3().copy(child.scale);
                child.userData.initialRotation = new THREE.Euler().copy(child.rotation);
            }
            if (child.name.includes("Fan")) {
                if (child.name.includes("Fan04") || child.name.includes("Fan05")) {
                    xAxisFans.push(child);
                } else {
                    yAxisFans.push(child);
                }
            }
            if (child.name.includes("Chair") && !child.name.includes("Feet")) {
                chairTop = child;
                child.userData.initialRotation = new THREE.Euler().copy(child.rotation);
            }
            if (child.name.includes("Holder01")) {
                plank1 = child;
                child.scale.set(1, 1, 0);
            } else if (child.name.includes("Holder02")) {
                plank2 = child;
                child.scale.set(1, 0, 0);
            } else if (child.name.includes("GoldenPrize")) {
                trophy = child;
                child.scale.set(1, 1, 1);
            } else if (child.name.includes("Click_Work")) {
                workBtn = child;
                child.scale.set(0, 0, 0);
            } else if (child.name.includes("Click_About")) {
                aboutBtn = child;
                child.scale.set(0, 0, 0);
            } else if (child.name.includes("Click_Contact")) {
                contactBtn = child;
                child.scale.set(0, 0, 0);
            }
            if (child.name.includes("Glass")) {
                child.material = glassMaterial;
            } else if (child.name.includes("Screen")) {
                child.material = new THREE.MeshBasicMaterial({ map: videoTexture });
            } else if (child.name.includes("Photo01")) {
                child.material = photoMaterial1;
            } else if (child.name.includes("Photo02") || child.name.includes("Photo03")) {
                child.material = photoMaterial2;
            } else {
                Object.keys(textureMapping).forEach((key) => {
                    if (child.name.includes(key)) {
                        const material = new THREE.MeshBasicMaterial({ map: loadedTextures.day[key] });
                        child.material = material;
                    }
                });
            }
        }
    });
    scene.add(glb.scene);
});


/* 
================================
Renderer
================================
*/
const renderer = new THREE.WebGLRenderer({canvas:canvas, antialias:true});
renderer.setSize(sizes.width, sizes.height); 
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;


/* 
================================
Controls
================================
*/
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.target.set(-0.3, 0.8, -0.2); // x, y, z
controls.minPolarAngle = 0;
controls.maxPolarAngle = Math.PI / 2;
controls.minAzimuthAngle = 0;
controls.maxAzimuthAngle = Math.PI / 2;
controls.minDistance = 2;
controls.maxDistance = 10;


/* 
================================
Event Listeners
================================
*/
// Resize
window.addEventListener('resize', () => {
    // Update sizes
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    // Update camera
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    // Update renderer
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Mouse move
window.addEventListener('mousemove', (event) => {
    pointer.x = ( event.clientX / window.innerWidth ) * 2 - 1;
    pointer.y = - ( event.clientY / window.innerHeight ) * 2 + 1;
});

// Click
window.addEventListener('click', handleRaycasterClick);
document.querySelectorAll(".modal-exit-button").forEach((button) => {
    let touchHappened = false;
    button.addEventListener('touchend', (event) => {
        touchHappened = true;
        event.preventDefault();
        const modal = event.target.closest('.modal');
        hideModal(modal);
    }, { passive: false });
    button.addEventListener('click', (event) => {
        if (touchHappened) {
            touchHappened = false;
            return;
        }
        event.preventDefault();
        const modal = event.target.closest('.modal');
        hideModal(modal);
    }, { passive: false });
});

// iOS specific: prevent zoom on double tap
window.addEventListener('touchstart', (event) => {
    event.preventDefault();
    pointer.x = ( event.touches[0].clientX / window.innerWidth ) * 2 - 1;
    pointer.y = - ( event.touches[0].clientY / window.innerHeight ) * 2 + 1;
}, { passive: false });
window.addEventListener('touchend', (event) => {
    event.preventDefault();
    handleRaycasterClick();
}, { passive: false });

/* 
================================
Helpers
================================
*/
// XYZ
// const axes = new THREE.AxesHelper(100);
// scene.add(axes);


/* 
================================
Render Loop
================================
*/
const clock = new THREE.Clock();

function render (timestamp) {
    const elapsedTime = clock.getElapsedTime();

    // Update Controls
    controls.update();

    // console.log(camera.position);
    // console.log("==============");
    // console.log(controls.target);

    // Raycaster
    raycaster.setFromCamera( pointer, camera );
    currentIntersects = raycaster.intersectObjects( raycasterObjects );
    for ( let i = 0; i < currentIntersects.length; i++ ) {}
    if (currentIntersects.length > 0) {
        const object = currentIntersects[0].object;
        if (hoveredObject !== object) {
            if (hoveredObject) {
                playHoverAnimation(hoveredObject, false);
            }
            hoveredObject = object;
            playHoverAnimation(hoveredObject, true);
        }
        if (object.name.includes("Click")) {
            document.body.style.cursor = 'pointer';
        }
    } else {
        if (hoveredObject) {
            playHoverAnimation(hoveredObject, false);
            hoveredObject = null;
        }
        document.body.style.cursor = 'default';
    }

    // Fans animation
    yAxisFans.forEach((fan) => { fan.rotation.y += 0.1; });
    xAxisFans.forEach((fan) => { fan.rotation.x += 0.1; });

    // Chair animation
    if (chairTop) {
        const time = timestamp * 0.001;
        const baseAmplitude = Math.PI / 8;
        const rotationOffset = baseAmplitude * Math.sin(time*0.5) * (1 - Math.cos(time*0.5)) * 0.3; 
        chairTop.rotation.y = chairTop.userData.initialRotation.y + rotationOffset;
    }

    // Render
    renderer.render(scene, camera);
    window.requestAnimationFrame(render);
}

render();
