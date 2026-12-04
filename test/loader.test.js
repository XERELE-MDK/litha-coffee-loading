import { afterEach, describe, expect, it, vi } from 'vitest'
import { CoffeeLoader, cups, defineCoffeeLoaderElement, drinks, machines } from '../src/index.js'
import { DRINKS, layerHeights } from '../src/drinks.js'
import { placeCloseup, safeLogoUrl } from '../src/closeup.js'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const parts = (loader) => {
  const root = loader._root
  return {
    dialog: root.querySelector('dialog'),
    bar: root.querySelector('[role="progressbar"]'),
    title: root.querySelector('.lcl-title').textContent,
    message: root.querySelector('.lcl-message').textContent,
    buttons: [...root.querySelectorAll('.lcl-actions button')].map((b) => b.textContent),
    root,
  }
}

const loaders = []
const make = (opts) => {
  const l = new CoffeeLoader({ locale: 'fr', ...opts })
  loaders.push(l)
  return l
}

afterEach(() => {
  loaders.splice(0).forEach((l) => l.destroy())
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

describe('layerHeights', () => {
  const layers = DRINKS.cappuccino.layers // coffee .4, milk .3, foam .3
  it('fills layers bottom to top', () => {
    expect(layerHeights(layers, 0, 100)).toEqual([0, 0, 0])
    expect(layerHeights(layers, 0.5, 100).map(Math.round)).toEqual([40, 10, 0])
    expect(layerHeights(layers, 1, 100).map(Math.round)).toEqual([40, 30, 30])
  })
  it('clamps the level', () => {
    expect(layerHeights(layers, 2, 100).reduce((a, b) => a + b)).toBeCloseTo(100)
    expect(layerHeights(layers, -1, 100)).toEqual([0, 0, 0])
  })
  it('keeps the crema floating on top of an espresso while it pours', () => {
    const espresso = DRINKS.espresso.layers // coffee .82, crema .18 (float)
    const [coffeeHalf, cremaHalf] = layerHeights(espresso, 0.5, 100)
    expect(cremaHalf).toBeCloseTo(17.5) // already visible at half-full
    expect(coffeeHalf + cremaHalf).toBeCloseTo(50)
    const [coffeeFull, cremaFull] = layerHeights(espresso, 1, 100)
    expect(coffeeFull).toBeCloseTo(82)
    expect(cremaFull).toBeCloseTo(18)
  })
  it('every drink has layers adding up to 1', () => {
    for (const name of drinks) expect(DRINKS[name].layers.reduce((a, l) => a + l.share, 0)).toBeCloseTo(1)
  })
})

describe('CoffeeLoader', () => {
  it('touches the DOM only when started', () => {
    make()
    expect(document.querySelector('[data-litha-coffee-loading]')).toBeNull()
  })

  it('opens an accessible, indeterminate modal on start()', () => {
    const l = make({ drink: 'lungo' })
    l.start()
    const { dialog, bar, title } = parts(l)
    expect(l.state).toBe('loading')
    expect(dialog.open).toBe(true)
    expect(dialog.getAttribute('aria-labelledby')).toBe('lcl-title')
    expect(title).toContain('Café long')
    expect(bar.hasAttribute('aria-valuenow')).toBe(false)
    expect(bar.getAttribute('aria-busy')).toBe('true')
    expect(bar.getAttribute('aria-label')).toBe('Progression du chargement')
  })

  it('reports real progress, clamped to 0-100', () => {
    const l = make()
    const seen = []
    l.on('progress', (p) => seen.push(p))
    l.start()
    l.setProgress(42.4)
    expect(parts(l).bar.getAttribute('aria-valuenow')).toBe('42')
    expect(parts(l).bar.getAttribute('aria-valuetext')).toBe('42 %')
    l.setProgress(150).setProgress(-5).setProgress('nope')
    expect(seen).toEqual([42.4, 100, 0])
    expect(l.progress).toBe(0)
  })

  it('setProgress() starts the loader if needed', () => {
    const l = make()
    l.setProgress(10)
    expect(l.state).toBe('loading')
  })

  it('done() shows the ready state, focuses the button, then closes by itself', async () => {
    const l = make({ closeDelay: 20 })
    const events = []
    for (const e of ['done', 'close']) l.on(e, () => events.push(e))
    l.start()
    const closed = l.done()
    const { dialog, buttons, message, root } = parts(l)
    expect(l.state).toBe('ready')
    expect(dialog.dataset.state).toBe('ready')
    expect(message).toContain('Votre café est prêt')
    expect(buttons).toEqual(['Déguster'])
    expect(root.activeElement?.textContent).toBe('Déguster')
    await closed
    expect(l.state).toBe('idle')
    expect(dialog.open).toBe(false)
    expect(events).toEqual(['done', 'close'])
  })

  it('stays open with autoClose: false until the user drinks', () => {
    const l = make({ autoClose: false })
    l.start()
    l.done()
    expect(l.isOpen).toBe(true)
    parts(l).root.querySelector('.lcl-actions button').click()
    expect(l.isOpen).toBe(false)
  })

  it('gives focus back to the element that opened it', async () => {
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()
    const l = make({ closeDelay: 5 })
    l.start()
    expect(document.activeElement).not.toBe(trigger)
    await l.done()
    expect(document.activeElement).toBe(trigger)
  })

  it('fail() shows the spilled-coffee state with a close button', () => {
    const l = make()
    let error
    l.on('error', (m) => (error = m))
    l.start()
    l.fail('Serveur indisponible')
    expect(l.state).toBe('error')
    expect(parts(l).message).toBe('Serveur indisponible')
    expect(parts(l).buttons).toEqual(['Fermer'])
    expect(error).toBe('Serveur indisponible')
  })

  it('Escape cancels only when cancelable', () => {
    const strict = make()
    strict.start()
    parts(strict).dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    expect(strict.state).toBe('loading')

    const l = make({ cancelable: true })
    const cancelled = vi.fn()
    l.on('cancel', cancelled)
    l.start()
    expect(parts(l).buttons).toEqual(['Annuler'])
    parts(l).dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    expect(cancelled).toHaveBeenCalledOnce()
    expect(l.state).toBe('idle')
  })

  it('survives being closed and reopened straight away (late close event)', async () => {
    const l = make()
    l.start().stop()
    l.start()
    l.fail('Encore raté')
    await wait(20) // let the browser's queued close event fire
    expect(l.state).toBe('error')
    expect(parts(l).dialog.open).toBe(true)
  })

  it('does not throw when destroyed right after closing (late close event)', async () => {
    const errors = []
    const onError = (e) => errors.push(e.error ?? e.message)
    window.addEventListener('error', onError)
    const l = make()
    l.start().stop()
    l.destroy()
    await wait(20)
    window.removeEventListener('error', onError)
    expect(errors).toEqual([])
  })

  it('stop() closes straight away', () => {
    const l = make()
    const stopped = vi.fn()
    l.on('stop', stopped)
    l.start().stop()
    expect(l.state).toBe('idle')
    expect(stopped).toHaveBeenCalledOnce()
  })

  it('track() follows a promise', async () => {
    const l = make({ closeDelay: 5 })
    await expect(l.track(Promise.resolve(7))).resolves.toBe(7)
    expect(l.state).toBe('ready')
    await expect(l.track(Promise.reject(new Error('boom')))).rejects.toThrow('boom')
    expect(l.state).toBe('error')
  })

  it('wrap() returns the value and cleans up after itself', async () => {
    const value = await CoffeeLoader.wrap(() => wait(5).then(() => 'ok'), { closeDelay: 5, locale: 'en' })
    expect(value).toBe('ok')
    await wait(30)
    expect(document.querySelector('[data-litha-coffee-loading]')).toBeNull()
  })

  it('fetch() reports download progress from Content-Length', async () => {
    const chunks = [new Uint8Array(30), new Uint8Array(30), new Uint8Array(40)]
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        const body = new ReadableStream({
          start(c) {
            chunks.forEach((ch) => c.enqueue(ch))
            c.close()
          },
        })
        return new Response(body, { headers: { 'content-length': '100' } })
      }),
    )
    const l = make({ closeDelay: 5 })
    const seen = []
    l.on('progress', (p) => seen.push(Math.round(p)))
    const res = await l.fetch('/file')
    expect(seen).toEqual([30, 60, 100])
    expect((await res.arrayBuffer()).byteLength).toBe(100)
    expect(l.state).toBe('ready')
  })

  it('fetch() shows an error on HTTP failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 503 })))
    const l = make()
    const res = await l.fetch('/down')
    expect(res.status).toBe(503)
    expect(l.state).toBe('error')
    expect(parts(l).message).toBe('HTTP 503')
  })

  it('update() swaps drink, labels and theme', () => {
    const l = make()
    l.start()
    const before = parts(l).root.querySelectorAll('[data-layer]').length
    l.update({ drink: 'cappuccino', locale: 'en', theme: { machine: '#123456' } })
    expect(before).toBe(2)
    expect(parts(l).root.querySelectorAll('[data-layer]').length).toBe(3)
    expect(parts(l).title).toBe('Brewing your coffee · Cappuccino')
    expect(parts(l).dialog.getAttribute('style')).toContain('--lcl-machine: #123456')
  })

  it('fills the bar on the machine screen with the level', async () => {
    const l = make({ reducedMotion: true })
    l.start({ progress: 0 })
    const bar = () => Number(parts(l).root.querySelector('[data-screen-bar]').getAttribute('width'))
    await wait(30)
    expect(bar()).toBe(0)
    l.setProgress(50)
    await wait(300)
    expect(bar()).toBeCloseTo(15)
  })

  it('draws a wavy surface in the colour of the top layer, hidden when empty', async () => {
    const l = make({ drink: 'cappuccino', reducedMotion: true })
    l.start({ progress: 0 })
    await wait(30)
    const wave = () => parts(l).root.querySelector('[data-wave]')
    expect(wave().style.display).toBe('none')
    l.setProgress(55) // coffee .4 then milk: milk is on top
    await wait(300)
    expect(wave().style.display).toBe('')
    expect(wave().getAttribute('fill')).toBe('var(--lcl-milk)')
  })

  it('adds latte art only to milk drinks', () => {
    const milk = make({ drink: 'latte' })
    milk.start()
    expect(parts(milk).root.querySelector('.lcl-art')).not.toBeNull()
    const espresso = make({ drink: 'espresso' })
    espresso.start()
    expect(parts(espresso).root.querySelector('.lcl-art')).toBeNull()
  })

  it('follows the system colour scheme unless one is forced', () => {
    const auto = make()
    auto.start()
    expect(parts(auto).dialog.dataset.scheme).toBeUndefined()
    const dark = make({ colorScheme: 'dark' })
    dark.start()
    expect(parts(dark).dialog.dataset.scheme).toBe('dark')
    dark.update({ colorScheme: 'auto' })
    expect(parts(dark).dialog.dataset.scheme).toBeUndefined()
    expect(parts(dark).root.querySelector('style').textContent).toContain('prefers-color-scheme: dark')
  })

  it('can force reduced motion', () => {
    const l = make({ reducedMotion: true })
    l.start()
    expect(parts(l).dialog.hasAttribute('data-reduced-motion')).toBe(true)
  })

  it('escapes the brand text', () => {
    const l = make({ brand: '<img src=x onerror=alert(1)>' })
    l.start()
    expect(parts(l).root.querySelector('img')).toBeNull()
  })

  it('custom messages and no messages', () => {
    const l = make({ messages: ['Un instant…'] })
    l.start()
    expect(parts(l).message).toBe('Un instant…')
    const silent = make({ messages: false })
    silent.start()
    expect(parts(silent).message).toBe('')
  })

  it('destroy() removes everything', () => {
    const l = make()
    l.start()
    l.destroy()
    expect(document.querySelector('[data-litha-coffee-loading]')).toBeNull()
  })

  it("messages: 'litha' shows facts about Litha Espresso in the right language", () => {
    const l = make({ messages: 'litha', locale: 'en' }).start()
    expect(parts(l).message).toMatch(/Litha/)
    const fr = make({ messages: 'litha' }).start()
    expect(parts(fr).message).toMatch(/torréfie/)
  })

  it('estimates the time left from the real progress speed', () => {
    let now = 1000
    vi.spyOn(performance, 'now').mockImplementation(() => now)
    const l = make().start({ progress: 0 })
    expect(l.timeLeft).toBeNull()
    for (const p of [10, 20, 30, 40]) {
      now += 500
      l.setProgress(p)
    }
    expect(l.timeLeft).toBe(3) // 20 %/s, 60 % left
    expect(parts(l).root.querySelector('.lcl-percent').textContent).toBe('40 % · ≈ 3 s')
    const off = make({ timeLeft: false }).start({ progress: 0 })
    now += 500
    off.setProgress(50)
    now += 500
    off.setProgress(60)
    expect(off.timeLeft).toBeNull()
    vi.restoreAllMocks()
  })

  it('watchFetch() shows one loader only for slow requests, then restores fetch', async () => {
    const original = vi.fn((url) => wait(url === '/slow' ? 60 : 1).then(() => new Response('ok')))
    vi.stubGlobal('fetch', original)
    const unwatch = CoffeeLoader.watchFetch({ delay: 20, closeDelay: 5, locale: 'en' })
    await fetch('/fast')
    expect(document.querySelector('[data-litha-coffee-loading]')).toBeNull()
    const a = fetch('/slow')
    const b = fetch('/slow')
    await wait(35)
    const host = document.querySelector('[data-litha-coffee-loading]')
    expect(host.shadowRoot.querySelector('dialog').dataset.state).toBe('loading')
    await Promise.all([a, b])
    expect(host.shadowRoot.querySelector('dialog').dataset.state).toBe('ready')
    unwatch()
    expect(globalThis.fetch).toBe(original)
    expect(document.querySelector('[data-litha-coffee-loading]')).toBeNull()
  })
})

