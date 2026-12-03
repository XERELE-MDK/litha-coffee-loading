// Each drink = a glass shape + the layers that fill it, bottom to top.
// `share` values add up to 1: with progress p, the first layers fill first.
// Coordinates live in the 200 × 260 SVG viewBox drawn by machine.js.

export const DRINKS = {
  espresso: {
    glass: { x: 78, y: 186, width: 44, height: 40, handle: false },
    layers: [
      { color: 'coffee', share: 0.82 },
      { color: 'crema', share: 0.18, float: true },
    ],
  },
  lungo: {
    glass: { x: 75, y: 174, width: 50, height: 52, handle: false },
    layers: [
      { color: 'coffee', share: 0.88 },
      { color: 'crema', share: 0.12, float: true },
    ],
  },
  cappuccino: {
    glass: { x: 70, y: 178, width: 58, height: 48, handle: true },
    layers: [
      { color: 'coffee', share: 0.4 },
      { color: 'milk', share: 0.3 },
      { color: 'foam', share: 0.3 },
    ],
  },
  latte: {
    glass: { x: 77, y: 170, width: 46, height: 56, handle: false },
    layers: [
      { color: 'milk', share: 0.5 },
      { color: 'coffee', share: 0.3 },
      { color: 'foam', share: 0.2 },
    ],
  },
}

export const DRINK_NAMES = Object.keys(DRINKS)

/**
 * Heights of each layer for a fill level between 0 and 1. Pure function, so it is easy to test.
 * Normal layers fill bottom to top. A `float` layer (the crema) always sits on top of the liquid,
 * growing to its full thickness during the first part of the pour, like a real espresso.
 */
export function layerHeights(layers, level, totalHeight) {
  const filled = Math.min(1, Math.max(0, level)) * totalHeight
  const floating = layers.filter((l) => l.float)
  const floatSize = floating.reduce((sum, l) => sum + l.share * totalHeight, 0)
  const floatHeight = Math.min(floatSize, filled * 0.35, filled)
  const liquid = filled - floatHeight
  const liquidShare = layers.filter((l) => !l.float).reduce((sum, l) => sum + l.share, 0)
  let offset = 0
  return layers.map((layer) => {
    if (layer.float) return floatSize ? floatHeight * ((layer.share * totalHeight) / floatSize) : 0
    const scaledSize = (layer.share / liquidShare) * (totalHeight - floatSize)
    const height = Math.min(scaledSize, Math.max(0, liquid - offset))
    offset += scaledSize
    return height
  })
}
