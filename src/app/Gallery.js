import * as THREE from "three";
import Motion from "./Motion";
import Artwork from "./Artwork";
import CurveMaterial from "./CurveMaterial";
import VideoSource from "./VideoSource";
import { GALLERY, PROJECTS } from "./config";

const WIDE = 16 / 9;

const LAYOUT = [
  { type: "video", aspect: WIDE, start: 0.4, rate: 1 },
  { type: "still", aspect: 0.8 },
  { type: "video", aspect: 0.62, start: 2.6, rate: 1 },
  { type: "still", aspect: 1.35 },
  { type: "video", aspect: WIDE, start: 3.1, rate: 0.75 },
  { type: "still", aspect: 1 },
];

export default class Gallery {
  constructor(scene, stage) {
    this.stage = stage;
    this.group = new THREE.Group();
    this.group.position.set(1.5, 0, -GALLERY.distance);
    this.group.visible = false;
    this.items = [];
    this.project = -1;
    this.scroll = 0;
    this.target = 0;
    this.velocity = 0;
    this.spring = { v: 0 };
    this.throw = 0;
    this.lastDrag = 0;
    this.time = 0;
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
    const random = Motion.random(projectIndex * 977 + this.opened * 4099 + (Date.now() % 9973));

    LAYOUT.forEach((entry, i) => {
      const height = entry.aspect > 1.5 ? GALLERY.height * 0.95 : entry.aspect < 0.7 ? GALLERY.height * 1.25 : GALLERY.height;
      const width = height * entry.aspect;
      const geometry = new THREE.PlaneGeometry(width, height, 1, 36);
      let source = null;
      let material;

      if (entry.type === "video") {
        source = new VideoSource(`/clips/${project.slug}.mp4`, { start: entry.start, rate: entry.rate });
        const crop = entry.aspect < 1 ? [entry.aspect / WIDE, 1, (1 - entry.aspect / WIDE) / 2, 0] : [1, 1, 0, 0];
        material = new CurveMaterial(this.placeholder(project), { crop });
      } else {
        const w = Math.round(640 * Math.min(entry.aspect, 1.3));
        const h = Math.round(640 / Math.max(entry.aspect, 0.8));
        material = new CurveMaterial(Artwork.texture(project, i, w, h, projectIndex + i));
      }

      const mesh = new THREE.Mesh(geometry, material);
      this.group.add(mesh);
      this.items.push({
        mesh,
        material,
        source,
        width,
        height,
        x: (i % 2 === 0 ? -1 : 1) * (0.3 + random() * 0.8),
        delay: random() * 0.38,
        jitter: (random() - 0.5) * 3.2,
      });
    });

    this.layout();
  }

  placeholder(project) {
    const canvas = document.createElement("canvas");
    canvas.width = 4;
    canvas.height = 4;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = project.palette[0];
    ctx.fillRect(0, 0, 4, 4);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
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
      if (item.source) item.source.dispose();
    });

    this.items = [];
  }

  open(projectIndex) {
    this.project = projectIndex;
    this.build(projectIndex);
    this.scroll = 0;
    this.target = 0;
    this.velocity = 0;
    this.spring.v = 0;
    this.intro = 0;
    this.presence = 0;
    this.presenceTarget = 1;
    this.group.visible = true;
  }

  close() {
    this.presenceTarget = 0;
  }

  drag(dy) {
    const now = performance.now();
    const dt = Math.max((now - this.lastDrag) / 1000, 0.004);
    const move = -dy * this.stage.unitsPerPixel(GALLERY.distance) * 1.1;

    this.target = Motion.clamp(this.target + move, 0, this.max);
    this.throw += (Motion.clamp(move / dt, -40, 40) - this.throw) * 0.3;
    this.lastDrag = now;
  }

  release() {
    if (performance.now() - this.lastDrag > 90) this.throw = 0;

    this.target = Motion.clamp(this.target + Motion.clamp(this.throw, -30, 30) * 0.28, 0, this.max);
    this.throw = 0;
  }

  wheel(dx, dy) {
    const unit = this.stage.unitsPerPixel(GALLERY.distance);
    this.target = Motion.clamp(this.target + dy * unit * 0.9, 0, this.max);
  }

  update(dt) {
    if (!this.group.visible) return;

    this.time += dt;
    this.scroll = Motion.spring(this.scroll, this.target, this.spring, 0.32, dt);
    this.velocity = this.spring.v;

    this.intro = Motion.damp(this.intro, this.presenceTarget, dt, this.presenceTarget ? 1.5 : 3);
    this.presence = Motion.damp(this.presence, this.presenceTarget, dt, this.presenceTarget ? 3.2 : 5);

    const bend = GALLERY.baseBend + Math.min(Math.abs(this.velocity) * 0.05, 0.26);
    const raised = Math.pow(1 - Motion.clamp(this.intro, 0, 1), 1.6);
    const gap = 1 + raised * 1.1;

    this.items.forEach((item) => {
      const local = Motion.clamp((this.intro - item.delay) / (1 - 0.38), 0, 1);
      const arrive = 1 - Math.pow(1 - local, 3);
      const spread = 1 + (1 - arrive) * 1.1;
      const y = item.y * spread * gap + this.scroll;

      item.mesh.position.set(item.x + item.jitter * (1 - arrive), y, 0);

      if (item.source) {
        const onScreen = Math.abs(y) < 5 && this.presenceTarget > 0;

        if (onScreen) item.source.play();
        else item.source.pause();

        item.material.setMap(item.source.ready ? item.source.texture : item.material.map);
      }

      item.material.set(1, 1, Motion.clamp(this.velocity * 0.08, -1, 1), bend + (1 - arrive) * 0.32);
      item.material.fx({
        time: this.time + item.delay * 20,
        velocity: Motion.clamp(this.velocity * 0.25, -2, 2),
        reveal: Motion.clamp(arrive * this.presence * 1.15, 0, 1),
      });
    });

    if (this.settled) {
      this.group.visible = false;
      this.clear();
    }
  }
}
