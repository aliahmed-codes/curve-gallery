import Stage from "./Stage";
import Input from "./Input";
import Carousel from "./Carousel";
import Gallery from "./Gallery";
import TitleReel from "./TitleReel";
import Progress from "./Progress";
import Motion from "./Motion";
import { PROJECTS } from "./config";

class App {
  constructor() {
    this.root = document.documentElement;
    this.stage = new Stage(document.getElementById("stage"));
    this.input = new Input(this.stage.canvas);
    this.carousel = new Carousel(this.stage.scene);
    this.gallery = new Gallery(this.stage.scene, this.stage);
    this.reel = new TitleReel(document.querySelector(".reel"), PROJECTS);
    this.progress = new Progress(document.querySelector(".progress"), PROJECTS.length, (i) => this.select(i));
    this.ui = {
      current: document.querySelector(".top__current"),
      meta: document.querySelector(".caption__meta"),
      detailTitle: document.querySelector(".detail__title"),
      detailMeta: document.querySelector(".detail__meta"),
      back: document.querySelector("[data-back]"),
    };
    this.shown = -1;
    this.last = performance.now();

    this.bind();
    this.stage.resize();
    this.label(0);
    requestAnimationFrame((now) => this.tick(now));
  }

  bind() {
    window.addEventListener("resize", () => this.stage.resize());
    this.ui.back.addEventListener("click", () => this.close());

    this.input.on("drag", (dx, dy) => {
      if (this.gallery.isOpen) this.gallery.drag(dy);
      else this.carousel.drag(dx);
    });

    this.input.on("release", () => {
      if (this.gallery.isOpen) this.gallery.release();
      else this.carousel.release();
    });

    this.input.on("wheel", (dx, dy) => {
      if (this.gallery.isOpen) this.gallery.wheel(dx, dy);
      else this.carousel.wheel(dx, dy);
    });

    this.input.on("click", (x, y) => this.click(x, y));

    this.input.on("key", (key) => {
      if (this.gallery.isOpen) {
        if (key === "Escape" || key === "Backspace") this.close();
        return;
      }

      if (key === "ArrowRight") this.carousel.step(1);
      if (key === "ArrowLeft") this.carousel.step(-1);
      if (key === "Enter") this.open(this.carousel.active);
    });
  }

  select(index) {
    if (!this.gallery.isOpen) this.carousel.goTo(index);
  }

  click(x, y) {
    if (this.gallery.isOpen) return;

    const { index } = this.carousel.hit(x, y, this.stage.camera);

    if (index < 0) return;
    if (index === this.carousel.active) this.open(index);
    else this.carousel.goTo(index);
  }

  open(index) {
    this.label(index);
    this.carousel.show(false);
    this.gallery.open(index);
    this.root.classList.add("is-gallery");
    document.body.classList.remove("is-hovering");
  }

  close() {
    this.gallery.close();
    this.carousel.show(true);
    this.root.classList.remove("is-gallery");
  }

  label(index) {
    if (index === this.shown) return;

    const project = PROJECTS[index];
    this.shown = index;
    this.reel.label(project.title);
    this.ui.current.textContent = String(index + 1).padStart(2, "0");
    this.ui.meta.textContent = `${project.kind}, ${project.year}`;
    this.ui.detailTitle.textContent = project.title;
    this.ui.detailMeta.textContent = `${project.kind}, ${project.year}`;
  }

  fadeMeta(progress) {
    const between = Math.abs(progress - Math.round(progress));
    const fade = 1 - Motion.smooth(0.08, 0.4, between);
    this.ui.meta.style.opacity = String(fade);
  }

  tick(now) {
    const dt = Math.min((now - this.last) / 1000, 1 / 20);
    this.last = now;

    const open = this.gallery.isOpen;
    const pointer = this.input.pointer;

    if (!open) {
      const hit = this.carousel.hit(pointer.x, pointer.y, this.stage.camera);
      this.carousel.hover(hit);
      document.body.classList.toggle("is-hovering", hit.index >= 0 && !this.input.down);
      this.label(this.carousel.active);
    }

    this.carousel.update(dt, this.input.down && !open);
    this.gallery.update(dt);
    this.progress.update(this.carousel.position);
    this.reel.update(this.carousel.progress);
    this.fadeMeta(this.carousel.progress);
    this.stage.update(dt, pointer, open ? this.gallery.velocity * 0.2 : this.carousel.velocity);
    this.stage.render();

    requestAnimationFrame((time) => this.tick(time));
  }
}

Promise.all([document.fonts.load("800 20px Inter"), document.fonts.load("500 20px Inter")]).finally(() => new App());
