import { DRINKS, layerHeights } from './drinks.js'

// Front view of a modern bean-to-cup machine (anthracite body, control panel with a screen, central
// spout) pouring into a double-wall glass on a steel drip grate. 200 × 260 viewBox.
// Colours come from CSS custom properties (see styles.js), so a theme only changes CSS.

const escapeXml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

// Outer shape of each glass; the liquid lives in the inner wall (double-wall glass, thick bottom).
export const GLASSES = {
  espresso: { x: 80, y: 168, w: 40, h: 44, handle: false },
  lungo: { x: 77, y: 156, w: 46, h: 56, handle: true },
  cappuccino: { x: 72, y: 162, w: 56, h: 50, handle: true },
  latte: { x: 79, y: 146, w: 42, h: 66, handle: true },
}
const innerOf = (g) => ({ x: g.x + 4, y: g.y + 3, width: g.w - 8, height: g.h - 12 })
const NOZZLES = [95.5, 104.5]
const NOZZLE_Y = 120
const SCREEN_BAR = { x: 85, y: 53, width: 30 }
const WAVE_PERIOD = 12 // SVG units; the CSS animation moves the wave by exactly one period

function wavePath(inner) {
  const start = inner.x - WAVE_PERIOD
  const end = inner.x + inner.width + WAVE_PERIOD
  let d = `M${start} 0`
  for (let x = start; x < end; x += WAVE_PERIOD) d += ' q3 -2.2 6 0 q3 2.2 6 0'
  return `${d} L${end} 4 L${start} 4 Z`
}

