import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import puppeteer from "puppeteer-core";

const root = resolve(import.meta.dirname, "..");
const url = process.env.CLIP_URL || "http://localhost:5173/tools/render.html";
const chrome = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const slugs = process.argv.slice(2);

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  protocolTimeout: 300000,
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
await page.goto(url, { waitUntil: "domcontentloaded" });
await page.evaluate(() => window.clipsReady);

const { projects } = await page.evaluate(async () => {
  const config = await import("/src/app/config.js");
  return { projects: config.PROJECTS.map((p) => p.slug) };
});

mkdirSync(resolve(root, "public/clips"), { recursive: true });

for (const [index, slug] of projects.entries()) {
  if (slugs.length && !slugs.includes(slug)) continue;

  const { type, data } = await page.evaluate((i) => window.renderClip(i), index);
  const ext = type.startsWith("video/mp4") ? "mp4" : "webm";
  const file = resolve(root, `public/clips/${slug}.${ext}`);
  writeFileSync(file, Buffer.from(data, "base64"));
  console.log(`${slug}.${ext}`, Math.round((data.length * 3) / 4 / 1024), "KB");
}

await browser.close();