describe('machine and cup styles', () => {
  const svgOf = (l) => parts(l).root.querySelector('svg')
  afterEach(() => CoffeeLoader.setDefaults())

  it('offers three machines and five containers', () => {
    expect(machines).toEqual(['modern', 'silver', 'classic'])
    expect(cups).toEqual(['glass', 'ribbed', 'mug', 'cup', 'latte'])
  })

  it('draws every machine × cup combination', () => {
    for (const machine of ['modern', 'silver']) {
      for (const cup of cups) {
        const l = make({ machine, cup })
        l.start({ progress: 50 })
        expect(svgOf(l).dataset.machine).toBe(machine)
        expect(svgOf(l).dataset.cup).toBe(cup)
        expect(parts(l).root.querySelector('[data-screen-bar]')).not.toBeNull()
      }
    }
  })

  it('keeps the classic green machine with its gauge', () => {
    const l = make({ machine: 'classic' })
    l.start()
    expect(parts(l).root.querySelector('[data-needle]')).not.toBeNull()
    expect(parts(l).root.querySelector('.lcl-classic-brand').textContent).toBe('LITHA')
  })

  it('raises the surface inside a porcelain cup as it fills', async () => {
    const l = make({ cup: 'mug', reducedMotion: true })
    l.start({ progress: 10 })
    await wait(300)
    const low = Number(parts(l).root.querySelector('[data-surface="coffee"]').getAttribute('cy'))
    l.setProgress(90)
    await wait(300)
    const high = Number(parts(l).root.querySelector('[data-surface="coffee"]').getAttribute('cy'))
    expect(high).toBeLessThan(low)
  })

  it('falls back to the defaults for unknown names', () => {
    const l = make({ machine: 'rocket', cup: 'bucket' })
    l.start()
    expect(svgOf(l).dataset.machine).toBe('modern')
    expect(svgOf(l).dataset.cup).toBe('glass')
  })

  it('switches style with update()', () => {
    const l = make()
    l.start()
    l.update({ machine: 'silver', cup: 'latte' })
    expect(svgOf(l).dataset.machine).toBe('silver')
    expect(svgOf(l).dataset.cup).toBe('latte')
  })

  it('setDefaults() gives every page its own look, constructor options still win', () => {
    CoffeeLoader.setDefaults({ machine: 'silver', cup: 'mug' })
    const a = make()
    a.start()
    expect(svgOf(a).dataset.machine).toBe('silver')
    expect(svgOf(a).dataset.cup).toBe('mug')
    const b = make({ cup: 'ribbed' })
    b.start()
    expect(svgOf(b).dataset.cup).toBe('ribbed')
    CoffeeLoader.setDefaults()
    const c = make()
    c.start()
    expect(svgOf(c).dataset.machine).toBe('modern')
  })
})

