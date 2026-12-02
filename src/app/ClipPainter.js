import Motion from "./Motion";
import { CLIP } from "./config";

const TAU = Math.PI * 2;
const FONT = "Inter, system-ui, sans-serif";

export default class ClipPainter {
  static luminance(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  }

  static ease(x) {
    return Motion.smooth(0, 1, x);
  }

  static window(t, start, duration) {
    return ClipPainter.ease((t - start) / duration);
  }

  static roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  static paint(canvas, t, projectIndex, project) {
    const ctx = canvas.getContext("2d");
    const s = canvas.width / 1280;
    const [bg, accent, soft, deep] = project.palette;
    const dark = ClipPainter.luminance(bg) < 0.5;
    const text = dark ? "#f6f3ec" : "#14110f";
    const u = (t % CLIP.duration) / CLIP.duration;
    const exit = ClipPainter.window(t, CLIP.duration - 0.9, 0.7);
    const scroll = ClipPainter.window(t, 3.6, 0.9) * (1 - ClipPainter.window(t, 5.1, 0.8)) * 340;

    ctx.save();
    ctx.scale(s, s);

    const sway = Math.sin(u * TAU) * 0.5 + 0.5;
    const gradient = ctx.createLinearGradient(0, 0, 1280 * (0.6 + sway * 0.4), 720);
    gradient.addColorStop(0, bg);
    gradient.addColorStop(1, deep);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.save();
    ctx.translate(0, -scroll);
    ClipPainter.visual(ctx, projectIndex % 4, u, t, accent, soft, deep, bg, exit);
    ClipPainter.headline(ctx, project, t, text, exit);
    ClipPainter.button(ctx, t, accent, bg);
    ctx.restore();

    ClipPainter.cards(ctx, project, scroll, text, soft, accent, dark);
    ClipPainter.nav(ctx, project, text, accent, bg, scroll);
    ClipPainter.progress(ctx, scroll, accent);
    ClipPainter.cursor(ctx, t);

    ctx.restore();
  }

  static headline(ctx, project, t, text, exit) {
    ctx.fillStyle = text;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";

    project.lines.forEach((line, i) => {
      const p = ClipPainter.window(t, 0.25 + i * 0.2, 0.8);
      ctx.globalAlpha = p * (1 - exit);
      ctx.font = `800 82px ${FONT}`;
      ctx.fillText(line, 64, 270 + i * 92 + (1 - p) * 54 - exit * 30);
    });

    const sub = ClipPainter.window(t, 0.9, 0.8);
    ctx.globalAlpha = sub * (1 - exit) * 0.75;
    ctx.font = `500 24px ${FONT}`;
    ctx.fillText(project.sub, 66, 466 + (1 - sub) * 16);
    ctx.globalAlpha = 1;
  }

  static button(ctx, t, accent, bg) {
    const hover = ClipPainter.window(t, 2.3, 0.4) * (1 - ClipPainter.window(t, 4.0, 0.4));
    const scale = 1 + hover * 0.07;
    const press = ClipPainter.window(t, 3.2, 0.12) * (1 - ClipPainter.window(t, 3.4, 0.2));

    ctx.save();
    ctx.translate(64 + 110, 548 + 28);
    ctx.scale(scale - press * 0.05, scale - press * 0.05);
    ctx.fillStyle = accent;
    ClipPainter.roundRect(ctx, -110, -28, 220, 56, 28);
    ctx.fill();
    ctx.fillStyle = ClipPainter.luminance(accent) > 0.55 ? "#111" : "#fff";
    ctx.font = `600 20px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Explore the work", 0, 1);

    const ripple = ClipPainter.window(t, 3.25, 0.7);

    if (ripple > 0 && ripple < 1) {
      ctx.globalAlpha = (1 - ripple) * 0.5;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-20, 0, 30 + ripple * 130, 0, TAU);
      ctx.stroke();
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  static nav(ctx, project, text, accent, bg, scroll) {
    const fade = Motion.clamp(scroll / 120, 0, 1);
    ctx.fillStyle = bg;
    ctx.globalAlpha = fade * 0.92;
    ctx.fillRect(0, 0, 1280, 84);
    ctx.globalAlpha = 1;

    ctx.fillStyle = text;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText(project.title, 64, 44);

    ctx.font = `500 18px ${FONT}`;
    ctx.globalAlpha = 0.75;
    ["Work", "Studio", "Journal"].forEach((label, i) => ctx.fillText(label, 860 + i * 92, 44));
    ctx.globalAlpha = 1;

    ctx.strokeStyle = text;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.5;
    ClipPainter.roundRect(ctx, 1120, 24, 100, 40, 20);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.font = `600 16px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("Contact", 1170, 45);
  }

