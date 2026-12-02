import * as THREE from "three";
import Motion from "./Motion";

export default class Artwork {
  static texture(project, index, width, height, seed) {
    const canvas = Artwork.draw(project, index, width, height, seed);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }

  static draw(project, index, width, height, seed) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const random = Motion.random(seed * 131 + index * 17 + 5);
    const [bg, a, b, ink] = project.palette;
    const kinds = [Artwork.orbit, Artwork.stripes, Artwork.blocks, Artwork.waves, Artwork.arches, Artwork.letter];
    const kind = kinds[(index + seed) % kinds.length];

    const gradient = ctx.createLinearGradient(0, 0, width * 0.3, height);
    gradient.addColorStop(0, bg);
    gradient.addColorStop(1, Artwork.shift(bg, 0.12));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    kind(ctx, { width, height, a, b, ink, bg, random, project });
    Artwork.caption(ctx, width, height, project, index, ink);
    Artwork.grain(ctx, width, height, random);

    return canvas;
  }

  static shift(hex, amount) {
    const color = new THREE.Color(hex);
    color.offsetHSL(0, 0, amount * (color.getHSL({}).l > 0.5 ? -1 : 1));
    return `#${color.getHexString()}`;
  }

  static orbit(ctx, { width, height, a, b, ink, random }) {
    const cx = width * (0.35 + random() * 0.3);
    const cy = height * (0.35 + random() * 0.25);
    const r = Math.min(width, height) * (0.26 + random() * 0.1);

    ctx.fillStyle = a;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = Math.max(2, width * 0.004);

    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, r + i * width * 0.05, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = b;
    ctx.beginPath();
    ctx.arc(cx + r * 0.9, cy + r * 0.7, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }

  static stripes(ctx, { width, height, a, b, ink, random }) {
    const colors = [a, b, ink];
    const count = 7 + Math.floor(random() * 5);
    const w = width / count;

    for (let i = 0; i < count; i++) {
      ctx.fillStyle = colors[i % 3];
      ctx.globalAlpha = 0.9;
      ctx.fillRect(i * w, height * 0.12, w * 0.7, height * 0.62);
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.43, Math.min(width, height) * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }

  static blocks(ctx, { width, height, a, b, ink, random }) {
    const cols = 4;
    const rows = 5;
    const colors = [a, b, ink];
    const w = (width * 0.84) / cols;
    const h = (height * 0.72) / rows;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (random() < 0.3) continue;
        ctx.fillStyle = colors[Math.floor(random() * 3)];
        ctx.fillRect(width * 0.08 + x * w, height * 0.08 + y * h, w * 0.88, h * 0.88);
      }
    }
  }

  static waves(ctx, { width, height, a, b, ink, random }) {
    const colors = [a, b, ink, a, b];
    const phase = random() * 6;

    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = colors[i];
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.moveTo(0, height);

      for (let x = 0; x <= width; x += 8) {
        const y = height * (0.3 + i * 0.12) + Math.sin(x / width * 5 + phase + i) * height * 0.05;
        ctx.lineTo(x, y);
      }

      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  static arches(ctx, { width, height, a, b, ink, random }) {
    const colors = [a, b, ink];
    const cx = width * (0.4 + random() * 0.2);
    const base = height * 0.78;

    for (let i = 5; i >= 0; i--) {
      ctx.fillStyle = colors[i % 3];
      ctx.beginPath();
      ctx.arc(cx, base, width * (0.1 + i * 0.075), Math.PI, 0);
      ctx.lineTo(cx + width * (0.1 + i * 0.075), base);
      ctx.lineTo(cx - width * (0.1 + i * 0.075), base);
      ctx.fill();
    }
  }

  static letter(ctx, { width, height, a, b, ink, project }) {
    ctx.fillStyle = a;
    ctx.beginPath();
    ctx.arc(width * 0.62, height * 0.32, Math.min(width, height) * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = ink;
    ctx.font = `800 ${Math.min(width * 1.1, height * 0.9)}px Inter, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.globalAlpha = 0.92;
    ctx.fillText(project.title[0], width * 0.5, height * 0.86);
    ctx.globalAlpha = 1;
    ctx.fillStyle = b;
    ctx.fillRect(width * 0.08, height * 0.08, width * 0.18, width * 0.018);
  }

  static caption(ctx, width, height, project, index, ink) {
    const size = Math.max(12, Math.round(width * 0.028));
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.75;
    ctx.font = `500 ${size}px Inter, sans-serif`;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillText(project.title.toUpperCase(), width * 0.06, height * 0.96);
    ctx.textAlign = "right";
    ctx.fillText(String(index + 1).padStart(2, "0"), width * 0.94, height * 0.96);
    ctx.globalAlpha = 1;
  }

  static grain(ctx, width, height, random) {
    const count = Math.round((width * height) / 260);

    for (let i = 0; i < count; i++) {
      ctx.fillStyle = random() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
      ctx.fillRect(random() * width, random() * height, 2, 2);
    }
  }
}