describe('close-up scene', () => {
  const surface = (l, kind) => parts(l).root.querySelector(`[data-surface="${kind}"]`)

  it('renders the cup scene instead of the machine', () => {
    const l = make({ scene: 'closeup' })
    l.start()
    const { root, dialog } = parts(l)
    expect(dialog.dataset.scene).toBe('closeup')
    expect(root.querySelector('.lcl-closeup')).not.toBeNull()
    expect(root.querySelector('[data-screen-bar]')).toBeNull()
  })

  it('raises and widens the surface as the cup fills', () => {
    const l = make({ scene: 'closeup' })
    l.start()
    placeCloseup(l._svg, 'espresso', 0.2)
    const low = { cy: +surface(l, 'coffee').getAttribute('cy'), rx: +surface(l, 'coffee').getAttribute('rx') }
    placeCloseup(l._svg, 'espresso', 0.9)
    const high = { cy: +surface(l, 'coffee').getAttribute('cy'), rx: +surface(l, 'coffee').getAttribute('rx') }
    expect(high.cy).toBeLessThan(low.cy)
    expect(high.rx).toBeGreaterThan(low.rx)
  })

  it('shows the colour of the top layer, with latte art only on foam', () => {
    const cap = make({ scene: 'closeup', drink: 'cappuccino' })
    cap.start()
    placeCloseup(cap._svg, 'cappuccino', 0.55) // milk on top
    expect(surface(cap, 'milk').getAttribute('opacity')).toBe('1')
    expect(surface(cap, 'coffee').getAttribute('opacity')).toBe('0')
    expect(parts(cap).root.querySelector('[data-art-pos]').style.display).toBe('')
    const esp = make({ scene: 'closeup', drink: 'espresso' })
    esp.start()
    placeCloseup(esp._svg, 'espresso', 1)
    expect(parts(esp).root.querySelector('[data-art-pos]').style.display).toBe('none')
  })

  it('prints a logo image only from a safe URL', () => {
    expect(safeLogoUrl('https://example.com/logo.svg')).toBe('https://example.com/logo.svg')
    expect(safeLogoUrl('/assets/logo.png')).toBe('/assets/logo.png')
    expect(safeLogoUrl('data:image/png;base64,AAAA')).toBe('data:image/png;base64,AAAA')
    expect(safeLogoUrl('javascript:alert(1)')).toBeNull()
    expect(safeLogoUrl('data:text/html,<script>')).toBeNull()
    const l = make({ scene: 'closeup', logo: 'javascript:alert(1)' })
    l.start()
    expect(parts(l).root.querySelector('image')).toBeNull()
    expect(parts(l).root.querySelector('.lcl-badge-name').textContent).toBe('Litha')
    l.update({ logo: '/logo.svg' })
    expect(parts(l).root.querySelector('image').getAttribute('href')).toBe('/logo.svg')
  })

  it('switches scenes with update()', () => {
    const l = make()
    l.start()
    l.update({ scene: 'closeup' })
    expect(parts(l).root.querySelector('.lcl-closeup')).not.toBeNull()
    l.update({ scene: 'machine' })
    expect(parts(l).root.querySelector('[data-screen-bar]')).not.toBeNull()
  })
})

