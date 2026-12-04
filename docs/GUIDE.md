# User guide and choosing guide

*English · [Français](GUIDE.fr.md)*

This guide goes with the [README](../README.md) (the full option reference): it explains **how** to use the loader in a real project and **what to choose** for your situation.

## 1. Install

```bash
npm install litha-coffee-loading
```

Without a bundler: `<script src="https://unpkg.com/litha-coffee-loading"></script>`, then `LithaCoffeeLoading.CoffeeLoader`.

## 2. Three ways to use it

**a. Around a promise (simplest).** The loader opens, then closes by itself, whether the promise succeeds or fails.

```js
import { CoffeeLoader } from 'litha-coffee-loading'
const user = await CoffeeLoader.wrap(fetch('/api/user').then((r) => r.json()))
```

**b. With real progress.** For an upload, a long computation or several steps.

```js
const loader = new CoffeeLoader({ drink: 'lungo' })
loader.start({ progress: 0 })
for (const [i, step] of steps.entries()) {
  await step()
  loader.setProgress(((i + 1) / steps.length) * 100)
}
await loader.done()
```

**c. A download.** `loader.fetch()` reads the `Content-Length` header and fills the glass at the real pace.

```js
const response = await loader.fetch('/exports/report.pdf')
```

On an error, call `loader.fail('Message')`: the coffee overflows and a Close button appears.

## 3. In your framework

The `<litha-coffee-loading>` web component works everywhere. Register it once:

```js
import { defineCoffeeLoaderElement } from 'litha-coffee-loading'
defineCoffeeLoaderElement()
```

**React**

```jsx
export function Saving({ busy, percent }) {
  return <litha-coffee-loading open={busy ? '' : undefined} progress={percent} drink="cappuccino" />
}
```

**Vue**

```vue
<litha-coffee-loading :open="busy || null" :progress="percent" cup="mug" @coffee-close="busy = false" />
```

In `vite.config.js`: `vue({ template: { compilerOptions: { isCustomElement: (t) => t === 'litha-coffee-loading' } } })`.

**Angular**

```ts
// in the (standalone) component or the module
schemas: [CUSTOM_ELEMENTS_SCHEMA]
```

```html
<litha-coffee-loading [attr.open]="busy ? '' : null" [attr.progress]="percent" machine="silver"></litha-coffee-loading>
```

**Svelte**

```svelte
<litha-coffee-loading open={busy || undefined} progress={percent} cup="latte" />
```

Prefer the JavaScript API? Create a `CoffeeLoader` in an effect (`useEffect`, `onMounted`, `ngOnInit`) and call `destroy()` on unmount.

## 4. Customise

```js
new CoffeeLoader({
  machine: 'classic',            // 'modern' | 'silver' | 'classic'
  cup: 'mug',                    // 'glass' | 'ribbed' | 'mug' | 'cup' | 'latte'
  drink: 'cappuccino',           // 'espresso' | 'lungo' | 'cappuccino' | 'latte'
  locale: 'en',
  title: 'Sending your order',
  messages: ['Grinding the beans…', 'Tamping…'],
  theme: { accent: '#006638', machine: '#165c2e' },
  logo: '/images/litha-logo.svg', // printed on porcelain cups
})
```

**One look per page:**

```js
// home.js
CoffeeLoader.setDefaults({ machine: 'silver', cup: 'mug' })
// checkout.js
CoffeeLoader.setDefaults({ machine: 'classic', cup: 'cup', drink: 'espresso' })
```

## 5. Choosing well

### 2D or 3D?

| Situation | Choice |
|---|---|
| Public website, mobile, slow connection, eco-design | **2D** `litha-coffee-loading` (~17 KB, no dependency) |
| App already using three.js, showcase, trade-show kiosk | **3D** `bytestorm-litha-coffee-loading-3d` (loads three.js and the models when a loader first opens; `machine: 'litha'` and `cup: 'paper'` for Litha's green) |
| Not sure | 2D: 3D adds nothing if loading lasts under a second |

### Which machine?

| Context | `machine` |
|---|---|
| Most faithful to Litha Espresso colours (partner demo, brand website) | `'classic'` |
| Dark website, professional app, dashboard | `'modern'` (default) |
| Light website, corporate, premium e-commerce | `'silver'` |

### Which container?

| To… | `cup` |
|---|---|
| Show progress most clearly (visible layers) | `'glass'` or `'ribbed'` |
| Feature the brand (badge or printed logo) | `'mug'`, `'cup'` or `'latte'` |
| Match the drink | espresso → `'cup'` or `'ribbed'`, lungo → `'mug'`, latte and cappuccino → `'latte'` or `'glass'` |

### Which drink?

A nod to the waiting time: **espresso** for a short wait, **lungo** for a long one, **cappuccino / latte** for several steps (the layers visibly rise).

### Behaviour

| Question | Recommendation |
|---|---|
| Known duration? | Yes → `setProgress()` (the time left shows by itself; `timeLeft: false` hides it); no → keep indeterminate (the glass never looks finished too early) |
| Many requests across the app? | `CoffeeLoader.watchFetch()` once at startup instead of a loader per call |
| Which messages? | Funny ones for a general audience; `messages: 'litha'` on a Litha Espresso site or for the partner demo |
| Under 400 ms of waiting? | Show nothing: a flashing loader hurts more than it helps |
| Should users be able to cancel? | `cancelable: true` and listen to the `cancel` event to abort your request |
| Auto-close? | Keep `autoClose: true`; `false` only if the result must be read before going on |
| Sound? | Keep it off (default); turn it on only after a user gesture, never on page load |
| Motion? | Never force motion: `reducedMotion: 'auto'` follows the system setting |

### Accessibility: what is left to you

- Give a `title` that says **what** is loading ("Sending your order"), not just "Loading".
- On errors, give `fail()` a useful message ("The server is not answering, try again").
- Don't run two loaders at once: reuse the same instance.

## 6. Troubleshooting

| Problem | Fix |
|---|---|
| Nothing shows | Call `start()` once `document.body` exists (not in the `<head>` without `defer`) |
| Server-side rendering | Create the loader on the client only; the constructor does not touch the DOM, `start()` does |
| Your CSP blocks the styles | Allow `style-src 'unsafe-inline'`, or serve the page with a CSP that permits Shadow DOM stylesheets |
| The logo does not show | The URL must be `https`, relative or `data:image`; others are ignored for safety |
| 3D version stays 2D | No WebGL, `machine: 'classic'`, `scene: 'closeup'`, or models not found: check `assetsUrl` and the console |
