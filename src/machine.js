import { badgeSvg } from './closeup.js'
import { DRINKS, layerHeights } from './drinks.js'

// Front view of a bean-to-cup machine pouring into a cup, in a 200 × 260 viewBox.
// Two machine bodies ('modern' anthracite, 'silver') × five containers ('glass', 'ribbed', 'mug', 'cup', 'latte').
// Every cup stands on the drip grate at TRAY_Y and is centred under the two nozzles.
// Colours come from CSS custom properties (see styles.js), so a theme only changes CSS.

export const MACHINES = ['modern', 'silver', 'classic']
export const CUPS = ['glass', 'ribbed', 'mug', 'cup', 'latte']

const escapeXml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const TRAY_Y = 212
const CX = 100
const NOZZLES = [95.5, 104.5]
const BODY = {
  modern: { nozzleY: 120, bar: { x: 85, y: 53, width: 30 } },
  silver: { nozzleY: 132, bar: { x: 82, y: 49, width: 36 } },
}
const WAVE_PERIOD = 12 // SVG units; the CSS animation moves the wave by exactly one period

// Transparent glasses, seen from the side: the drink shows as layers. One shape per drink.
const GLASSES = {
  espresso: { x: 80, y: 168, w: 40, h: 44, handle: false },
  lungo: { x: 77, y: 156, w: 46, h: 56, handle: true },
  cappuccino: { x: 72, y: 162, w: 56, h: 50, handle: true },
  latte: { x: 79, y: 146, w: 42, h: 66, handle: true },
}
// Ribbed tumblers (no handle), a little smaller than the double-wall glasses.
const RIBBED = {
  espresso: { x: 82, y: 176, w: 36, h: 36 },
  lungo: { x: 79, y: 164, w: 42, h: 48 },
  cappuccino: { x: 77, y: 166, w: 46, h: 46 },
  latte: { x: 80, y: 154, w: 40, h: 58 },
}
// Opaque porcelain, seen slightly from above: the drink is an ellipse rising inside the mouth.
// rim: centre y and radii; bottom: y and half-width. An empty cup's surface sits just below the mouth
// (two inner radii down), so it rises into view progressively from the very start of the pour.
const PORCELAIN = {
  mug: { rimY: 160, rx: 23, ry: 6.8, bottomY: TRAY_Y - 1, bottomRx: 22, handle: 'mug' },
  cup: { rimY: 182, rx: 26, ry: 7, bottomY: 203, bottomRx: 12, handle: 'small', saucer: true },
  latte: { rimY: 164, rx: 25, ry: 7, bottomY: TRAY_Y - 1, bottomRx: 14, handle: 'small' },
}

const innerOf = (g) => ({ x: g.x + 4, y: g.y + 3, width: g.w - 8, height: g.h - 12 })
const ribbedInner = (g) => ({ x: g.x + 3, y: g.y + 2, width: g.w - 6, height: g.h - 7 })

function wavePath(inner) {
  const start = inner.x - WAVE_PERIOD
  const end = inner.x + inner.width + WAVE_PERIOD
  let d = `M${start} 0`
  for (let x = start; x < end; x += WAVE_PERIOD) d += ' q3 -2.2 6 0 q3 2.2 6 0'
  return `${d} L${end} 4 L${start} 4 Z`
}

const heartPath = (scale = 1) =>
  `<path fill="var(--lcl-crema)" transform="scale(${scale} ${scale * 0.55})" d="M0 2.2C-4 -.5 -5 -3 -2.6 -3.4C-1.2 -3.6 -.3 -2.6 0 -1.8C.3 -2.6 1.2 -3.6 2.6 -3.4C5 -3 4 -.5 0 2.2Z"/>`

