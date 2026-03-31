
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import PickObject from "./makeobj.js";
import { OrbitControls, RapierPhysics } from "three/examples/jsm/Addons.js";
import { DragControls } from "three/examples/jsm/Addons.js";

import { GLTFLoader } from "three/examples/jsm/Addons.js";
import { DRACOLoader } from "three/examples/jsm/Addons.js";

let objectsPath = ["./bread.glb", "./cheese.glb", "./meat.glb"];

let physics;

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath(
  "https://www.gstatic.com/draco/versioned/decoders/1.5.6/",
);
const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x73ecff);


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

const ambLight = new THREE.AmbientLight( 0xffffff, 5);
ambLight.position.set(0, 10, 0);

scene.add(ambLight);

const floor = new PickObject(
  new THREE.MeshPhysicalMaterial({color : 0x416e5a}), new THREE.BoxGeometry(10,0.5,10)
)

floor.receiveShadow = true;
floor.position.y = - 0.25;

scene.add(floor)

renderer.setSize(viewport.width, viewport.height);

const controls = new OrbitControls(camera, renderer.domElement);
controls.update()

async function initPhysics(){

physics = await RapierPhysics();

physics.addMesh(floor, 0, 0)

physics.addScene(scene);

await addBody();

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

async function addBody(){
objects3d.forEach((obj) => {
  setTimeout(() => {
  obj.castShadow = true;
  obj.position.set(
    Math.random() * 2 - 1,
    Math.random() * 1 + 3,
    Math.random() * 2 - 1,
  );
  physics.addMesh(obj, 1, 0.2);
  scene.add(obj);
  }, "500")

})

}


window.onresize = () => {
  viewport.width = window.innerWidth;
  viewport.height = window.innerHeight;

  camera.aspect = viewport.width / viewport.height;
  camera.updateProjectionMatrix();
  renderer.setSize(viewport.width, viewport.height);
};



function animate() {
   requestAnimationFrame(animate);
   controls.update();
  renderer.render(scene, camera);

}

animate();

document.body.appendChild(renderer.domElement);