describe('<litha-coffee-loading>', () => {
  it('is driven by attributes and emits events', async () => {
    defineCoffeeLoaderElement()
    const el = document.createElement('litha-coffee-loading')
    el.setAttribute('drink', 'latte')
    document.body.appendChild(el)
    const events = []
    for (const e of ['coffee-start', 'coffee-progress', 'coffee-done']) el.addEventListener(e, () => events.push(e))

    el.setAttribute('open', '')
    expect(el.loader.state).toBe('loading')
    el.setAttribute('progress', '60')
    expect(el.loader.progress).toBe(60)
    el.removeAttribute('progress')
    expect(el.loader.progress).toBeNull()
    expect(el.loader.state).toBe('loading')
    el.setAttribute('progress', '60')
    el.setAttribute('ready', '')
    expect(el.loader.state).toBe('ready')
    expect(events).toEqual(['coffee-start', 'coffee-progress', 'coffee-start', 'coffee-progress', 'coffee-done'])

    el.loader.close()
    expect(el.hasAttribute('open')).toBe(false)
    el.remove()
  })

  it('accepts machine and cup attributes', () => {
    defineCoffeeLoaderElement()
    const el = document.createElement('litha-coffee-loading')
    el.setAttribute('machine', 'silver')
    el.setAttribute('cup', 'latte')
    document.body.appendChild(el)
    el.setAttribute('open', '')
    const svg = el.querySelector('[data-litha-coffee-loading]').shadowRoot.querySelector('svg')
    expect(svg.dataset.machine).toBe('silver')
    expect(svg.dataset.cup).toBe('latte')
    el.remove()
  })

  it('registering twice is harmless', () => {
    expect(() => {
      defineCoffeeLoaderElement()
      defineCoffeeLoaderElement()
    }).not.toThrow()
  })
})