const button = (x, y, w = 12, h = 10, glyph = '', fill = 'var(--lcl-machine)') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="${fill}" stroke="#fff" stroke-opacity=".08"/>${glyph}`

const cupGlyph = (x, y, color = 'var(--lcl-brand-text)') =>
  `<path d="M${x + 3.5} ${y + 3.5} h5 v2.6 a2.5 2.5 0 0 1 -5 0z M${x + 8.5} ${y + 4.3} h1 a1 1 0 0 1 0 2 h-1" fill="none" stroke="${color}" stroke-opacity=".8" stroke-width=".8"/>`

// ------------------------------------------------------------------ machine bodies (drawn behind the cup)

function modernBody(id, brandLine) {
  const { bar } = BODY.modern
  const slots = Array.from({ length: 13 }, (_, i) => `<rect x="${42 + i * 9}" y="213.5" width="5" height="3" rx="1"/>`).join('')
  return `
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
  <rect x="${bar.x}" y="${bar.y}" width="${bar.width}" height="2.6" rx="1.3" fill="#fff" opacity=".14"/>
  <rect data-screen-bar x="${bar.x}" y="${bar.y}" width="0" height="2.6" rx="1.3" fill="var(--lcl-accent-light)"/>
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
  <path d="M38 220 H162" stroke="#fff" stroke-opacity=".22" stroke-width="1"/>`
}

// Silver machine: brushed body, black glass touch screen, side dial, tall chrome spout column, black grille.
function silverBody(id, brandLine) {
  const { bar } = BODY.silver
  const tiles = [
    [44, 20], [44, 34], [140, 20], [140, 34],
  ].map(([x, y]) => `${button(x, y, 16, 11, cupGlyph(x + 1.5, y + 0.5, 'var(--lcl-steel)'), '#ffffff0d')}`).join('')
  const grille = Array.from({ length: 15 }, (_, i) => `<rect x="${40 + i * 8.2}" y="213.2" width="4.6" height="4.4" rx="1"/>`).join('')
  return `
  <ellipse cx="100" cy="251" rx="80" ry="6" fill="#000" opacity=".3" filter="url(#${id('blur')})"/>
  <rect x="24" y="4" width="152" height="242" rx="12" fill="url(#${id('silver')})"/>
  <rect x="24" y="4" width="152" height="242" rx="12" fill="url(#${id('gloss')})"/>
  <path d="M30 5 H170" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>
  <rect x="34" y="12" width="132" height="54" rx="6" fill="var(--lcl-panel)"/>
  <rect x="34" y="12" width="132" height="54" rx="6" fill="url(#${id('gloss')})"/>
  ${tiles}
  <text x="100" y="40" text-anchor="middle" class="lcl-screen-text" data-screen>☕</text>
  <rect x="${bar.x}" y="${bar.y}" width="${bar.width}" height="2.6" rx="1.3" fill="#fff" opacity=".14"/>
  <rect data-screen-bar x="${bar.x}" y="${bar.y}" width="0" height="2.6" rx="1.3" fill="var(--lcl-accent-light)"/>
  ${brandLine ? `<text x="100" y="76" text-anchor="middle" class="lcl-brand" style="fill:var(--lcl-steel-dark)">${escapeXml(brandLine)}</text>` : ''}
  <circle cx="166" cy="100" r="7.5" fill="url(#${id('silver')})" stroke="var(--lcl-steel-dark)" stroke-width="1.2"/>
  <path d="M166 94.5 v4" stroke="var(--lcl-steel-dark)" stroke-width="1.4" stroke-linecap="round"/>
  <rect x="40" y="82" width="120" height="136" rx="8" fill="url(#${id('niche')})"/>
  <rect x="40" y="82" width="120" height="136" rx="8" fill="url(#${id('light')})"/>
  <rect x="85" y="80" width="30" height="48" rx="7" fill="url(#${id('silver')})"/>
  <rect x="85" y="80" width="30" height="48" rx="7" fill="none" stroke="#fff" stroke-opacity=".35"/>
  <circle cx="100" cy="96" r="5.5" fill="var(--lcl-panel)"/>
  <circle class="lcl-led" cx="100" cy="96" r="3.2" fill="none" stroke="var(--lcl-accent-light)" stroke-width="1.2"/>
  <rect x="${NOZZLES[0] - 2.5}" y="124" width="5" height="8.5" rx="1.6" fill="var(--lcl-chrome)"/>
  <rect x="${NOZZLES[1] - 2.5}" y="124" width="5" height="8.5" rx="1.6" fill="var(--lcl-chrome)"/>
  <rect x="36" y="212" width="128" height="7" rx="2" fill="var(--lcl-panel)"/>
  <g fill="var(--lcl-steel-dark)" opacity=".8">${grille}</g>
  <rect x="34" y="219" width="132" height="17" rx="4" fill="url(#${id('silver')})"/>
  <path d="M38 220 H162" stroke="#fff" stroke-opacity=".6" stroke-width="1"/>`
}

// ------------------------------------------------------------------ containers

function glassCup({ id, drink, layers, streams, ribbed }) {
  const g = ribbed ? RIBBED[drink] : GLASSES[drink]
  const inner = ribbed ? ribbedInner(g) : innerOf(g)
  const cx = g.x + g.w / 2
  const hasFoam = layers.some((l) => l.color === 'foam')
  const layerRects = layers
    .map((l, i) => {
      const fill = l.color === 'coffee' ? `url(#${id('coffee')})` : `var(--lcl-${l.color})`
      return `<rect data-layer="${i}" x="${inner.x}" y="${inner.y + inner.height}" width="${inner.width}" height="0" fill="${fill}"/>`
    })
    .join('')
  const handle = !ribbed && g.handle
    ? `<path d="M${g.x + g.w - 1} ${g.y + 10} h7 a11 11 0 0 1 0 22 h-7" fill="none" stroke="var(--lcl-glass-edge)" stroke-width="3.2"/>
       <path d="M${g.x + g.w - 1} ${g.y + 13} h6 a8 8 0 0 1 0 16 h-6" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1"/>`
    : ''
  const ribs = ribbed
    ? `<g stroke="var(--lcl-glass-edge)" stroke-opacity=".45" stroke-width="1.1">${Array.from({ length: Math.floor((g.w - 6) / 4.5) }, (_, i) => `<line x1="${g.x + 4 + i * 4.5}" y1="${g.y + 4}" x2="${g.x + 4 + i * 4.5}" y2="${g.y + g.h - 3}"/>`).join('')}</g>`
    : ''
  const radius = ribbed ? 4 : 7
  return {
    top: g.y,
    cx,
    inner,
    markup: `
  <ellipse cx="${cx}" cy="${TRAY_Y}" rx="${g.w / 2 + 3}" ry="3.2" fill="#000" opacity=".55" filter="url(#${id('blur')})"/>
  <g class="lcl-stream">${streams}</g>
  <g mask="url(#${id('refl-mask')})" transform="translate(0 ${2 * TRAY_Y}) scale(1 -1)" opacity=".8">
    <rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="${radius}" fill="var(--lcl-glass)" stroke="var(--lcl-glass-edge)"/>
  </g>
  <rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="${radius}" fill="var(--lcl-glass)"/>
  <g clip-path="url(#${id('inner')})">
    ${layerRects}
    <g data-wave-pos transform="translate(0 ${inner.y + inner.height})"><path class="lcl-wave" data-wave d="${wavePath(inner)}" fill="var(--lcl-coffee)"/></g>
  </g>
  ${ribbed ? '' : `<rect x="${inner.x}" y="${inner.y}" width="${inner.width}" height="${inner.height}" rx="5" fill="none" stroke="var(--lcl-glass-edge)" stroke-opacity=".55" stroke-width="1"/>`}
  ${ribs}
  ${hasFoam ? `<g class="lcl-art"><ellipse cx="${cx}" cy="${inner.y + 2}" rx="${inner.width / 2}" ry="3.6" fill="var(--lcl-foam)" stroke="var(--lcl-milk)" stroke-width=".8"/><g transform="translate(${cx} ${inner.y + 2})">${heartPath(1.6)}</g></g>` : ''}
  <rect x="${g.x + 4}" y="${g.y + 4}" width="3.4" height="${g.h - 14}" rx="1.7" fill="#fff" opacity=".45"/>
  <rect x="${g.x + g.w - 7}" y="${g.y + 6}" width="1.6" height="${g.h - 20}" rx=".8" fill="#fff" opacity=".22"/>
  <rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="${radius}" fill="none" stroke="var(--lcl-glass-edge)" stroke-width="2"/>
  ${handle}
  <g class="lcl-spill" fill="var(--lcl-coffee)">
    <ellipse cx="${cx}" cy="216" rx="${g.w / 2 + 16}" ry="3.4"/>
    <path d="M${g.x + 6} ${g.y + 1} q-3 8 -2 20 q0 14 -3 ${g.h - 22} h4 q-1 -14 1 -24 q2 -10 0 -16z"/>
  </g>`,
    clip: `<clipPath id="${id('inner')}"><rect x="${inner.x}" y="${inner.y}" width="${inner.width}" height="${inner.height}" rx="${ribbed ? 3 : 5}"/></clipPath>`,
  }
}

