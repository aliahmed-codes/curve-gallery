# Curve

A curved carousel of project videos that opens into a barrel gallery. Built with three.js and a vertex shader that bends each card around a cylinder.

```bash
npm install
npm run dev
```

## Clips

The project videos live in `public/clips`. They are recorded from `src/app/ClipPainter.js`, which animates a small fake website for each project. To record them again, keep the dev server running and run:

```bash
npm run clips
```

Set `CHROME_PATH` if Chrome is not in the default Windows location. To use your own videos, replace the files in `public/clips` with clips named after each project slug in `src/app/config.js`.
