import * as THREE from "three";
import Motion from "./Motion";

export default class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.tilt = { x: 0, y: 0, roll: 0 };
  }

  resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.fov = width < 700 ? 52 : 40;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
  }

  unitsPerPixel(distance) {
    const view = 2 * distance * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    return view / window.innerHeight;
  }

  update(dt, pointer, velocity) {
    const rollTarget = Motion.clamp(velocity * -0.012, -0.05, 0.05);
    this.tilt.x = Motion.damp(this.tilt.x, pointer.ny * 0.035, dt);
    this.tilt.y = Motion.damp(this.tilt.y, -pointer.nx * 0.06, dt);
    this.tilt.roll = Motion.damp(this.tilt.roll, rollTarget, dt);

    this.camera.rotation.set(this.tilt.x, this.tilt.y, this.tilt.roll);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