function porcelainCup({ id, style, streams, brand, logo }) {
  const c = PORCELAIN[style]
  const innerRx = c.rx - 2.5
  const innerRy = c.ry - 1.1
  const left = CX - c.rx
  const right = CX + c.rx
  const body =
    style === 'mug'
      ? `M${left} ${c.rimY} V${c.bottomY - 5} Q${left} ${c.bottomY} ${left + 6} ${c.bottomY} H${right - 6} Q${right} ${c.bottomY} ${right} ${c.bottomY - 5} V${c.rimY} Z`
      : `M${left} ${c.rimY} C${left + 1} ${c.rimY + (c.bottomY - c.rimY) * 0.55} ${CX - c.bottomRx - 6} ${c.bottomY} ${CX - c.bottomRx} ${c.bottomY} H${CX + c.bottomRx} C${CX + c.bottomRx + 6} ${c.bottomY} ${right - 1} ${c.rimY + (c.bottomY - c.rimY) * 0.55} ${right} ${c.rimY} Z`
  const hy = c.rimY + (c.bottomY - c.rimY) * 0.18
  const handle =
    c.handle === 'mug'
      ? `<path d="M${right - 1} ${hy} c15 -2 17 26 0 28" fill="none" stroke="var(--lcl-porcelain-shade)" stroke-width="7" stroke-linecap="round"/>
         <path d="M${right - 1} ${hy} c13 -1 14 24 0 26" fill="none" stroke="var(--lcl-porcelain)" stroke-width="3.6" stroke-linecap="round"/>`
      : `<ellipse cx="${right + 5}" cy="${hy + 6}" rx="6.5" ry="6" fill="none" stroke="var(--lcl-porcelain-shade)" stroke-width="5"/>
         <ellipse cx="${right + 5}" cy="${hy + 6}" rx="6.5" ry="6" fill="none" stroke="var(--lcl-porcelain)" stroke-width="2.4"/>`
  const saucer = c.saucer
    ? `<ellipse cx="${CX}" cy="${TRAY_Y - 3}" rx="38" ry="6.5" fill="var(--lcl-porcelain-shade)"/>
       <ellipse cx="${CX}" cy="${TRAY_Y - 4.5}" rx="36" ry="5.2" fill="var(--lcl-porcelain)"/>
       <ellipse cx="${CX}" cy="${TRAY_Y - 4.5}" rx="16" ry="2.6" fill="var(--lcl-porcelain-shade)" opacity=".7"/>`
    : ''
  const badgeY = c.rimY + (c.bottomY - c.rimY) * 0.3
  const badgeScale = style === 'cup' ? 0.42 : 0.55
  return {
    top: c.rimY - c.ry,
    cx: CX,
    porcelain: c,
    markup: `
  <ellipse cx="${CX}" cy="${TRAY_Y}" rx="${c.saucer ? 40 : c.bottomRx + 6}" ry="3.4" fill="#000" opacity=".5" filter="url(#${id('blur')})"/>
  ${saucer}
  ${handle}
  <path d="${body}" fill="url(#${id('porcelain')})"/>
  ${badgeSvg(brand, logo, CX - (30 * badgeScale) / 2, badgeY, badgeScale)}
  <ellipse cx="${CX}" cy="${c.rimY}" rx="${c.rx}" ry="${c.ry}" fill="var(--lcl-porcelain)"/>
  <ellipse cx="${CX}" cy="${c.rimY + 0.4}" rx="${innerRx}" ry="${innerRy}" fill="url(#${id('inner-wall')})"/>
  <g clip-path="url(#${id('mouth')})">
    <ellipse data-surface="coffee" class="lcl-surface" fill="url(#${id('crema')})" cx="${CX}" cy="${c.rimY + 2 * c.ry}" rx="${innerRx}" ry="${innerRy}" opacity="0"/>
    <ellipse data-surface="milk" class="lcl-surface" fill="var(--lcl-milk)" cx="${CX}" cy="${c.rimY + 2 * c.ry}" rx="${innerRx}" ry="${innerRy}" opacity="0"/>
    <ellipse data-surface="foam" class="lcl-surface" fill="var(--lcl-foam)" cx="${CX}" cy="${c.rimY + 2 * c.ry}" rx="${innerRx}" ry="${innerRy}" opacity="0"/>
    <g data-art-pos><g class="lcl-art">${heartPath(2.2)}</g></g>
  </g>
  <path d="M${left + 1.5} ${c.rimY - 1} A${c.rx} ${c.ry} 0 0 1 ${right - 1.5} ${c.rimY - 1}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.1"/>
  <g class="lcl-stream">${streams}</g>
  <g class="lcl-spill">
    <ellipse cx="${CX}" cy="216" rx="${c.rx + 14}" ry="3.4" fill="var(--lcl-coffee)"/>
    <path fill="var(--lcl-crema)" d="M${CX + 8} ${c.rimY + 3} q3 2 2 10 q-1 ${(c.bottomY - c.rimY) * 0.5} 1 ${(c.bottomY - c.rimY) * 0.7} q0 5 -2 7 q-3 0 -3 -3 q1 -6 0 -10 q-1 -12 0 -${(c.bottomY - c.rimY) * 0.55} q0 -3 2 -4z"/>
  </g>`,
    clip: `<clipPath id="${id('mouth')}"><ellipse cx="${CX}" cy="${c.rimY + 0.4}" rx="${innerRx}" ry="${innerRy}"/></clipPath>`,
  }
}

