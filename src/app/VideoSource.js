import * as THREE from "three";

export default class VideoSource {
  constructor(src, { start = 0, rate = 1 } = {}) {
    this.video = document.createElement("video");
    this.video.muted = true;
    this.video.loop = true;
    this.video.playsInline = true;
    this.video.preload = "auto";
    this.video.playbackRate = rate;
    this.video.src = src;
    this.ready = false;
    this.playing = false;

    this.video.addEventListener(
      "loadedmetadata",
      () => {
        if (start) this.video.currentTime = start % Math.max(this.video.duration || 1, 1);
      },
      { once: true }
    );
    this.video.addEventListener("playing", () => (this.ready = true));

    this.texture = new THREE.VideoTexture(this.video);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.generateMipmaps = false;
    this.texture.minFilter = THREE.LinearFilter;
  }

  play() {
    if (this.playing) return;

    this.playing = true;
    this.video.play().catch(() => (this.playing = false));
  }

  pause() {
    if (!this.playing) return;

    this.playing = false;
    this.video.pause();
  }

  dispose() {
    this.pause();
    this.video.removeAttribute("src");
    this.video.load();
    this.texture.dispose();
  }
}
