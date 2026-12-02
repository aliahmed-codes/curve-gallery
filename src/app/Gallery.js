import * as THREE from "three";
import Motion from "./Motion";
import Artwork from "./Artwork";
import CurveMaterial from "./CurveMaterial";
import { GALLERY, PROJECTS } from "./config";

const ASPECTS = [1.45, 0.78, 1.0, 1.3, 0.82, 1.6];

export default class Gallery {
  constructor(scene, stage) {
    this.stage = stage;
    this.group = new THREE.Group();
    this.group.position.z = -GALLERY.distance;
    this.group.visible = false;
    this.items = [];
    this.project = -1;
    this.scroll = 0;
    this.target = 0;
    this.velocity = 0;
    this.intro = 0;
    this.presence = 0;
    this.presenceTarget = 0;
    this.max = 0;
    this.opened = 0;
    scene.add(this.group);
  }

  get isOpen() {
    return this.presenceTarget > 0;
  }

  get settled() {
    return this.presenceTarget === 0 && this.presence < 0.01;
  }

  build(projectIndex) {
    this.clear();

    const project = PROJECTS[projectIndex];
    this.opened += 1;
    const random = Motion.random(projectIndex * 977 + this.opened * 4099 + Date.now() % 9973);

    for (let i = 0; i < GALLERY.images; i++) {
      const aspect = ASPECTS[(i + projectIndex) % ASPECTS.length];
      const height = GALLERY.height * (aspect > 1.2 ? 0.9 : 1.1);
      const width = height * aspect;
      const texture = Artwork.texture(project, i, Math.round(640 * Math.min(aspect, 1.3)), Math.round(640 / Math.max(aspect, 0.8)), projectIndex + i);
      const material = new CurveMaterial(texture);
      const geometry = new THREE.PlaneGeometry(width, height, 1, 36);
      const mesh = new THREE.Mesh(geometry, material);

      this.group.add(mesh);
      this.items.push({
        mesh,
        material,
        width,
        height,
        x: (i % 2 === 0 ? -1 : 1) * (0.4 + random() * 0.9),
        delay: random() * 0.38,
        jitter: (random() - 0.5) * 3.2,
      });
    }

    this.layout();
  }

  layout() {
    let y = 0;

    this.items.forEach((item, i) => {
      item.y = y;
      const next = this.items[i + 1];
      if (next) y -= item.height / 2 + GALLERY.gap + next.height / 2;
    });

    this.max = -y;
  }

  clear() {
    this.items.forEach((item) => {
      this.group.remove(item.mesh);
      item.mesh.geometry.dispose();
      item.material.map.dispose();
      item.material.dispose();
    });

    this.items = [];
  }

  open(projectIndex) {
    this.project = projectIndex;
    this.build(projectIndex);
    this.scroll = 0;
    this.target = 0;
    this.velocity = 0;
    this.intro = 0;
    this.presence = 0;
    this.presenceTarget = 1;
    this.group.visible = true;
  }

  close() {
    this.presenceTarget = 0;
  }

  drag(dy) {
    const unit = this.stage.unitsPerPixel(GALLERY.distance);
    this.target = Motion.clamp(this.target - dy * unit * 1.1, 0, this.max);
  }

  wheel(dx, dy) {
    const unit = this.stage.unitsPerPixel(GALLERY.distance);
    this.target = Motion.clamp(this.target + dy * unit * 0.9, 0, this.max);
  }

  update(dt) {
    if (!this.group.visible) return;

    const previous = this.scroll;
    this.scroll = Motion.damp(this.scroll, this.target, dt);
    this.velocity = (this.scroll - previous) / Math.max(dt, 0.001);

    this.intro = Motion.damp(this.intro, this.presenceTarget, dt, this.presenceTarget ? 1.5 : 3);
    this.presence = Motion.damp(this.presence, this.presenceTarget, dt, this.presenceTarget ? 3.2 : 5);

    const bend = GALLERY.baseBend + Math.min(Math.abs(this.velocity) * 0.05, 0.26);
    const raised = Math.pow(1 - Motion.clamp(this.intro, 0, 1), 1.6);
    const gap = 1 + raised * 1.1;

    this.items.forEach((item) => {
      const local = Motion.clamp((this.intro - item.delay) / (1 - 0.38), 0, 1);
      const arrive = 1 - Math.pow(1 - local, 3);
      const spread = 1 + (1 - arrive) * 1.1;

      item.mesh.position.set(item.x + item.jitter * (1 - arrive), item.y * spread * gap + this.scroll, 0);
      item.material.set(arrive * this.presence, 1, Motion.clamp(this.velocity * 0.08, -1, 1), bend + (1 - arrive) * 0.32);
    });

    if (this.settled) {
      this.group.visible = false;
      this.clear();
    }
  }
}
