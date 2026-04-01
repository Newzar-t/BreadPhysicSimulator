import * as THREE from "three";



export default class PickObject {
  constructor(material, geometry) {
    this.material = material;
    this.geometry = geometry;

    const mesh = new THREE.Mesh(this.geometry, this.material);
    return mesh;
  }
}
