// Each drink = the layers that fill the glass, bottom to top (glass shapes live in machine.js).
// `share` values add up to 1: with progress p, the first layers fill first.

export const DRINKS = {
  espresso: {
    layers: [
      { color: 'coffee', share: 0.82 },
      { color: 'crema', share: 0.18, float: true },
    ],
  },
  lungo: {
    layers: [
      { color: 'coffee', share: 0.88 },
      { color: 'crema', share: 0.12, float: true },
    ],
  },
  cappuccino: {
    layers: [
      { color: 'coffee', share: 0.4 },
      { color: 'milk', share: 0.3 },
      { color: 'foam', share: 0.3 },
    ],
  },
  latte: {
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
