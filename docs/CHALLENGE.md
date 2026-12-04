# "Litha Coffee Loading" challenge — submission file

*English · [Français](CHALLENGE.fr.md)*

**Team ByteStorm** · Nuit de l'Info 2026 · Challenge set by Litha Espresso Chartres

| | Link |
|---|---|
| npm package (3D, our main submission) | https://www.npmjs.com/package/bytestorm-litha-coffee-loading-3d |
| 3D live demo and its own submission file | https://defi-sec2-bytestorm.nuit2026.com/ · [CHALLENGE.md](https://github.com/XERELE-MDK/bytestorm-litha-coffee-loading-3d/blob/main/docs/CHALLENGE.md) |
| npm package (2D, light version, also the 3D fallback) | https://www.npmjs.com/package/litha-coffee-loading |
| 2D source | https://github.com/XERELE-MDK/litha-coffee-loading |
| 3D source | https://github.com/XERELE-MDK/bytestorm-litha-coffee-loading-3d |
| Live demo | https://defi-sec2-bytestorm.nuit2026.com/ (the 2D drawing is shown there with `render3d: false` or without WebGL) |
| User guide and choosing guide | [GUIDE.md](GUIDE.md) |

## What the challenge asks

Turn a loading time into a coffee break: a loading indicator in a modal, where a Litha Espresso coffee machine gradually fills a glass, shipped as a **reusable JavaScript component on npm**, with documentation and an online demo.

## Mandatory requirements

| Requirement | Our answer | How to check |
|---|---|---|
| Modal with a coffee machine in Litha Espresso colours | Native `<dialog>`; Litha greens (`#006638`, `#165c2e`) and cream (`#fef6ec`) taken from their website; three machines to choose from, including the **all-green classic** | Demo, "real progress" button; `machine` option |
| Coffee pouring animation and a glass filling up | Two animated streams stopping at the surface, the glass fills in layers (coffee, crema, milk, foam), steam, last drops | Demo, any button |
| Start and stop the loader from JavaScript | `start()`, `stop()`, `done()`, `fail()`, `close()`, plus `track(promise)`, `fetch()` and `CoffeeLoader.wrap()` | README, *Methods*; demo |
| Indeterminate loading **and** real 0-100 % progress | Without `setProgress()` the glass rises slowly and never looks finished too early; with it, it follows the real value. `loader.fetch()` reads a download's real progress | Demo: "indeterminate", "real progress", "`loader.fetch()` download" |
| Standalone, framework-free JavaScript component | No dependency; styles isolated in a Shadow DOM; plus a standard `<litha-coffee-loading>` web component | `npm ls`: zero dependencies |
| Installable npm package, published | `npm install litha-coffee-loading` (version 1.5.1); ES module and UMD/CDN builds, TypeScript types | `npm view litha-coffee-loading` |
| Documentation: install, use, customise | README in English and French, user guide, choosing guide | Links above |
| Online demo page | Full demo page (every option, sample code), with a jury section that proves each requirement in one click | "Live demo" link |
| Responsive and accessible UI, `prefers-reduced-motion` | Tested down to 293 px wide; see Accessibility | Shrink the window; turn on the system's reduce-motion setting |

## "Going further" ideas

| Idea from the brief | Done |
|---|---|
| Several drinks | ✅ espresso, lungo, cappuccino, latte, each with its own layers |
| Custom colours and messages | ✅ `theme` (every colour), `labels`, `messages`, `brand`, `logo` |
| Visual effects: steam, foam, beans | ✅ steam while and after pouring, marbled crema, foam, latte art, rippling surface, drops, a spill on error |
| Funny messages | ✅ ten rotating messages in French and English ("Grinding the bytes…"), or `messages: 'litha'`: facts published by Litha Espresso (in-house roasting, wood-pellet roaster, coffee shipped by sail), in our own words |
| Optional sound, off by default | ✅ `sound: true`; synthesised (no audio file) |
| React, Vue.js, Angular integration… | ✅ web component usable anywhere, React, Vue, Angular and Svelte examples in the user guide |
| Automated tests | ✅ 47 tests (2D) + 24 tests (3D), run before every publish |
| Smaller weight, lower resource use | ✅ ~17 KB gzipped, no dependency; animation stops as soon as the modal closes; 4 updates/s under reduced motion |

Beyond the brief:
- **Styles to choose from**: 3 machines (modern, silver, classic green) and 5 containers (double-wall glass, ribbed glass, mug, cup and saucer, latte cup), one look per page (`CoffeeLoader.setDefaults`).
- Automatic **dark mode**.
- **Time left** estimated from the real speed ("62% · ≈ 4s").
- **`CoffeeLoader.watchFetch()`**: one line shows the loader for every slow request of an app, never for fast ones.
- **Jury section** at the top of the demo: every requirement with a button that proves it live.
- **Real-time 3D version** (separate package): 3 machines × 6 containers modelled in Blender by script, including a Litha green and cream machine and a green Litha paper cup, shown in WebGL, with an automatic fallback to 2D.

## Accessibility

- Native modal: focus stays inside, then returns to where it was. Escape closes when allowed.
- `role="progressbar"` with value and text; screen readers hear the start, 25 / 50 / 75 % and the end, not every percent nor the funny messages.
- When the coffee is ready, focus moves to "Enjoy".
- `prefers-reduced-motion`: no animated pouring, steam or drops; `reducedMotion: true` forces it.
- Text contrast between 7:1 and 9.8:1 in light and dark (minimum 4.5:1). 44 px buttons.
- Nothing relies on sound.

## Eco-design

- Zero dependency, no font or image downloaded: the machine is generated SVG, the sound is synthesised.
- The DOM is created on first display only; the animation loop runs only while the modal is open.
- Size budget checked automatically on every build (`npm run size`).
- The 3D version downloads three.js and the models only the first time it opens (or on `preload()`), then keeps them in memory.

## How relevant is our work to the brief

**Strengths.** Every mandatory feature and every "going further" idea is covered. The core of the challenge, a reusable published component, is done in depth: full API, web component, types, tests, checked accessibility, controlled weight.

**Points of attention, openly:**
1. **"In Litha Espresso colours".** The default machine (`modern`) is anthracite with Litha green accents, inspired by real professional machines. The most brand-faithful look is `machine: 'classic'` (all green) or `theme: { machine: '#165c2e' }`. We show both to the jury.
2. **The logo.** We did not copy Litha's registered logo; a "Litha ESPRESSO" text badge stands in, and the `logo` option takes the official file if we are given it.
3. **"Exact" machine.** We had no official Litha machine model: our machines are original designs inspired by photos of professional machines, copying no brand.
4. **2D or 3D.** Our main submission is the 3D package; this 2D package is its lighter fallback, also published on its own for sites that want no 3D.

## Try it in 2 minutes

```bash
npm install litha-coffee-loading
```

```js
import { CoffeeLoader } from 'litha-coffee-loading'
const loader = new CoffeeLoader({ drink: 'cappuccino', machine: 'classic' })
loader.start()
setTimeout(() => loader.setProgress(60), 800)
setTimeout(() => loader.done(), 2500)
```

Or with no install, in any page:

```html
<script src="https://unpkg.com/litha-coffee-loading"></script>
<script>
  const l = new LithaCoffeeLoading.CoffeeLoader({ cup: 'mug' })
  l.start(); setTimeout(() => l.done(), 3000)
</script>
```