// ------------------------------------------------------------------ assembly

export function machineSvg({ drink, brand, uid, machine = 'modern', cup = 'glass', logo }) {
  const body = BODY[machine] ? machine : 'modern'
  const style = CUPS.includes(cup) ? cup : 'glass'
  const { layers } = DRINKS[drink]
  const id = (name) => `lcl-${name}-${uid}`
  const brandLine = brand ? String(brand).split('\n').filter(Boolean).join(' ') : ''
  const { nozzleY } = BODY[body]

  const glassy = style === 'glass' || style === 'ribbed'
  const streamColor = 'var(--lcl-crema)'
  const streams = NOZZLES.map(
    (x) => `<line data-stream x1="${x}" y1="${nozzleY}" x2="${x}" y2="${TRAY_Y - 6}" stroke="${streamColor}" stroke-width="2.8" stroke-dasharray="15 3" stroke-linecap="round"/>`,
  ).join('')
  const drops = NOZZLES.map(
    (x, i) => `<circle class="lcl-drop" cx="${x}" cy="${nozzleY + 2}" r="1.8"${i ? ' style="animation-delay:.3s"' : ''}/>`,
  ).join('')
  const container = glassy
    ? glassCup({ id, drink, layers, streams, ribbed: style === 'ribbed' })
    : porcelainCup({ id, style, streams, brand, logo })

  const steam = [-14, -7, 0, 7, 14]
    .map((dx, i) => {
      const h = 11 + (i % 2) * 5
      return `<path class="lcl-steam" style="animation-delay:${(i * 0.37).toFixed(2)}s" d="M${container.cx + dx} ${container.top - 3} q-4 -${h / 2} 0 -${h} q4 -${h / 2} 0 -${h}" fill="none" stroke-width="${i % 2 ? 2 : 2.6}" stroke-linecap="round"/>`
    })
    .join('')

  const innerTop = glassy ? container.inner.y : 0
  const innerBottom = glassy ? container.inner.y + container.inner.height : 1

  return `<svg class="lcl-machine" data-machine="${body}" data-cup="${style}" viewBox="0 0 200 260" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id('body')}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" style="stop-color:var(--lcl-machine-dark)"/><stop offset=".22" style="stop-color:var(--lcl-machine)"/>
      <stop offset=".6" style="stop-color:var(--lcl-machine)"/><stop offset="1" style="stop-color:var(--lcl-machine-dark)"/>
    </linearGradient>
    <linearGradient id="${id('silver')}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" style="stop-color:var(--lcl-steel-dark)"/><stop offset=".18" style="stop-color:var(--lcl-steel)"/>
      <stop offset=".45" style="stop-color:#f4f6f7"/><stop offset=".8" style="stop-color:var(--lcl-steel)"/>
      <stop offset="1" style="stop-color:var(--lcl-steel-dark)"/>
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
    <linearGradient id="${id('coffee')}" gradientUnits="userSpaceOnUse" x1="0" y1="${innerTop}" x2="0" y2="${innerBottom}">
      <stop offset="0" style="stop-color:var(--lcl-coffee)"/><stop offset="1" style="stop-color:var(--lcl-coffee-deep)"/>
    </linearGradient>
    <linearGradient id="${id('porcelain')}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" style="stop-color:var(--lcl-porcelain-shade)"/><stop offset=".38" style="stop-color:var(--lcl-porcelain)"/>
      <stop offset=".7" style="stop-color:var(--lcl-porcelain)"/><stop offset="1" style="stop-color:var(--lcl-porcelain-shade)"/>
    </linearGradient>
    <linearGradient id="${id('inner-wall')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style="stop-color:var(--lcl-porcelain-shade)"/><stop offset="1" style="stop-color:var(--lcl-porcelain)"/>
    </linearGradient>
    <radialGradient id="${id('crema')}" cx=".45" cy=".4" r=".65">
      <stop offset="0" style="stop-color:var(--lcl-crema-light)"/><stop offset=".55" style="stop-color:var(--lcl-crema)"/>
      <stop offset="1" style="stop-color:var(--lcl-coffee)"/>
    </radialGradient>
    <linearGradient id="${id('fade')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="${id('refl-mask')}"><rect x="0" y="${TRAY_Y}" width="200" height="22" fill="url(#${id('fade')})"/></mask>
    <radialGradient id="${id('light')}" cx=".5" cy=".45" r=".55">
      <stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <filter id="${id('blur')}" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="2.4"/></filter>
    ${container.clip}
  </defs>
  ${body === 'silver' ? silverBody(id, brandLine) : modernBody(id, brandLine)}
  <g class="lcl-drops" fill="var(--lcl-crema)">${drops}</g>
  ${container.markup}
  <g class="lcl-steam-group">${steam}</g>
</svg>`
}

