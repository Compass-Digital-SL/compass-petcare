# SUDSWORTH (compass-petcare)

A Compass Digital concept landing page for a fictional Colombo pet grooming studio and pet shop.
One groom is told as a wash program: each cycle rises out of a steel tub in a soap bubble, and
scrolling pushes you into the bubble and the photo inside it.

Live: https://compass-petcare.vercel.app/

## Files
- `index.html`, `style.css`, `script.js`: the page (static, no build step to serve).
- `src/scene.js`: the three.js scene. Bundled into `assets/js/scene.min.js`.
- `DESIGN.md`: tokens and choices. `CREDITS.md`: photos, fonts, libraries.
- `tests/site.test.mjs`: `npm test` (Node 20+).

## Rebuild the 3D bundle
```bash
mkdir -p /tmp/bundle && cd /tmp/bundle
npm i three@0.187.0 esbuild@0.25.0
cp <repo>/src/scene.js .
npx esbuild scene.js --bundle --format=esm --minify --target=es2020 --legal-comments=none --outfile=<repo>/assets/js/scene.min.js
```
Raise `?v=` in index.html and script.js after changing a file.

## Without WebGL or with reduced motion
The page shows every cycle as text with its photo in a round bubble frame; nothing is lost.