const button = (x, y, w = 12, h = 10, glyph = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="var(--lcl-machine)" stroke="#fff" stroke-opacity=".08"/>${glyph}`

// A tiny cup pictogram for the drink buttons.
const cupGlyph = (x, y) =>
  `<path d="M${x + 3.5} ${y + 3.5} h5 v2.6 a2.5 2.5 0 0 1 -5 0z M${x + 8.5} ${y + 4.3} h1 a1 1 0 0 1 0 2 h-1" fill="none" stroke="var(--lcl-brand-text)" stroke-opacity=".75" stroke-width=".8"/>`

export function machineSvg({ drink, brand, uid }) {
  const g = GLASSES[drink]
  const inner = innerOf(g)
  const { layers } = DRINKS[drink]
  const id = (name) => `lcl-${name}-${uid}`
  const brandLine = brand ? String(brand).split('\n').filter(Boolean).join(' ') : ''
  const hasFoam = layers.some((l) => l.color === 'foam')
  const cx = g.x + g.w / 2

  const layerRects = layers
    .map((l, i) => {
      const fill = l.color === 'coffee' ? `url(#${id('coffee')})` : `var(--lcl-${l.color})`
      return `<rect data-layer="${i}" x="${inner.x}" y="${inner.y + inner.height}" width="${inner.width}" height="0" fill="${fill}"/>`
    })
    .join('')

  const handle = g.handle
    ? `<path d="M${g.x + g.w - 1} ${g.y + 10} h7 a11 11 0 0 1 0 22 h-7" fill="none" stroke="var(--lcl-glass-edge)" stroke-width="3.2"/>
       <path d="M${g.x + g.w - 1} ${g.y + 13} h6 a8 8 0 0 1 0 16 h-6" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1"/>`
    : ''

  const steam = [-14, -7, 0, 7, 14]
    .map((dx, i) => {
      const h = 11 + (i % 2) * 5
      return `<path class="lcl-steam" style="animation-delay:${(i * 0.37).toFixed(2)}s" d="M${cx + dx} ${g.y - 3} q-4 -${h / 2} 0 -${h} q4 -${h / 2} 0 -${h}" fill="none" stroke-width="${i % 2 ? 2 : 2.6}" stroke-linecap="round"/>`
    })
    .join('')

  const streams = NOZZLES.map(
    (x) => `<line data-stream x1="${x}" y1="${NOZZLE_Y}" x2="${x}" y2="${inner.y + inner.height}" stroke="var(--lcl-crema)" stroke-width="2.8" stroke-dasharray="15 3" stroke-linecap="round"/>`,
  ).join('')

  const drops = NOZZLES.map(
    (x, i) => `<circle class="lcl-drop" cx="${x}" cy="${NOZZLE_Y + 2}" r="1.8"${i ? ' style="animation-delay:.3s"' : ''}/>`,
  ).join('')

  const slots = Array.from({ length: 13 }, (_, i) => `<rect x="${42 + i * 9}" y="213.5" width="5" height="3" rx="1"/>`).join('')

  return `<svg class="lcl-machine" viewBox="0 0 200 260" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id('body')}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" style="stop-color:var(--lcl-machine-dark)"/><stop offset=".22" style="stop-color:var(--lcl-machine)"/>
      <stop offset=".6" style="stop-color:var(--lcl-machine)"/><stop offset="1" style="stop-color:var(--lcl-machine-dark)"/>
    </linearGradient>
    <linearGradient id="${id('niche')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style="stop-color:var(--lcl-panel)"/><stop offset=".35" style="stop-color:var(--lcl-machine-dark)"/>
      <stop offset="1" style="stop-color:var(--lcl-machine-dark)"/>
    </linearGradient>
    <linearGradient id="${id('gloss')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id('tray')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style="stop-color:var(--lcl-machine)"/><stop offset="1" style="stop-color:var(--lcl-panel)"/>
    </linearGradient>
    <linearGradient id="${id('coffee')}" gradientUnits="userSpaceOnUse" x1="0" y1="${inner.y}" x2="0" y2="${inner.y + inner.height}">
      <stop offset="0" style="stop-color:var(--lcl-coffee)"/><stop offset="1" style="stop-color:var(--lcl-coffee-deep)"/>
    </linearGradient>
    <linearGradient id="${id('fade')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="${id('refl-mask')}"><rect x="0" y="${g.y + g.h}" width="200" height="22" fill="url(#${id('fade')})"/></mask>
    <radialGradient id="${id('light')}" cx=".5" cy=".45" r=".55">
      <stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <filter id="${id('blur')}" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <clipPath id="${id('inner')}"><rect x="${inner.x}" y="${inner.y}" width="${inner.width}" height="${inner.height}" rx="5"/></clipPath>
  </defs>

  <ellipse cx="100" cy="251" rx="80" ry="6" fill="#000" opacity=".35" filter="url(#${id('blur')})"/>
  <rect x="24" y="4" width="152" height="242" rx="16" fill="url(#${id('body')})"/>
  <rect x="24" y="4" width="152" height="242" rx="16" fill="url(#${id('gloss')})"/>
  <rect x="33" y="9" width="9" height="228" rx="4.5" fill="#fff" opacity=".07"/>
  <path d="M40 4.6 H160" stroke="#fff" stroke-opacity=".25" stroke-width="1.2"/>
  ${brandLine ? `<text x="100" y="17" text-anchor="middle" class="lcl-brand">${escapeXml(brandLine)}</text>` : ''}

  <rect x="38" y="23" width="124" height="62" rx="9" fill="var(--lcl-panel)"/>
  <rect x="38" y="23" width="124" height="62" rx="9" fill="url(#${id('gloss')})"/>
  <rect x="80" y="31" width="40" height="29" rx="4" fill="var(--lcl-screen)" stroke="var(--lcl-accent-light)" stroke-opacity=".35" stroke-width=".8"/>
  <text x="100" y="47.5" text-anchor="middle" class="lcl-screen-text" data-screen>☕</text>
  <rect x="${SCREEN_BAR.x}" y="${SCREEN_BAR.y}" width="${SCREEN_BAR.width}" height="2.6" rx="1.3" fill="#fff" opacity=".14"/>
  <rect data-screen-bar x="${SCREEN_BAR.x}" y="${SCREEN_BAR.y}" width="0" height="2.6" rx="1.3" fill="var(--lcl-accent-light)"/>
  ${button(47, 31, 13, 11, cupGlyph(47.5, 31.5))}${button(47, 46, 13, 11, cupGlyph(47.5, 46.5))}
  ${button(140, 31, 13, 11, cupGlyph(140.5, 31.5))}${button(140, 46, 13, 11, cupGlyph(140.5, 46.5))}
  ${button(64, 67, 14, 10)}${button(122, 67, 14, 10)}
  <rect x="88" y="67" width="24" height="10" rx="2.5" fill="var(--lcl-machine)"/>
  <circle class="lcl-led" cx="100" cy="72" r="2.2" fill="var(--lcl-accent-light)"/>

  <rect x="40" y="92" width="120" height="126" rx="9" fill="url(#${id('niche')})"/>
  <rect x="40" y="92" width="120" height="126" rx="9" fill="url(#${id('light')})"/>
  <rect x="40" y="92" width="120" height="10" rx="5" fill="#000" opacity=".25"/>
  <path d="M84 92 h32 v16 a6 6 0 0 1 -6 6 h-20 a6 6 0 0 1 -6 -6z" fill="var(--lcl-panel)"/>
  <path d="M86 93 h28" stroke="#fff" stroke-opacity=".12" stroke-width="1"/>
  <rect x="${NOZZLES[0] - 2.5}" y="112" width="5" height="8.5" rx="1.6" fill="var(--lcl-chrome)"/>
  <rect x="${NOZZLES[1] - 2.5}" y="112" width="5" height="8.5" rx="1.6" fill="var(--lcl-chrome)"/>

  <rect x="36" y="212" width="128" height="7" rx="2" fill="var(--lcl-chrome)"/>
  <g fill="var(--lcl-panel)" opacity=".7">${slots}</g>
  <rect x="34" y="219" width="132" height="17" rx="5" fill="url(#${id('tray')})"/>
  <path d="M38 220 H162" stroke="#fff" stroke-opacity=".22" stroke-width="1"/>
  <ellipse cx="${cx}" cy="${g.y + g.h}" rx="${g.w / 2 + 3}" ry="3.2" fill="#000" opacity=".55" filter="url(#${id('blur')})"/>

  <g class="lcl-stream">${streams}</g>
  <g class="lcl-drops" fill="var(--lcl-crema)">${drops}</g>

  <g mask="url(#${id('refl-mask')})" transform="translate(0 ${2 * (g.y + g.h)}) scale(1 -1)" opacity=".8">
    <rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="7" fill="var(--lcl-glass)" stroke="var(--lcl-glass-edge)"/>
  </g>
  <rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="7" fill="var(--lcl-glass)"/>
  <g clip-path="url(#${id('inner')})">
    ${layerRects}
    <g data-wave-pos transform="translate(0 ${inner.y + inner.height})"><path class="lcl-wave" data-wave d="${wavePath(inner)}" fill="var(--lcl-coffee)"/></g>
  </g>
  <rect x="${inner.x}" y="${inner.y}" width="${inner.width}" height="${inner.height}" rx="5" fill="none" stroke="var(--lcl-glass-edge)" stroke-opacity=".55" stroke-width="1"/>
  ${hasFoam ? `<g class="lcl-art"><ellipse cx="${cx}" cy="${inner.y + 2}" rx="${inner.width / 2}" ry="3.6" fill="var(--lcl-foam)" stroke="var(--lcl-milk)" stroke-width=".8"/>
    <path transform="translate(${cx} ${inner.y + 2})" fill="var(--lcl-crema)" d="M0 2.2C-4 -.5 -5 -3 -2.6 -3.4C-1.2 -3.6 -.3 -2.6 0 -1.8C.3 -2.6 1.2 -3.6 2.6 -3.4C5 -3 4 -.5 0 2.2Z"/></g>` : ''}
  <rect x="${g.x + 4}" y="${g.y + 4}" width="3.4" height="${g.h - 14}" rx="1.7" fill="#fff" opacity=".45"/>
  <rect x="${g.x + g.w - 7}" y="${g.y + 6}" width="1.6" height="${g.h - 20}" rx=".8" fill="#fff" opacity=".22"/>
  <rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="7" fill="none" stroke="var(--lcl-glass-edge)" stroke-width="2"/>
  ${handle}

  <g class="lcl-spill" fill="var(--lcl-coffee)">
    <ellipse cx="${cx}" cy="216" rx="${g.w / 2 + 16}" ry="3.4"/>
    <path d="M${g.x + 6} ${g.y + 1} q-3 8 -2 20 q0 14 -3 ${g.h - 22} h4 q-1 -14 1 -24 q2 -10 0 -16z"/>
  </g>
  <g class="lcl-steam-group">${steam}</g>
</svg>`
}

