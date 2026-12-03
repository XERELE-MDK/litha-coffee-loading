// Development tool: renders static SVG frames of the loader (no browser needed), for visual reviews.
//   node scripts/preview.mjs [outDir] [frames]
// frames: comma-separated "scene/machine/cup/drink/level/state", e.g. "machine/silver/mug/latte/0.6/loading".
// Convert with any SVG renderer, e.g.  for f in previews/*.svg; do rsvg-convert "$f" -o "${f%.svg}.png"; done
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true })
for (const k of ['window', 'document', 'HTMLElement', 'customElements', 'CustomEvent', 'Event']) {
  globalThis[k] = k === 'window' ? dom.window : dom.window[k]
}
const { CoffeeLoader } = await import('../src/loader.js')
const { THEME, DARK_THEME } = await import('../src/styles.js')

const out = process.argv[2] ?? 'previews'
const spec =
  process.argv[3] ??
  ['modern', 'silver']
    .flatMap((m) => ['glass', 'ribbed', 'mug', 'cup', 'latte'].map((c) => `machine/${m}/${c}/cappuccino/0.65/loading`))
    .concat(['machine/classic/glass/espresso/0.6/loading', 'closeup/modern/glass/espresso/0.6/loading'])
    .join(',')
mkdirSync(out, { recursive: true })
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

for (const scheme of ['light', 'dark']) {
  const theme = { ...THEME, ...(scheme === 'dark' ? DARK_THEME : {}) }
  for (const item of spec.split(',')) {
    const [scene, machine, cup, drink, lv, state] = item.split('/')
    const level = Number(lv)
    const l = new CoffeeLoader({ scene, machine, cup, drink, locale: 'fr', reducedMotion: true, autoClose: false })
    l.start({ progress: level * 100 })
    if (state === 'ready') l.done()
    if (state === 'error') l.fail()
    l._level = level
    l._drawLevel()
    const svg = l._svg
    // Static version of the state-dependent CSS.
    const vis = (sel, on) => svg.querySelectorAll(sel).forEach((el) => el.setAttribute('visibility', on ? 'visible' : 'hidden'))
    vis('.lcl-stream', state === 'loading')
    vis('.lcl-steam-group', state !== 'error')
    svg.querySelectorAll('.lcl-steam').forEach((el) => el.setAttribute('opacity', state === 'ready' ? '0.8' : '0.45'))
    vis('.lcl-spill', state === 'error')
    vis('.lcl-drops', false)
    vis('.lcl-art', state === 'ready')
    const font = (size, weight, fill, extra = '') => `font-family="sans-serif" font-weight="${weight}" font-size="${size}" fill="${fill}" ${extra}`
    let markup = svg.outerHTML
      .replace(/var\(--lcl-([a-z-]+)\)/g, (_, name) => {
        const key = Object.keys(theme).find((k) => kebab(k) === name)
        return key ? theme[key] : '#f0f'
      })
      .replace(/class="lcl-machine[^"]*"/, 'xmlns="http://www.w3.org/2000/svg" width="400" height="520"')
      .replace(/class="lcl-brand" style="fill:([^"]*)"/g, (_, f) => font(7.5, 600, f, 'letter-spacing="2.2"'))
      .replace(/class="lcl-brand"/g, font(7.5, 600, theme.brandText, 'letter-spacing="2.2"'))
      .replace(/class="lcl-classic-brand"/g, font(15, 700, theme.brandText, 'letter-spacing="3"'))
      .replace(/class="lcl-classic-brand-sub"/g, font(7, 600, theme.accentLight, 'letter-spacing="2.4"'))
      .replace(/class="lcl-screen-text"/g, `font-family="monospace" font-weight="700" font-size="11" fill="${theme.screenText}"`)
      .replace(/class="lcl-badge-name"/g, `font-family="serif" font-style="italic" font-weight="700" font-size="10" fill="${theme.badgeText}"`)
      .replace(/class="lcl-badge-sub"/g, font(4.2, 700, theme.badgeText))
      .replace(/class="lcl-glass-edge"/g, `stroke="${theme.glassEdge}"`)
      .replace(/class="lcl-steam"/g, `stroke="${theme.steam}"`)
    markup = markup.replace(/(<svg[^>]*>)/, `$1<rect width="200" height="260" fill="${theme.background}"/>`)
    writeFileSync(join(out, `${scheme}-${scene}-${machine}-${cup}-${drink}-${lv}-${state}.svg`), markup)
    l.destroy()
  }
}
console.log(`SVG previews written to ${out}/`)
