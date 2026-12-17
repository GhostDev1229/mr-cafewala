/**
 * Browser test against the production build. Needs Playwright (not a project dependency):
 *   npm i --no-save playwright && npx playwright install chromium
 *   npm run build && npm run preview        (terminal 1)
 *   npm run test:e2e                        (terminal 2)
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const URL_ = process.env.URL || 'http://localhost:4173/';

let failed = 0;
const check = (ok, name) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); if (!ok) failed++; };
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];

async function open(opts) {
  const context = await browser.newContext(opts);
  const page = await context.newPage();
  page.setDefaultTimeout(60000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(URL_);
  await page.waitForSelector('.loader', { state: 'detached' });
  return page;
}
const scrollStory = async (page, s) => {
  await page.evaluate((s) => { const el = document.querySelector('.experience'); scrollTo({ top: ((s + 0.75) / 7.15) * (el.offsetHeight - innerHeight), behavior: 'instant' }); }, s);
  await page.waitForTimeout(1500);
};
const activeTitle = (page) => page.evaluate(() => [...document.querySelectorAll('.scene-copy')].filter((n) => +n.style.opacity > 0.9).map((n) => n.querySelector('h2').textContent).join());
const jump = (page, sel) => page.evaluate((sel) => document.querySelector(sel).scrollIntoView({ behavior: 'instant' }), sel);

// ---------- desktop ----------
const page = await open({ viewport: { width: 1280, height: 800 } });
const titles = ['Masala Chai', 'Smash Burger', 'Har Gow', 'Samosa', 'Pancakes', 'Hakka Noodles', 'Butter Chicken'];
let forward = true, backward = true;
for (let i = 0; i < 7; i++) { await scrollStory(page, i); forward &&= (await activeTitle(page)) === titles[i]; }
check(forward, 'all seven scenes appear scrolling down');
for (let i = 6; i >= 0; i--) { await scrollStory(page, i); backward &&= (await activeTitle(page)) === titles[i]; }
check(backward, 'all seven scenes appear scrolling back up');

await jump(page, '#menu');
const cards = page.locator('#menu .card');
check((await cards.count()) === 13, 'full menu lists 13 dishes');
await page.fill('#menu input[type=search]', 'samosa');
check((await cards.count()) === 1, 'search narrows the menu');
await page.fill('#menu input[type=search]', 'zzzz');
await page.click('text=Clear search and filters');
await page.click('.chips >> text=Desserts');
check((await cards.count()) === 2, 'category filter');
await page.click('.chips >> text=All');
await page.selectOption('#menu select >> nth=0', 'nonveg');
check((await cards.count()) === 3, 'diet filter');
await page.selectOption('#menu select >> nth=0', 'all');
await page.selectOption('#menu select >> nth=1', 'low');
check((await cards.first().locator('h3').textContent()) === 'Masala Chai', 'sort by price');

await page.click('[aria-label="Details for Masala Chai"]');
await page.click('.modal [aria-label="Increase quantity"]');
await page.click('.modal >> text=Add to Cart');
await page.click('[aria-label="Add Punjabi Samosa to cart"] >> nth=0');
await page.click('[aria-label^="Open cart"]');
const subtotal = () => page.textContent('[data-testid=subtotal]');
check((await subtotal()) === '₹297', 'subtotal after adding (2×89 + 119)');
await page.click('.drawer li:has-text("Samosa") [aria-label="Increase quantity"]');
check((await subtotal()) === '₹416', 'increase quantity');
await page.click('.drawer li:has-text("Samosa") [aria-label="Decrease quantity"]');
await page.click('[aria-label="Remove Masala Chai"]');
check((await subtotal()) === '₹119', 'decrease and remove');
await page.keyboard.press('Escape');
check((await page.locator('.drawer').count()) === 0, 'Escape closes the cart');
await page.reload();
await page.waitForSelector('.loader', { state: 'detached' });
check(/1 items/.test(await page.getAttribute('.cart-btn', 'aria-label')), 'cart persists after reload');

await page.click('.cart-btn');
await page.click('text=Go to checkout');
await page.click('text=Continue to payment (demo)');
check((await page.locator('.field--error').count()) === 2, 'checkout validates');
await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Asha');
await page.getByRole('textbox', { name: 'Phone', exact: true }).fill('9000000000');
await page.click('text=Continue to payment (demo)');
await page.waitForSelector('text=Nothing was sent or charged');
check(true, 'demo checkout states nothing was charged');
await page.click('text=Back to the menu');
await page.waitForSelector('#contact');

await jump(page, '#contact');
await page.click('text=Send message');
check((await page.locator('#contact .field--error').count()) === 3, 'contact form validates');
await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Asha');
await page.getByRole('textbox', { name: 'Email', exact: true }).fill('asha@example.com');
await page.getByRole('textbox', { name: 'Message' }).fill('A table for six on Friday, please.');
await page.click('text=Send message');
await page.waitForSelector('text=it was not sent');
check(true, 'contact form demo confirmation');
await page.fill('#news', 'bad');
await page.click('text=Subscribe');
check(await page.isVisible('.footer >> text=Enter an email'), 'newsletter validates');
await page.fill('#news', 'asha@example.com');
await page.click('text=Subscribe');
await page.waitForSelector('text=has not been subscribed');
check(true, 'newsletter demo confirmation');

await page.click('.to-top');
await page.waitForFunction(() => scrollY < 5);
check(true, 'back to top');
await page.click('[aria-label="Turn sound on"]');
check(await page.isVisible('[aria-label="Turn sound off"]'), 'sound toggle (off by default)');
await page.context().close();

// ---------- responsive ----------
for (const [name, width, height] of [['small Android', 360, 740], ['iPhone', 390, 844], ['tablet', 820, 1180], ['laptop', 1366, 768], ['wide', 1920, 1080], ['landscape phone', 844, 390]]) {
  const p = await open({ viewport: { width, height }, hasTouch: width < 900, isMobile: width < 500 });
  let overflow = 0;
  for (const sel of ['#home', '#story', '#signature', '#menu', '#offers', '#locations', '#contact', '.footer']) {
    await jump(p, sel);
    overflow = Math.max(overflow, await p.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth));
  }
  const wide = await p.evaluate(() => [...document.querySelectorAll('main section:not(.experience) *, footer *, .nav *')].filter((n) => { const r = n.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !n.closest('.map-placeholder,.card-media,.offer,[data-reveal]:not(.is-in)'); }).length);
  check(overflow <= 0 && wide === 0, `${name} ${width}×${height}: no horizontal overflow`);
  if (width <= 1080) {
    await p.click('[aria-label="Open navigation"]');
    await p.click('.mobile-nav >> text=Contact');
    await p.waitForTimeout(600);
    check((await p.locator('.mobile-nav').count()) === 0 && (await p.evaluate(() => Math.abs(document.querySelector('#contact').getBoundingClientRect().top))) < 120, `${name}: mobile navigation`);
  }
  await p.context().close();
}

// ---------- reduced motion and no WebGL ----------
const calm = await open({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
await scrollStory(calm, 3);
check((await activeTitle(calm)) === 'Samosa' && (await calm.locator('.cursor').count()) === 0, 'reduced motion: story works, custom cursor off');
await calm.context().close();

const context = await browser.newContext();
await context.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (type, ...a) { return type === 'webgl2' ? null : get.call(this, type, ...a); }; });
const flat = await context.newPage();
await flat.goto(URL_);
await flat.waitForSelector('.fallback img', { timeout: 60000 });
check(true, 'without WebGL2, rendered images replace the 3D');

check(errors.length === 0, `no console errors or failed requests ${errors.length ? JSON.stringify(errors.slice(0, 5)) : ''}`);
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
