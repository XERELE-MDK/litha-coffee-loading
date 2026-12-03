import { DRINKS, layerHeights } from './drinks.js'

// "classic" machine (v1.1): the green Litha machine seen from the front, with a pressure gauge,
// pouring into a side-view glass. It keeps its own glass shapes and its own green colours.
const CLASSIC_GLASSES = {
  espresso: { x: 78, y: 186, width: 44, height: 40, handle: false },
  lungo: { x: 75, y: 174, width: 50, height: 52, handle: false },
  cappuccino: { x: 70, y: 178, width: 58, height: 48, handle: true },
  latte: { x: 77, y: 170, width: 46, height: 56, handle: false },
}


const escapeXml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

// Pressure gauge: centre, radius, and needle sweep from -120° (empty) to +120° (full).
const GAUGE = { cx: 134, cy: 94, r: 15, sweep: 120 }
const WAVE_PERIOD = 12 // SVG units; the CSS animation moves the wave by exactly one period

const polar = (deg, radius) => {
  const rad = (deg * Math.PI) / 180
  return [GAUGE.cx + radius * Math.sin(rad), GAUGE.cy - radius * Math.cos(rad)].map((n) => n.toFixed(2))
}

function gaugeSvg() {
  const ticks = [-120, -60, 0, 60, 120]
    .map((a) => {
      const [x1, y1] = polar(a, GAUGE.r - 2)
      const [x2, y2] = polar(a, GAUGE.r - 5)
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`
    })
    .join('')
  const [zx1, zy1] = polar(70, GAUGE.r - 3.5)
  const [zx2, zy2] = polar(120, GAUGE.r - 3.5)
  return `<g class="lcl-gauge">
    <circle cx="${GAUGE.cx}" cy="${GAUGE.cy}" r="${GAUGE.r}" fill="var(--lcl-cream)" stroke="var(--lcl-chrome)" stroke-width="3"/>
    <path d="M${zx1} ${zy1} A${GAUGE.r - 3.5} ${GAUGE.r - 3.5} 0 0 1 ${zx2} ${zy2}" fill="none" stroke="var(--lcl-crema)" stroke-width="3"/>
    <g stroke="var(--lcl-muted)" stroke-width="1.2" stroke-linecap="round">${ticks}</g>
    <line data-needle x1="${GAUGE.cx}" y1="${GAUGE.cy + 3}" x2="${GAUGE.cx}" y2="${GAUGE.cy - GAUGE.r + 4}" stroke="var(--lcl-handle)" stroke-width="2" stroke-linecap="round" transform="rotate(-${GAUGE.sweep} ${GAUGE.cx} ${GAUGE.cy})"/>
    <circle cx="${GAUGE.cx}" cy="${GAUGE.cy}" r="2.6" fill="var(--lcl-handle)"/>
  </g>`
}

function wavePath(inner) {
  const start = inner.x - WAVE_PERIOD
  const end = inner.x + inner.width + WAVE_PERIOD
  let d = `M${start} 0`
  for (let x = start; x < end; x += WAVE_PERIOD) d += ' q3 -2.2 6 0 q3 2.2 6 0'
  return `${d} L${end} 4 L${start} 4 Z`
}

// Seen in perspective at the rim when a milk drink is ready: foam with a cocoa heart.
function latteArtSvg(glass, inner) {
  const cx = glass.x + glass.width / 2
  const cy = inner.y + 2
  return `<g class="lcl-art">
    <ellipse cx="${cx}" cy="${cy}" rx="${inner.width / 2}" ry="4" fill="var(--lcl-foam)" stroke="var(--lcl-milk)" stroke-width="1"/>
    <path transform="translate(${cx} ${cy})" fill="var(--lcl-crema)" d="M0 2.2C-4 -.5 -5 -3 -2.6 -3.4C-1.2 -3.6 -.3 -2.6 0 -1.8C.3 -2.6 1.2 -3.6 2.6 -3.4C5 -3 4 -.5 0 2.2Z"/>
  </g>`
}

export function classicSvg({ drink, brand, uid }) {
  const glass = CLASSIC_GLASSES[drink]
  const { layers } = DRINKS[drink]
  const inner = { x: glass.x + 3, y: glass.y + 2, width: glass.width - 6, height: glass.height - 5 }
  const clipId = `lcl-clip-${uid}`
  const gradId = `lcl-grad-${uid}`
  const top = glass.y - 3
  const [line1, line2] = brand ? String(brand).split('\n') : []
  const hasFoam = layers.some((l) => l.color === 'foam')

  const handle = glass.handle
    ? `<path d="M${glass.x + glass.width} ${glass.y + 12} h8 a10 10 0 0 1 0 22 h-8" class="lcl-glass-edge" fill="none" stroke-width="4"/>`
    : ''

  const layerRects = layers
    .map((l, i) => {
      const fill = l.color === 'coffee' ? `url(#${gradId})` : `var(--lcl-${l.color})`
      return `<rect data-layer="${i}" x="${inner.x}" y="${inner.y + inner.height}" width="${inner.width}" height="0" fill="${fill}"/>`
    })
    .join('')

  const steam = [0, 1, 2]
    .map((i) => {
      const x = glass.x + glass.width / 2 - 12 + i * 12
      return `<path class="lcl-steam" style="animation-delay:${i * 0.45}s" d="M${x} ${top} q-4 -5 0 -10 q4 -5 0 -10" fill="none" stroke-width="2.5" stroke-linecap="round"/>`
    })
    .join('')

  return `<svg class="lcl-machine" viewBox="0 0 200 260" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="${clipId}"><rect x="${inner.x}" y="${inner.y}" width="${inner.width}" height="${inner.height}" rx="4"/></clipPath>
    <linearGradient id="${gradId}" gradientUnits="userSpaceOnUse" x1="0" y1="${inner.y}" x2="0" y2="${inner.y + inner.height}">
      <stop offset="0" style="stop-color:var(--lcl-coffee)"/><stop offset="1" style="stop-color:var(--lcl-coffee-deep)"/>
    </linearGradient>
  </defs>
  <rect x="30" y="120" width="24" height="120" fill="var(--lcl-classic-body)"/>
  <rect x="40" y="4" width="120" height="14" rx="7" fill="var(--lcl-classic-body-dark)"/>
  <rect x="30" y="12" width="140" height="118" rx="18" fill="var(--lcl-classic-body)"/>
  ${line1 ? `<text x="70" y="52" text-anchor="middle" class="lcl-classic-brand">${escapeXml(line1)}</text>` : ''}
  ${line2 ? `<text x="70" y="64" text-anchor="middle" class="lcl-classic-brand-sub">${escapeXml(line2)}</text>` : ''}
  <rect x="110" y="30" width="48" height="28" rx="6" fill="var(--lcl-screen)"/>
  <text x="134" y="49" text-anchor="middle" class="lcl-screen-text" data-screen>☕</text>
  <circle cx="52" cy="94" r="6" fill="var(--lcl-brand-text)"/>
  <circle class="lcl-led" cx="74" cy="94" r="6" fill="var(--lcl-accent-light)"/>
  ${gaugeSvg()}
  <rect x="82" y="116" width="36" height="16" rx="3" fill="var(--lcl-chrome)"/>
  <rect x="68" y="132" width="64" height="9" rx="4" fill="var(--lcl-handle)"/>
  <rect x="130" y="133" width="42" height="7" rx="3.5" fill="var(--lcl-handle)"/>
  <rect x="87" y="140" width="7" height="7" rx="1" fill="var(--lcl-chrome)"/>
  <rect x="106" y="140" width="7" height="7" rx="1" fill="var(--lcl-chrome)"/>
  <g class="lcl-stream">
    <line data-stream x1="90.5" y1="147" x2="90.5" y2="${glass.y + glass.height - 4}" stroke="var(--lcl-coffee)" stroke-width="3" stroke-dasharray="14 3" stroke-linecap="round"/>
    <line data-stream x1="109.5" y1="147" x2="109.5" y2="${glass.y + glass.height - 4}" stroke="var(--lcl-coffee)" stroke-width="3" stroke-dasharray="14 3" stroke-linecap="round"/>
  </g>
  <g class="lcl-drops" fill="var(--lcl-coffee)">
    <circle class="lcl-drop" cx="90.5" cy="150" r="1.9"/>
    <circle class="lcl-drop" cx="109.5" cy="150" r="1.9" style="animation-delay:.3s"/>
  </g>
  <rect x="40" y="228" width="120" height="10" rx="4" fill="var(--lcl-classic-body-dark)"/>
  <rect x="30" y="236" width="140" height="16" rx="7" fill="var(--lcl-classic-body)"/>
  <g class="lcl-spill" fill="var(--lcl-coffee)">
    <path d="M52 229 q10 -4 22 -2 q14 -3 26 0 q16 -3 30 1 q12 -1 18 3 q-2 4 -14 4 q-20 2 -40 0 q-24 2 -40 -1 q-6 -2 -2 -5z"/>
    <path d="M150 232 q4 6 1 14 q-3 2 -4 -2 q-1 -6 1 -12z"/>
    <path d="M58 233 q-3 7 -1 12 q3 2 4 -2 q0 -6 -1 -10z"/>
  </g>
  <rect x="${glass.x}" y="${glass.y}" width="${glass.width}" height="${glass.height}" rx="6" fill="var(--lcl-glass)"/>
  <g clip-path="url(#${clipId})">
    ${layerRects}
    <g data-wave-pos transform="translate(0 ${inner.y + inner.height})"><path class="lcl-wave" data-wave d="${wavePath(inner)}" fill="var(--lcl-coffee)"/></g>
  </g>
  <rect x="${inner.x + 3}" y="${inner.y + 3}" width="3" height="${inner.height - 8}" rx="1.5" fill="#fff" opacity="0.35"/>
  ${hasFoam ? latteArtSvg(glass, inner) : ''}
  <rect x="${glass.x}" y="${glass.y}" width="${glass.width}" height="${glass.height}" rx="6" fill="none" class="lcl-glass-edge" stroke-width="2.5"/>
  ${handle}
  <g class="lcl-steam-group">${steam}</g>
</svg>`
}

/** Positions the layers, the wavy surface, the streams and the falling drops for the given heights. */
function placeLayers(svg, drink, heights) {
  const glass = CLASSIC_GLASSES[drink]
  const { layers } = DRINKS[drink]
  const bottom = glass.y + 2 + (glass.height - 5)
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
  // The coffee streams stop at the surface of the drink, not at the bottom of the glass.
  svg.querySelectorAll('[data-stream]').forEach((line) => line.setAttribute('y2', String(Math.max(150, y))))
  svg.style.setProperty('--lcl-fall', `${Math.max(0, y - 152)}px`)
}

/** Turns the gauge needle: level 0 → -120°, level 1 → +120°, plus an optional wobble in degrees. */
function setGauge(svg, level, wobble = 0) {
  const needle = svg.querySelector('[data-needle]')
  if (!needle) return
  const angle = -GAUGE.sweep + 2 * GAUGE.sweep * Math.min(1, Math.max(0, level)) + wobble
  needle.setAttribute('transform', `rotate(${angle.toFixed(2)} ${GAUGE.cx} ${GAUGE.cy})`)
}


/** Fills the classic glass for a level 0-1 and turns the gauge needle (wobble in degrees while pouring). */
export function placeClassic(svg, drink, level, wobble = 0) {
  const glass = CLASSIC_GLASSES[drink]
  placeLayers(svg, drink, layerHeights(DRINKS[drink].layers, level, glass.height - 5))
  setGauge(svg, level, wobble)
}
