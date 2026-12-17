# MR. CAFEWALA

An Indian café website built around a pinned, scroll-controlled 3D story of seven dishes.

## Requirements

- **Node.js 20 or newer** (built and tested on 22.23.5) with npm
- A browser with WebGL2. Without it, visitors see rendered images instead of the 3D.

## Run it

```bash
npm ci            # or: npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve dist/ at http://localhost:4173
npm test          # unit tests
```

Deploy by uploading the contents of `dist/` to any static host. The ZIP already includes a built `dist/`, so
`node scripts/preview.mjs` shows the site with no install at all.

## Stack, and how it differs from the brief

The brief asked for Vite, Three.js, React Three Fiber, Drei, GSAP, Lenis, Framer Motion and Lucide.
These could not be installed where the site was built (package downloads were blocked), so:

| Requested | Used instead |
| --- | --- |
| Vite, `vite.config.js` | esbuild (`scripts/`) |
| Three.js, React Three Fiber, Drei | Custom WebGL2 renderer (`src/scenes/engine/`) |
| GSAP + ScrollTrigger | CSS `position: sticky` + pure timeline functions (`src/animations/timeline.js`) |
| Lenis | `src/animations/smoothScroll.js` |
| Framer Motion | CSS transitions + IntersectionObserver |
| Lucide React | Inline SVG icons (`src/components/Icons.jsx`) |

`package-lock.json` was written by hand from the installed package versions, without integrity hashes.
**A clean `npm ci` download has not been verified.** If it complains, delete the lockfile and run `npm install`.

## Structure

```
public/            fonts, favicon, dish images
scripts/           build, dev server, preview server, image renderer
tests/             unit tests and a browser test
src/
  components/      page sections and UI
  pages/           Home, Checkout
  scenes/
    engine/        maths, geometry generators, shaders, renderer
    dishes/        one file per 3D food model
    Stage.js       camera, lighting, transitions, particles, labels
  animations/      scroll timeline, smooth scrolling
  hooks/  data/  utils/  styles/
```

## Customising

- **Menu, prices, descriptions:** `src/data/menu.js`. Every price and allergen note is sample text. Check them before publishing.
- **Address, phone, email, hours, socials, offers:** `src/data/site.js`. All are placeholders. Offers are promotional cards only and do not change cart prices.
- **Map:** paste a Google Maps *Embed a map* URL into `mapEmbedUrl`.
- **Scene text, lighting, camera:** `src/data/scenes.js`.

## Assets

- **3D models:** generated in code. No GLB files, textures or third-party models.
- **Dish images:** renders of those models, at 960 px and 480 px (`public/images/`).
- **Fonts:** Lora and DM Sans, SIL Open Font License (licence files in `public/fonts/`).
- **Sound:** synthesised with Web Audio. Off by default.

### Replacing images

Put `name-480.webp` (480×360) and `name-960.webp` (960×720) in `public/images/` and set `image: 'name'` on the menu item.

### Replacing a 3D model

Each file in `src/scenes/dishes/` returns `{ parts, floor, lift, fit, steam, sparks }`.
A part is `{ geo, mat, pos, rot, scale, to, toRot, label, hidden }`: `pos` is assembled, `to` is exploded.
`geo` is `{ pos, nor, col, idx }` typed arrays, so you can swap in your own mesh.
There is **no GLB loader**. To use GLB files, add one that converts each mesh to that shape, or port the scenes to Three.js.

### Re-rendering images after changing a model

```bash
npm i --no-save playwright && npx playwright install chromium
npm run build && npm run preview     # terminal 1
npm run stills                       # terminal 2
```

## Payments and backend

Nothing is sent or charged. Checkout, contact and newsletter validate input and say they are in demo mode.
Replace the three functions in `src/utils/integrations.js`:

1. `createOrder`: POST the item ids and quantities to your server. **Recalculate prices on the server**, create the
   Razorpay or Stripe order there, return only the public checkout data, and confirm payment by signed webhook.
2. `sendContactMessage`: POST to your API or a form service, with rate limiting and spam protection.
3. `subscribe`: POST to your email provider through your server, with double opt-in.

Then update the "demo" wording in `Checkout.jsx`, `Contact.jsx` and `Footer.jsx`. Never put secret keys in this front-end.

## Testing

`npm test` covers cart maths, filtering, validation and the timeline.
`npm run test:e2e` (needs Playwright and a running preview) covers the seven scenes in both scroll directions,
menu, cart, forms, six screen sizes, reduced motion and the no-WebGL fallback.

## Known limitations

- The food is stylised 3D, not photorealistic. Splashes, syrup and steam are shaped geometry and particles, not fluid simulation.
- Tested only in headless Chromium with software rendering. Frame rate on real GPUs and phones, and Safari and Firefox, are untested.
- The reference website could not be opened during the build, so the design follows the written brief.
- There are no GLB models or GPU textures, so no model or texture compression step exists.
- Single page, client-rendered. Add social-share images and structured data before launch.
