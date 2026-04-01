
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import PickObject from "./makeobj.js";
import { AnaglyphEffect, OrbitControls, RapierPhysics } from "three/examples/jsm/Addons.js";
import { DragControls } from "three/examples/jsm/Addons.js";

import { GLTFLoader } from "three/examples/jsm/Addons.js";
import { DRACOLoader } from "three/examples/jsm/Addons.js";

import { HDRLoader } from "three/examples/jsm/Addons.js";
import { roughness } from "three/src/nodes/TSL.js";

let objectsPath = ["./bread.glb", "./cheese.glb", "./meat.glb"];

let physics;

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath(
  "https://www.gstatic.com/draco/versioned/decoders/1.5.6/",
);
const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);



const scene = new THREE.Scene();



const viewport = {
  width: window.innerWidth,
  height: window.innerHeight,
};

const camera = new THREE.PerspectiveCamera(
  70,
  viewport.width / viewport.height,
  0.1,
  500,
);

camera.position.set(0,2,7)

const renderer = new THREE.WebGLRenderer({ antialias: true });

const hdrLoader = new HDRLoader();

const envMap = await hdrLoader.loadAsync(
  "/textures/ferndale_studio_06_2k.hdr"
);

envMap.mapping = THREE.EquirectangularReflectionMapping;

scene.environment = envMap;
scene.background = envMap;

const ambLight = new THREE.AmbientLight( 0xffffff, 5);
ambLight.position.set(0, 10, 0);

scene.add(ambLight);

const floor = new PickObject(
  new THREE.MeshStandardMaterial({color : 0x416e5a}), new THREE.BoxGeometry(20,0.5,20)
)

floor.receiveShadow = true;
floor.castShadow = true;
floor.position.y = - 0.25;

scene.add(floor)

renderer.setSize(viewport.width, viewport.height);

const controls = new OrbitControls(camera, renderer.domElement);
controls.update()

async function initPhysics(){

physics = await RapierPhysics();

physics.addMesh(floor, 0, 0)

physics.addScene(scene);



}

initPhysics();


let objects3d = [];

objectsPath.forEach((obj) => {
  loader.load(obj, (gltf) => {
    gltf.scene.traverse((child) => {
      if (child.isMesh) {
        objects3d.push(child)
      }

      if (child.name.includes("Meat")) {
        child.material = new THREE.MeshBasicMaterial({ color: 0x381d1b });
      }
    });
  });
});

const geometries = 
[
  new THREE.BoxGeometry(1,1,1),
  new THREE.SphereGeometry(0.5,64,32),
  new THREE.CylinderGeometry(0.5, 0.5, 1, 32, 64)
]

const configs = [
  {
    type: "physical",
    params : {transmission: 1.0, thickness: 2.0, roughness: 0.0},
  },
  {
    type: "standard",
    params : {metalness : 0.0, roughness: 1.0},
  },
  {
    type: "standard",
    params : {metalness : 1.0, roughness: 0.0},
  },
  {
    type: "standard",
    params : {metalness : 1.0, roughness: 0.5, color : 0x888888},
  },
  {
    type: "standard",
    params : {metalness : 0.0, roughness: 0.0, color : 0x6ab440},
  }
]

let materials = []

configs.forEach(({type, params}) => {
  let newMaterial
  if(type== "physical"){
    newMaterial = new THREE.MeshPhysicalMaterial(params);
  }
  else{
    newMaterial = new THREE.MeshStandardMaterial(params)
  }

  materials.push(newMaterial);
})


function getRandomInt(max){
  return Math.floor(Math.random() * max)
}

let i = 0;
let objectOnScene = [];
let myInterval = setInterval(addBody, 500);

function addBody(){

  i++;

  let object = new PickObject(materials[getRandomInt(materials.length)], geometries[getRandomInt(3)]);
    object.position.set(
    Math.random() * 2 - 1,
    Math.random() * 1 + 3,
    Math.random() * 2 - 1,
  ) 

  object.castShadow = true;
  physics.addMesh(object, 1, 0.3);

  scene.add(object);
  objectOnScene.push(object);

}

const dragControls = new DragControls(objectOnScene, camera, renderer.domElement);
dragControls.update()

const effect = new AnaglyphEffect(renderer);
effect.setSize(viewport.width, viewport.height);
effect.planeDistance = 2;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
window.onresize = () => {
  viewport.width = window.innerWidth;
  viewport.height = window.innerHeight;

  camera.aspect = viewport.width / viewport.height;
  camera.updateProjectionMatrix();
  renderer.setSize(viewport.width, viewport.height);
};

window.addEventListener("dragstart", (    ) => {
  controls.enable = false;
})

window.addEventListener("dragend", () => {
  controls.enable = true;
})


function animate() {

  if(i > 20){
  clearInterval(myInterval)}


   requestAnimationFrame(animate);
   controls.update();
  effect.render(scene,camera);

}

animate();

document.body.appendChild(renderer.domElement);
