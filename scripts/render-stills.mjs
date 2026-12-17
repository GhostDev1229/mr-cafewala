/**
 * Regenerates public/images from the 3D models.
 * Needs Playwright (not a project dependency):  npm i --no-save playwright && npx playwright install chromium
 * Then: npm run build && npm run preview   (in one terminal)
 *       node scripts/render-stills.mjs     (in another)
 */
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const base = process.env.URL || 'http://localhost:4173';
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['chai', 'burger', 'hargow', 'samosa', 'pancakes', 'noodles', 'butterchicken', 'kaapi', 'paneerburger', 'momo', 'chocpancakes', 'schezwan', 'paneermakhani'];

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 960, height: 720 } });
for (const name of names) {
  await page.goto(`${base}/?still=${name}`);
  await page.waitForFunction(() => document.title.startsWith('still-'), null, { timeout: 90000 });
  if ((await page.title()) !== 'still-ready') throw new Error('WebGL unavailable');
  await page.waitForTimeout(500);
  const png = await page.screenshot({ timeout: 90000 });
  // encode WebP in the browser so no image library is needed
  for (const [w, h] of [[960, 720], [480, 360]]) {
    const data = await page.evaluate(async ([src, w, h]) => {
      const img = await createImageBitmap(await (await fetch(src)).blob());
      const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(img, 0, 0, w, h);
      return c.toDataURL('image/webp', 0.84);
    }, [`data:image/png;base64,${png.toString('base64')}`, w, h]);
    await writeFile(new URL(`../public/images/${name}-${w}.webp`, import.meta.url), Buffer.from(data.split(',')[1], 'base64'));
  }
  console.log('rendered', name);
}
await browser.close();