/** Fills the container for a level 0-1 and moves the streams, drops and screen bar to match. */
export function placeMachine(svg, drink, level, machine = 'modern', cup = 'glass') {
  const body = BODY[machine] ? machine : 'modern'
  const style = CUPS.includes(cup) ? cup : 'glass'
  const { nozzleY, bar } = BODY[body]
  const { layers } = DRINKS[drink]
  const t = Math.min(1, Math.max(0, level))
  let surfaceY

  if (style === 'glass' || style === 'ribbed') {
    const g = style === 'ribbed' ? RIBBED[drink] : GLASSES[drink]
    const inner = style === 'ribbed' ? ribbedInner(g) : innerOf(g)
    const heights = layerHeights(layers, t, inner.height)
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
    surfaceY = y
  } else {
    // Porcelain: the surface ellipse rises inside the mouth; its colour is the drink's top layer.
    const c = PORCELAIN[style]
    let top = 'coffee'
    layerHeights(layers, t, 1).forEach((h, i) => {
      if (h > 0.001) top = layers[i].color
    })
    const kind = top === 'milk' || top === 'foam' ? top : 'coffee'
    const depth = 2 * (c.ry - 1.1)
    const cy = c.rimY + 0.4 + depth * (1 - t)
    const taper = style === 'mug' ? 1 : 0.72 + 0.28 * t
    svg.querySelectorAll('[data-surface]').forEach((el) => {
      el.setAttribute('cy', cy.toFixed(2))
      el.setAttribute('rx', ((c.rx - 2.5) * taper).toFixed(2))
      el.setAttribute('opacity', t < 0.01 ? '0' : el.getAttribute('data-surface') === kind ? '1' : '0')
    })
    const art = svg.querySelector('[data-art-pos]')
    if (art) {
      art.setAttribute('transform', `translate(${CX} ${cy.toFixed(2)})`)
      art.style.display = layers.some((l) => l.color === 'foam') ? '' : 'none'
    }
    // Streams disappear into the cup at the front edge of the mouth.
    surfaceY = Math.min(cy, c.rimY + c.ry - 2)
  }

  svg.querySelectorAll('[data-stream]').forEach((line) => line.setAttribute('y2', String(Math.max(nozzleY + 4, surfaceY))))
  svg.style.setProperty('--lcl-fall', `${Math.max(0, surfaceY - nozzleY - 2)}px`)
  const barEl = svg.querySelector('[data-screen-bar]')
  if (barEl) barEl.setAttribute('width', (bar.width * t).toFixed(2))
}

export { WAVE_PERIOD }