/** Positions the layers, the wavy surface, the streams, the drops and the screen bar for a fill level 0-1. */
export function placeMachine(svg, drink, level) {
  const g = GLASSES[drink]
  const inner = innerOf(g)
  const { layers } = DRINKS[drink]
  const heights = layerHeights(layers, level, inner.height)
  const bottom = inner.y + inner.height
  let y = bottom
  let topColor = null
  heights.forEach((h, i) => {
    const rect = svg.querySelector(`[data-layer="${i}"]`)
    if (!rect) return
    y -= h
    rect.setAttribute('y', String(y))
    rect.setAttribute('height', String(h))
    if (h > 0.01) topColor = layers[i].color
  })
  const wavePos = svg.querySelector('[data-wave-pos]')
  const wave = svg.querySelector('[data-wave]')
  if (wavePos && wave) {
    wavePos.setAttribute('transform', `translate(0 ${y})`)
    wave.setAttribute('fill', `var(--lcl-${topColor ?? 'coffee'})`)
    wave.style.display = bottom - y > 1.5 ? '' : 'none'
  }
  // The streams fall from the nozzles right down to the surface of the drink.
  svg.querySelectorAll('[data-stream]').forEach((line) => line.setAttribute('y2', String(Math.max(NOZZLE_Y + 4, y))))
  svg.style.setProperty('--lcl-fall', `${Math.max(0, y - NOZZLE_Y - 2)}px`)
  const bar = svg.querySelector('[data-screen-bar]')
  if (bar) bar.setAttribute('width', (SCREEN_BAR.width * Math.min(1, Math.max(0, level))).toFixed(2))
}

export { WAVE_PERIOD }