  static progress(ctx, scroll, accent) {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, (scroll / 340) * 1280, 4);
  }

  static cards(ctx, project, scroll, text, soft, accent, dark) {
    const [bg, a, b, deep] = project.palette;
    const colors = [a, b, deep];
    const reveal = Motion.clamp(scroll / 340, 0, 1);

    ctx.save();
    ctx.translate(0, 760 - scroll);
    ctx.fillStyle = text;
    ctx.globalAlpha = reveal;
    ctx.font = `800 40px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("Selected work", 64, -30);

    [0, 1, 2].forEach((i) => {
      const x = 64 + i * 396;
      const lift = (1 - ClipPainter.ease(reveal * 1.4 - i * 0.18)) * 40;
      ctx.globalAlpha = Motion.clamp(reveal * 1.6 - i * 0.2, 0, 1);
      ctx.fillStyle = colors[i];
      ClipPainter.roundRect(ctx, x, lift, 372, 220, 20);
      ctx.fill();
      ctx.fillStyle = ClipPainter.luminance(colors[i]) > 0.55 ? "#111" : "#fff";
      ctx.font = `600 20px ${FONT}`;
      ctx.fillText(`Project 0${i + 1}`, x + 24, lift + 190);
    });

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  static visual(ctx, variant, u, t, accent, soft, deep, bg, exit) {
    const phase = u * TAU;
    const intro = ClipPainter.window(t, 0.1, 1.2) * (1 - exit * 0.6);

    ctx.save();
    ctx.globalAlpha = intro;
    ctx.translate(930, 380);

    if (variant === 0) {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, 0, 120 + Math.sin(phase * 2) * 8, 0, TAU);
      ctx.fill();

      ctx.strokeStyle = soft;
      ctx.lineWidth = 3;

      for (let i = 1; i < 6; i++) {
        ctx.globalAlpha = intro * (0.8 - i * 0.12);
        ctx.setLineDash([14 + i * 6, 18]);
        ctx.lineDashOffset = -u * 300 * (i % 2 ? 1 : -1);
        ctx.beginPath();
        ctx.arc(0, 0, 120 + i * 36, 0, TAU);
        ctx.stroke();
      }

      ctx.setLineDash([]);
    }

    if (variant === 1) {
      for (let i = 0; i < 9; i++) {
        const h = 160 + (Math.sin(phase + i * 0.7) * 0.5 + 0.5) * 220;
        ctx.fillStyle = [accent, soft, deep][i % 3];
        ClipPainter.roundRect(ctx, -270 + i * 62, -h / 2, 44, h, 22);
        ctx.fill();
      }
    }

    if (variant === 2) {
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = [soft, accent, deep, accent][k];
        ctx.globalAlpha = intro * (0.9 - k * 0.1);
        ctx.beginPath();
        ctx.moveTo(-300, 240);

        for (let x = -300; x <= 300; x += 10) {
          const y = -60 + k * 52 + Math.sin(x / 90 + phase * (1 + (k % 2))) * 28;
          ctx.lineTo(x, y);
        }

        ctx.lineTo(300, 240);
        ctx.closePath();
        ctx.fill();
      }
    }

    if (variant === 3) {
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 4; x++) {
          const pulse = Math.sin(phase * 2 + x * 0.9 + y * 1.3) * 0.5 + 0.5;
          const size = 70 + pulse * 28;
          ctx.fillStyle = [accent, soft, deep][(x + y) % 3];
          ClipPainter.roundRect(ctx, -280 + x * 140 + (140 - size) / 2, -190 + y * 140 + (140 - size) / 2, size, size, 24);
          ctx.fill();
        }
      }
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  static cursor(ctx, t) {
    const path = [
      [0, 900, 640],
      [1.6, 600, 560],
      [2.5, 205, 556],
      [3.7, 205, 556],
      [4.6, 720, 420],
      [5.4, 1010, 300],
      [CLIP.duration, 900, 640],
    ];

    let from = path[0];
    let to = path[1];

    for (let i = 0; i < path.length - 1; i++) {
      if (t >= path[i][0] && t <= path[i + 1][0]) {
        from = path[i];
        to = path[i + 1];
      }
    }

    const p = ClipPainter.ease((t - from[0]) / (to[0] - from[0]));
    const x = from[1] + (to[1] - from[1]) * p;
    const y = from[2] + (to[2] - from[2]) * p;

    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26);
    ctx.lineTo(7, 20);
    ctx.lineTo(12, 31);
    ctx.lineTo(17, 29);
    ctx.lineTo(12, 18);
    ctx.lineTo(21, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
