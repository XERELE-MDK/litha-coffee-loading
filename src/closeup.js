import { DRINKS, layerHeights } from './drinks.js'

// Close-up scene, inspired by a barista photo: the portafilter pours two streams into a porcelain cup
// seen from slightly above, standing on a steel drip grate. "2.5D": gradients and perspective, no WebGL.
// Same 200 × 260 viewBox and the same class names as the machine scene, so the CSS states apply to both.

const CUP = { cx: 100, rimY: 150, rimRx: 46, rimRy: 14, innerRx: 41, innerRy: 11.5, depth: 27 }
const SPOUTS = [92, 108]
const SPOUT_Y = 70

const escapeXml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

/** Only http(s), relative paths and data:image URLs are accepted for the logo. */
export function safeLogoUrl(url) {
  if (!url || typeof url !== 'string') return null
  if (/^data:image\/(png|jpe?g|gif|webp|svg\+xml)[;,]/i.test(url)) return url
  try {
    const base = typeof location !== 'undefined' ? location.href : 'http://localhost/'
    const parsed = new URL(url, base)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? url : null
  } catch {
    return null
  }
}

/** Brand badge printed on porcelain: the logo image if given, otherwise a text badge. Placed at (x, y), 30 × 26 × scale. */
export function badgeSvg(brand, logo, x = 70, y = 166, scale = 1) {
  const safe = safeLogoUrl(logo)
  if (safe) return `<image x="${x}" y="${y}" width="${30 * scale}" height="${26 * scale}" preserveAspectRatio="xMidYMid meet" href="${escapeXml(safe)}"/>`
  if (!brand) return ''
  const [line1 = '', line2 = ''] = String(brand).split('\n')
  const name = line1.charAt(0) + line1.slice(1).toLowerCase()
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <rect width="30" height="26" rx="3" fill="var(--lcl-badge)"/>
    <text x="15" y="13" text-anchor="middle" class="lcl-badge-name">${escapeXml(name)}</text>
    ${line2 ? `<rect x="3.5" y="16" width="23" height="6.5" fill="none" stroke="var(--lcl-badge-text)" stroke-width=".6"/>
    <text x="15" y="21" text-anchor="middle" class="lcl-badge-sub">${escapeXml(line2.toUpperCase())}</text>` : ''}
  </g>`
}

export function closeupSvg({ uid, brand, logo }) {
  const id = (name) => `lcl-${name}-${uid}`
  const { cx, rimY, rimRx, rimRy, innerRx, innerRy } = CUP

  const grateSlats = [219, 225, 232, 240, 249, 259]
    .map((y, i) => `<line x1="${8 - i * 2}" y1="${y}" x2="${192 + i * 2}" y2="${y}"/>`)
    .join('')

  const steam = [-22, -11, 0, 11, 22]
    .map((dx, i) => {
      const x = cx + dx
      const h = 12 + (i % 2) * 5
      return `<path class="lcl-steam" style="animation-delay:${(i * 0.37).toFixed(2)}s" d="M${x} ${rimY - 10} q-5 -${h / 2} 0 -${h} q5 -${h / 2} 0 -${h}" fill="none" stroke-width="${i % 2 ? 2.2 : 3}" stroke-linecap="round"/>`
    })
    .join('')

  const streams = SPOUTS.map(
    (x) => `<line data-stream x1="${x}" y1="${SPOUT_Y}" x2="${x}" y2="${rimY + 20}" stroke="var(--lcl-crema)" stroke-width="3" stroke-dasharray="16 3" stroke-linecap="round"/>`,
  ).join('')

  const drops = SPOUTS.map(
    (x, i) => `<circle class="lcl-drop" cx="${x}" cy="${SPOUT_Y + 2}" r="1.9"${i ? ' style="animation-delay:.3s"' : ''}/>`,
  ).join('')

  return `<svg class="lcl-machine lcl-closeup" viewBox="0 0 200 260" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id('bg')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style="stop-color:var(--lcl-scene-top)"/><stop offset="1" style="stop-color:var(--lcl-scene-bottom)"/>
    </linearGradient>
    <linearGradient id="${id('steel')}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" style="stop-color:var(--lcl-steel-dark)"/><stop offset=".35" style="stop-color:var(--lcl-steel)"/>
      <stop offset=".55" style="stop-color:#fff"/><stop offset=".75" style="stop-color:var(--lcl-steel)"/>
      <stop offset="1" style="stop-color:var(--lcl-steel-dark)"/>
    </linearGradient>
    <linearGradient id="${id('basket')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style="stop-color:var(--lcl-steel)"/><stop offset=".6" style="stop-color:var(--lcl-steel-dark)"/>
      <stop offset="1" style="stop-color:var(--lcl-steel)"/>
    </linearGradient>
    <linearGradient id="${id('porcelain')}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" style="stop-color:var(--lcl-porcelain-shade)"/><stop offset=".38" style="stop-color:var(--lcl-porcelain)"/>
      <stop offset=".7" style="stop-color:var(--lcl-porcelain)"/><stop offset="1" style="stop-color:var(--lcl-porcelain-shade)"/>
    </linearGradient>
    <linearGradient id="${id('inner')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style="stop-color:var(--lcl-porcelain-shade)"/><stop offset="1" style="stop-color:var(--lcl-porcelain)"/>
    </linearGradient>
    <radialGradient id="${id('crema')}" cx=".45" cy=".4" r=".65">
      <stop offset="0" style="stop-color:var(--lcl-crema-light)"/><stop offset=".55" style="stop-color:var(--lcl-crema)"/>
      <stop offset="1" style="stop-color:var(--lcl-coffee)"/>
    </radialGradient>
    <linearGradient id="${id('grate')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style="stop-color:var(--lcl-steel-dark)"/><stop offset="1" style="stop-color:var(--lcl-steel)"/>
    </linearGradient>
    <clipPath id="${id('mouth')}"><ellipse cx="${cx}" cy="${rimY + 0.5}" rx="${innerRx}" ry="${innerRy}"/></clipPath>
    <clipPath id="${id('frame')}"><rect width="200" height="260" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#${id('frame')})">
  <rect width="200" height="260" fill="url(#${id('bg')})"/>
  <polygon points="10,212 190,212 204,262 -4,262" fill="url(#${id('grate')})"/>
  <g stroke="var(--lcl-scene-bottom)" stroke-width="1.6" opacity=".55">${grateSlats}</g>

  <rect x="38" y="-12" width="124" height="36" rx="6" fill="url(#${id('steel')})"/>
  <path d="M64 34 L6 66" stroke="var(--lcl-handle)" stroke-width="15" stroke-linecap="round"/>
  <path d="M62 30 L10 59" stroke="#fff" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/>
  <path d="M56 22 H144 Q144 50 120 55 H80 Q56 50 56 22 Z" fill="url(#${id('basket')})"/>
  <ellipse cx="100" cy="26" rx="40" ry="3" fill="#fff" opacity=".35"/>
  <rect x="86" y="53" width="28" height="10" rx="3" fill="url(#${id('steel')})"/>
  <rect x="89" y="61" width="6" height="9" rx="2" fill="url(#${id('steel')})"/>
  <rect x="105" y="61" width="6" height="9" rx="2" fill="url(#${id('steel')})"/>


  <ellipse cx="${cx + 4}" cy="219" rx="46" ry="8" fill="#000" opacity=".28"/>
  <ellipse class="lcl-spill" cx="96" cy="223" rx="34" ry="5.5" fill="var(--lcl-coffee)"/>
  <path d="M142 166 C176 160 178 200 140 202" fill="none" stroke="var(--lcl-porcelain-shade)" stroke-width="12" stroke-linecap="round"/>
  <path d="M142 166 C172 162 174 198 140 200" fill="none" stroke="var(--lcl-porcelain)" stroke-width="7" stroke-linecap="round"/>
  <path d="M${cx - rimRx} ${rimY} C${cx - rimRx + 1} 182 66 210 84 216 Q100 221 116 216 C134 210 ${cx + rimRx - 1} 182 ${cx + rimRx} ${rimY} Z" fill="url(#${id('porcelain')})"/>
  ${badgeSvg(brand, logo)}
  <path class="lcl-spill" fill="var(--lcl-crema)" d="M108 157 q4 2 3 14 q-1 22 2 36 q1 8 -1 13 q-4 1 -5 -3 q1 -8 0 -14 q-2 -20 -1 -42 q0 -4 2 -4z"/>
  <path class="lcl-spill" fill="var(--lcl-crema)" d="M126 154 q3 1 2 9 q0 8 1 12 q-2 3 -4 0 q0 -6 0 -12 q0 -8 1 -9z"/>
  <ellipse cx="${cx}" cy="${rimY}" rx="${rimRx}" ry="${rimRy}" fill="var(--lcl-porcelain)"/>
  <ellipse cx="${cx}" cy="${rimY + 0.5}" rx="${innerRx}" ry="${innerRy}" fill="url(#${id('inner')})"/>
  <g clip-path="url(#${id('mouth')})">
    <ellipse class="lcl-surface" data-surface="coffee" fill="url(#${id('crema')})" cx="${cx}" cy="${rimY + 40}" rx="30" ry="8" opacity="1"/>
    <ellipse class="lcl-surface" data-surface="milk" fill="var(--lcl-milk)" cx="${cx}" cy="${rimY + 40}" rx="30" ry="8" opacity="0"/>
    <ellipse class="lcl-surface" data-surface="foam" fill="var(--lcl-foam)" cx="${cx}" cy="${rimY + 40}" rx="30" ry="8" opacity="0"/>
    <g data-marble class="lcl-surface" opacity="0" fill="none" stroke="var(--lcl-crema-light)" stroke-linecap="round">
      <path d="M-14 -2 q8 -4 16 -1 q6 2 12 -1" stroke-width="1.6" opacity=".8"/>
      <path d="M-18 3 q10 3 20 0 q7 -2 14 1" stroke-width="1.2" opacity=".6"/>
    </g>
    <g data-art-pos><g class="lcl-art"><path fill="var(--lcl-crema)" transform="scale(2.4 1.1)" d="M0 2.2C-4 -.5 -5 -3 -2.6 -3.4C-1.2 -3.6 -.3 -2.6 0 -1.8C.3 -2.6 1.2 -3.6 2.6 -3.4C5 -3 4 -.5 0 2.2Z"/></g></g>
  </g>
  <path d="M${cx - rimRx + 2} ${rimY - 2} A${rimRx} ${rimRy} 0 0 1 ${cx + rimRx - 2} ${rimY - 2}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.4"/>
  <g class="lcl-stream">${streams}</g>
  <g class="lcl-drops" fill="var(--lcl-crema)">${drops}</g>
  <g class="lcl-steam-group">${steam}</g>
  </g>
</svg>`
}

/**
 * Seen from above, the drink is an ellipse that rises inside the cup and widens as the cup flares.
 * Its colour is the top layer of the drink (crema, milk or foam), with a cross-fade between them.
 */
export function placeCloseup(svg, drink, level) {
  const { layers } = DRINKS[drink]
  const t = Math.min(1, Math.max(0, level))
  let top = 'coffee'
  layerHeights(layers, t, 1).forEach((h, i) => {
    if (h > 0.001) top = layers[i].color
  })
  const kind = top === 'milk' || top === 'foam' ? top : 'coffee'
  const cy = CUP.rimY + 1 + CUP.depth * (1 - t)
  const rx = 30 + 10 * t
  const ry = 7.5 + 3.5 * t
  const empty = t < 0.01

  svg.querySelectorAll('[data-surface]').forEach((el) => {
    const isKind = el.getAttribute('data-surface') === kind
    if (el.tagName.toLowerCase() === 'ellipse') {
      el.setAttribute('cy', cy.toFixed(2))
      el.setAttribute('rx', rx.toFixed(2))
      el.setAttribute('ry', ry.toFixed(2))
    }
    el.setAttribute('opacity', empty ? '0' : isKind ? '1' : '0')
  })
  const marble = svg.querySelector('[data-marble]')
  if (marble) {
    marble.setAttribute('transform', `translate(${CUP.cx} ${cy.toFixed(2)}) scale(${(rx / 30).toFixed(3)})`)
    marble.setAttribute('opacity', kind === 'coffee' && t > 0.15 ? String(Math.min(1, (t - 0.15) * 2).toFixed(2)) : '0')
  }
  const art = svg.querySelector('[data-art-pos]')
  if (art) {
    art.setAttribute('transform', `translate(${CUP.cx} ${cy.toFixed(2)})`)
    // Latte art only on milk foam, never on an espresso's crema.
    art.style.display = layers.some((l) => l.color === 'foam') ? '' : 'none'
  }
  // Streams land on the surface; drops fall from the spouts to it.
  // Never below the front edge of the mouth: past it, the stream would be drawn over the cup's outside.
  const surfaceY = Math.min(cy - ry * 0.2, CUP.rimY + CUP.innerRy - 1.5)
  svg.querySelectorAll('[data-stream]').forEach((line) => line.setAttribute('y2', surfaceY.toFixed(2)))
  svg.style.setProperty('--lcl-fall', `${Math.max(0, surfaceY - SPOUT_Y - 2).toFixed(1)}px`)
}
