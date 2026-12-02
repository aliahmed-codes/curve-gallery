import ClipPainter from "../src/app/ClipPainter.js";
import { CLIP, PROJECTS } from "../src/app/config.js";

const types = ["video/mp4;codecs=avc1.42E01E", "video/webm;codecs=vp9", "video/webm"];

function pickType() {
  return types.find((type) => MediaRecorder.isTypeSupported(type));
}

function toBase64(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.readAsDataURL(blob);
  });
}

async function record(index) {
  const canvas = document.createElement("canvas");
  canvas.width = CLIP.width;
  canvas.height = CLIP.height;
  document.body.append(canvas);

  const type = pickType();
  const recorder = new MediaRecorder(canvas.captureStream(30), { mimeType: type, videoBitsPerSecond: 1800000 });
  const chunks = [];
  recorder.ondataavailable = (event) => chunks.push(event.data);

  const done = new Promise((resolve) => (recorder.onstop = resolve));
  const start = performance.now();
  recorder.start();

  await new Promise((resolve) => {
    const frame = () => {
      const t = (performance.now() - start) / 1000;

      if (t >= CLIP.duration) {
        resolve();
        return;
      }

      ClipPainter.paint(canvas, t, index, PROJECTS[index]);
      requestAnimationFrame(frame);
    };

    frame();
  });

  recorder.stop();
  await done;
  canvas.remove();

  return { type, data: await toBase64(new Blob(chunks, { type })) };
}

window.renderClip = record;
window.clipsReady = document.fonts.load("800 20px Inter").then(() => document.fonts.load("500 20px Inter"));
