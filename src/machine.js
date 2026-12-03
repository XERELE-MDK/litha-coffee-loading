import { DRINKS } from './drinks.js'

// SVG of a Litha-style espresso machine, in a 200 × 260 viewBox.
// Colours come from CSS custom properties (see styles.js), so a theme only changes CSS.

const escapeXml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export function machineSvg({ drink, brand, uid }) {
  const { glass, layers } = DRINKS[drink]
  const inner = { x: glass.x + 3, y: glass.y + 2, width: glass.width - 6, height: glass.height - 5 }
  const clipId = `lcl-clip-${uid}`
  const top = glass.y - 3
  const [line1, line2] = brand ? String(brand).split('\n') : []

  const handle = glass.handle
    ? `<path d="M${glass.x + glass.width} ${glass.y + 12} h8 a10 10 0 0 1 0 22 h-8" class="lcl-glass-edge" fill="none" stroke-width="4"/>`
    : ''

  const layerRects = layers
    .map((l, i) => `<rect data-layer="${i}" x="${inner.x}" y="${inner.y + inner.height}" width="${inner.width}" height="0" fill="var(--lcl-${l.color})"/>`)
    .join('')

  const steam = [0, 1, 2]
    .map((i) => {
      const x = glass.x + glass.width / 2 - 12 + i * 12
      return `<path class="lcl-steam" style="animation-delay:${i * 0.45}s" d="M${x} ${top} q-4 -5 0 -10 q4 -5 0 -10" fill="none" stroke-width="2.5" stroke-linecap="round"/>`
    })
    .join('')

  return `<svg class="lcl-machine" viewBox="0 0 200 260" aria-hidden="true" focusable="false">
  <defs><clipPath id="${clipId}"><rect x="${inner.x}" y="${inner.y}" width="${inner.width}" height="${inner.height}" rx="4"/></clipPath></defs>
  <rect x="30" y="120" width="24" height="120" fill="var(--lcl-machine)"/>
  <rect x="40" y="4" width="120" height="14" rx="7" fill="var(--lcl-machine-dark)"/>
  <rect x="30" y="12" width="140" height="118" rx="18" fill="var(--lcl-machine)"/>
  ${line1 ? `<text x="70" y="52" text-anchor="middle" class="lcl-brand">${escapeXml(line1)}</text>` : ''}
  ${line2 ? `<text x="70" y="64" text-anchor="middle" class="lcl-brand-sub">${escapeXml(line2)}</text>` : ''}
  <rect x="110" y="30" width="48" height="28" rx="6" fill="var(--lcl-screen)"/>
  <text x="134" y="49" text-anchor="middle" class="lcl-screen-text" data-screen>☕</text>
  <circle cx="52" cy="92" r="6" fill="var(--lcl-cream)"/>
  <circle class="lcl-led" cx="74" cy="92" r="6" fill="var(--lcl-accent-light)"/>
  <rect x="82" y="116" width="36" height="16" rx="3" fill="var(--lcl-chrome)"/>
  <rect x="68" y="132" width="64" height="9" rx="4" fill="var(--lcl-handle)"/>
  <rect x="130" y="133" width="42" height="7" rx="3.5" fill="var(--lcl-handle)"/>
  <rect x="87" y="140" width="7" height="7" rx="1" fill="var(--lcl-chrome)"/>
  <rect x="106" y="140" width="7" height="7" rx="1" fill="var(--lcl-chrome)"/>
  <g class="lcl-stream">
    <line data-stream x1="90.5" y1="147" x2="90.5" y2="${glass.y + glass.height - 4}" stroke="var(--lcl-coffee)" stroke-width="3" stroke-dasharray="14 3" stroke-linecap="round"/>
    <line data-stream x1="109.5" y1="147" x2="109.5" y2="${glass.y + glass.height - 4}" stroke="var(--lcl-coffee)" stroke-width="3" stroke-dasharray="14 3" stroke-linecap="round"/>
  </g>
  <rect x="40" y="228" width="120" height="10" rx="4" fill="var(--lcl-machine-dark)"/>
  <rect x="30" y="236" width="140" height="16" rx="7" fill="var(--lcl-machine)"/>
  <g class="lcl-spill" fill="var(--lcl-coffee)">
    <path d="M52 229 q10 -4 22 -2 q14 -3 26 0 q16 -3 30 1 q12 -1 18 3 q-2 4 -14 4 q-20 2 -40 0 q-24 2 -40 -1 q-6 -2 -2 -5z"/>
    <path d="M150 232 q4 6 1 14 q-3 2 -4 -2 q-1 -6 1 -12z"/>
    <path d="M58 233 q-3 7 -1 12 q3 2 4 -2 q0 -6 -1 -10z"/>
  </g>
  <rect x="${glass.x}" y="${glass.y}" width="${glass.width}" height="${glass.height}" rx="6" fill="var(--lcl-glass)"/>
  <g clip-path="url(#${clipId})">${layerRects}</g>
  <rect x="${inner.x + 3}" y="${inner.y + 3}" width="3" height="${inner.height - 8}" rx="1.5" fill="#fff" opacity="0.35"/>
  <rect x="${glass.x}" y="${glass.y}" width="${glass.width}" height="${glass.height}" rx="6" fill="none" class="lcl-glass-edge" stroke-width="2.5"/>
  ${handle}
  <g class="lcl-steam-group">${steam}</g>
</svg>`
}

/** Positions the layer rectangles for heights computed by layerHeights(). */
export function placeLayers(svg, drink, heights) {
  const { glass } = DRINKS[drink]
  const bottom = glass.y + 2 + (glass.height - 5)
  let y = bottom
  heights.forEach((h, i) => {
    const rect = svg.querySelector(`[data-layer="${i}"]`)
    if (!rect) return
    y -= h
    rect.setAttribute('y', String(y))
    rect.setAttribute('height', String(h))
  })
  // The coffee streams stop at the surface of the drink, not at the bottom of the glass.
  svg.querySelectorAll('[data-stream]').forEach((line) => line.setAttribute('y2', String(Math.max(150, y))))
}
