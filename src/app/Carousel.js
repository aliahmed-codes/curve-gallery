import * as THREE from "three";
import Motion from "./Motion";
import ClipPainter from "./ClipPainter";
import CurveMaterial from "./CurveMaterial";
import VideoSource from "./VideoSource";
import { CAROUSEL, CLIP, PROJECTS } from "./config";

export default class Carousel {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.position.y = 0.35;
    this.progress = 0;
    this.target = 0;
    this.velocity = 0;
    this.intro = 0;
    this.presence = 1;
    this.presenceTarget = 1;
    this.idle = 0;
    this.hovered = -1;
    this.ray = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.items = PROJECTS.map((project, i) => {
      const poster = this.poster(project, i);
      const material = new CurveMaterial(poster, { curve: 1 / CAROUSEL.radius });
      const geometry = new THREE.PlaneGeometry(CAROUSEL.width, CAROUSEL.height, 36, 1);
      const mesh = new THREE.Mesh(geometry, material);
      const source = new VideoSource(`/clips/${project.slug}.mp4`);

      mesh.userData.index = i;
      this.group.add(mesh);
      return { mesh, material, poster, source, lift: 0 };
    });

    scene.add(this.group);
  }

  poster(project, index) {
    const canvas = document.createElement("canvas");
    canvas.width = CLIP.width;
    canvas.height = CLIP.height;
    ClipPainter.paint(canvas, 1.6, index, project);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }

  get active() {
    return Motion.clamp(Math.round(this.target), 0, PROJECTS.length - 1);
  }

  drag(dx) {
    const perItem = window.innerWidth * 0.3;
    this.target = Motion.clamp(this.target - dx / perItem, -0.4, PROJECTS.length - 0.6);
    this.idle = 0;
  }

  wheel(dx, dy) {
    const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    this.target = Motion.clamp(this.target + delta * 0.0026, -0.4, PROJECTS.length - 0.6);
    this.idle = 0;
  }

  goTo(index) {
    this.target = Motion.clamp(index, 0, PROJECTS.length - 1);
    this.idle = 0;
  }

  step(direction) {
    this.goTo(this.active + direction);
  }

  hit(x, y, camera) {
    this.mouse.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    this.ray.setFromCamera(this.mouse, camera);
    const visible = this.items.filter((item) => item.mesh.visible).map((item) => item.mesh);
    const hits = this.ray.intersectObjects(visible);
    return hits.length ? hits[0].object.userData.index : -1;
  }

  hover(index) {
    this.hovered = index;
  }

  show(visible) {
    this.presenceTarget = visible ? 1 : 0;
  }

  update(dt, dragging) {
    const previous = this.progress;

    this.idle += dt;

    if (!dragging && this.idle > 0.12) this.target = Motion.clamp(Math.round(this.target), 0, PROJECTS.length - 1);

    this.progress = Motion.damp(this.progress, this.target, dt);
    this.velocity = (this.progress - previous) / Math.max(dt, 0.001);
    this.intro = Motion.damp(this.intro, 1, dt, 1.6);
    this.presence = Motion.damp(this.presence, this.presenceTarget, dt, 7);

    const spread = 1 + (1 - this.intro) * 0.9;
    const sheen = Motion.clamp(this.velocity * 0.3, -1, 1);

    this.items.forEach((item, i) => {
      const rel = i - this.progress;
      const near = Math.abs(rel);
      const angle = rel * CAROUSEL.step * spread;
      const focus = 1 - Motion.smooth(0, 1, near);
      const hover = i === this.hovered && this.presenceTarget > 0 ? 1 : 0;

      item.lift = Motion.damp(item.lift, hover, dt, 8);

      const radius = CAROUSEL.radius - focus * 0.4 - item.lift * 0.3;
      item.mesh.position.set(Math.sin(angle) * radius, 0, -Math.cos(angle) * radius);
      item.mesh.rotation.y = -angle;
      item.mesh.scale.setScalar(1 + focus * 0.06);

      const fade = 1 - Motion.smooth(1.6, 3.2, near);
      const entrance = Motion.smooth(0, 1, this.intro * 1.4 - near * 0.12);
      const opacity = fade * entrance * this.presence;

      item.mesh.visible = opacity > 0.01;

      const watch = near < 1.7 && this.presenceTarget > 0 && this.presence > 0.4;

      if (watch) item.source.play();
      else item.source.pause();

      item.material.setMap(item.source.ready ? item.source.texture : item.poster);
      item.material.set(opacity, 0.5 + focus * 0.5 + item.lift * 0.05, sheen);
    });
  }
}
