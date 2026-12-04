import { DRINKS } from './drinks.js'
import { classicSvg, placeClassic } from './classic.js'
import { CUPS, MACHINES, machineSvg, placeMachine } from './machine.js'
import { closeupSvg, placeCloseup } from './closeup.js'
import { fill, LABELS, LITHA_MESSAGES, MESSAGES } from './messages.js'
import { createSound } from './sound.js'
import { CSS, themeVars } from './styles.js'

const DEFAULTS = {
  drink: 'espresso',
  locale: undefined, // 'fr' | 'en'; defaults to <html lang>
  labels: {},
  messages: undefined, // array of strings, 'litha' for facts about Litha Espresso, or false for none
  timeLeft: true, // with real progress, show an estimate of the time left ("62 % · ≈ 4 s")
  messageInterval: 2600,
  theme: {},
  brand: 'LITHA\nESPRESSO',
  title: undefined,
  sound: false,
  autoClose: true,
  closeDelay: 1600,
  cancelable: false,
  reducedMotion: 'auto', // 'auto' follows the system setting; true forces it
  colorScheme: 'auto', // 'auto' follows the system setting; 'light' or 'dark' forces it
  scene: 'machine', // 'machine' (front view of the machine) or 'closeup' (cup under the portafilter)
  machine: 'modern', // 'modern' (anthracite), 'silver' or 'classic' (the green Litha machine with a gauge)
  cup: 'glass', // 'glass', 'ribbed', 'mug', 'cup' (with saucer) or 'latte'; not used by 'classic'
  logo: undefined, // image URL shown on the cup in the close-up scene
  container: undefined,
}

let pageDefaults = {}
export { CUPS, MACHINES }

const CREEP_LIMIT = 0.9 // indeterminate mode never looks "done" before it is
let uidCounter = 0

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const raf = (cb) =>
  typeof requestAnimationFrame === 'function' ? requestAnimationFrame(cb) : setTimeout(() => cb(performance.now()), 16)
const cancelRaf = (id) => (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame(id) : clearTimeout(id))
const hasDom = () => typeof document !== 'undefined'

function detectLocale() {
  const lang = hasDom() ? document.documentElement.lang || navigator.language || '' : ''
  return lang.toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

/**
 * A loading modal where a Litha Espresso machine fills a glass of coffee.
 *
 *   const loader = new CoffeeLoader({ drink: 'cappuccino' })
 *   loader.start()            // indeterminate
 *   loader.setProgress(40)    // real progress, 0-100
 *   await loader.done()       // full glass, then the modal closes
 */
export class CoffeeLoader {
  constructor(options = {}) {
    this._uid = ++uidCounter
    this._listeners = new Map()
    this._state = 'idle'
    this._progress = null
    this._level = 0
    this._target = 0
    this._timers = new Set()
    this._applyOptions({ ...DEFAULTS, ...pageDefaults, ...options })
  }

  /** 'idle' | 'loading' | 'ready' | 'error' */
  get state() {
    return this._state
  }

  /** Real progress 0-100, or null when indeterminate. */
  get progress() {
    return this._progress
  }

  /** Estimated seconds left with real progress (rounded, at least 1), or null when unknown. */
  get timeLeft() {
    const e = this._eta
    if (!this._opts.timeLeft || !e?.rate || this._progress == null || this._progress >= 100) return null
    if (performance.now() - e.t0 < 800) return null
    return Math.max(1, Math.round((100 - this._progress) / e.rate))
  }

  get isOpen() {
    return this._state !== 'idle'
  }

  /** Change options at any time (drink, theme, labels…). */
  update(options = {}) {
    const drinkChanged = options.drink && options.drink !== this._opts.drink
    const brandChanged =
      ('brand' in options && options.brand !== this._opts.brand) ||
      ('scene' in options && options.scene !== this._opts.scene) ||
      ('logo' in options && options.logo !== this._opts.logo) ||
      ('machine' in options && options.machine !== this._opts.machine) ||
      ('cup' in options && options.cup !== this._opts.cup)
    this._applyOptions({ ...this._opts, ...options })
    if (this._root) {
      this._applyTheme()
      if (drinkChanged || brandChanged) this._renderMachine()
      this._renderTexts()
    }
    return this
  }

  /** Opens the modal and starts pouring. Indeterminate unless `progress` is given. */
  start({ progress, message } = {}) {
    if (!hasDom()) return this
    this._mount()
    this._clearTimers()
    this._closing?.()
    const wasOpen = this.isOpen
    this._state = 'loading'
    this._progress = null
    this._target = 0
    if (!wasOpen) this._level = 0
    this._customMessage = message
    this._messageIndex = 0
    this._lastMilestone = 0
    this._eta = null
    this._open()
    this._dialog.dataset.state = 'loading'
    this._dialog.dataset.mode = 'indeterminate'
    this._renderTexts()
    this._renderActions()
    this._announce(this._labels.started)
    this._startMessages()
    this._startTicker()
    if (this._opts.sound) {
      this._sound ??= createSound()
      this._sound?.startPour()
    }
    if (progress != null) this.setProgress(progress)
    this._emit('start')
    return this
  }

  /** Real progress between 0 and 100. Starts the loader if needed. */
  setProgress(value) {
    const n = Number(value)
    if (!Number.isFinite(n)) return this
    if (this._state !== 'loading') this.start()
    if (!this._dialog) return this
    const p = clamp(n, 0, 100)
    this._trackRate(p)
    this._progress = p
    this._target = p / 100
    this._dialog.dataset.mode = 'determinate'
    this._renderProgress()
    const milestone = Math.floor(p / 25) * 25
    if (milestone > this._lastMilestone && milestone < 100) {
      this._lastMilestone = milestone
      this._announce(fill(this._labels.milestone, milestone))
    }
    this._emit('progress', p)
    return this
  }

  /** Fills the glass, shows "ready", then closes (unless autoClose is false). Resolves once closed. */
  done(message) {
    if (!this._dialog || this._state === 'idle') return Promise.resolve()
    this._clearTimers()
    this._state = 'ready'
    this._progress = 100
    this._target = 1
    if (this._reducedMotion()) this._level = 1
    this._dialog.dataset.state = 'ready'
    this._dialog.dataset.mode = 'determinate'
    this._renderProgress()
    this._setMessage(message ?? this._labels.ready, this._labels.readyHint)
    this._announce(`${message ?? this._labels.ready} ${this._labels.readyHint}`)
    this._renderActions()
    this._sound?.stopPour()
    this._sound?.ding()
    this._emit('done')
    const closed = new Promise((resolve) => {
      this._closing = resolve
    })
    if (this._opts.autoClose) this._later(() => this.close(), this._opts.closeDelay)
    return closed
  }

  /** Shows a failure state (spilled coffee) with a close button. */
  fail(message) {
    if (!this._dialog || this._state === 'idle') this.start()
    if (!this._dialog) return this
    this._clearTimers()
    this._state = 'error'
    this._dialog.dataset.state = 'error'
    this._setMessage(message ?? this._labels.failed)
    this._announce(message ?? this._labels.failed)
    this._renderActions()
    this._sound?.stopPour()
    this._emit('error', message)
    return this
  }

  /** Closes the modal straight away, whatever its state. */
  stop() {
    if (this.isOpen) {
      this._emit('stop')
      this.close()
    }
    return this
  }

  /** Closes the modal (after done() or fail()). */
  close() {
    if (!this._dialog || this._state === 'idle') return this
    this._clearTimers()
    this._stopTicker()
    this._sound?.stopPour()
    this._state = 'idle'
    this._dialog.dataset.state = 'idle'
    if (typeof this._dialog.close === 'function' && this._dialog.open) this._dialog.close()
    else this._dialog.removeAttribute('open')
    const back = this._returnFocus
    this._returnFocus = null
    if (back && back.isConnected && typeof back.focus === 'function') back.focus()
    this._emit('close')
    this._closing?.()
    this._closing = null
    return this
  }

  /** Removes everything from the page. The instance can still be started again. */
  destroy() {
    this.close()
    this._sound?.close()
    this._sound = null
    this._host?.remove()
    this._host = this._root = this._dialog = null
    this._emit('destroy')
    this._listeners.clear()
  }

  /** Subscribe to 'start' | 'progress' | 'done' | 'error' | 'cancel' | 'stop' | 'close' | 'destroy'. Returns an unsubscribe function. */
  on(type, callback) {
    if (!this._listeners.has(type)) this._listeners.set(type, new Set())
    this._listeners.get(type).add(callback)
    return () => this._listeners.get(type)?.delete(callback)
  }

  /** Shows the loader while a promise runs. Resolves or rejects like the promise. */
  async track(promise) {
    this.start()
    try {
      const result = await promise
      this.done()
      return result
    } catch (err) {
      this.fail()
      throw err
    }
  }

  /** fetch() with real download progress when the server sends Content-Length. */
  async fetch(input, init) {
    this.start()
    try {
      const res = await fetch(input, init)
      if (!res.ok) {
        this.fail(`HTTP ${res.status}`)
        return res
      }
      const total = Number(res.headers.get('content-length')) || 0
      if (!res.body || !total) {
        const blob = await res.blob()
        this.done()
        return new Response(blob, { status: res.status, statusText: res.statusText, headers: res.headers })
      }
      const reader = res.body.getReader()
      const chunks = []
      let received = 0
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value)
        received += value.length
        this.setProgress((received / total) * 100)
      }
      const bytes = new Uint8Array(received)
      let offset = 0
      for (const chunk of chunks) {
        bytes.set(chunk, offset)
        offset += chunk.length
      }
      this.done()
      return new Response(bytes, { status: res.status, statusText: res.statusText, headers: res.headers })
    } catch (err) {
      this.fail()
      throw err
    }
  }

  /**
   * Default options for every loader created afterwards on this page, e.g. one look per page:
   *   CoffeeLoader.setDefaults({ machine: 'silver', cup: 'mug' })
   * Options passed to the constructor still win. Call with no argument to reset.
   */
  static setDefaults(options) {
    pageDefaults = options ? { ...options } : {}
    return CoffeeLoader
  }

  /**
   * Shows one shared loader whenever fetch() requests take longer than `delay` ms (default 400),
   * and closes it when they have all finished. Returns a function that stops watching.
   *   const unwatch = CoffeeLoader.watchFetch({ delay: 500, drink: 'lungo' })
   */
  static watchFetch({ delay = 400, filter, ...options } = {}) {
    if (typeof globalThis.fetch !== 'function') return () => {}
    const original = globalThis.fetch
    const loader = new CoffeeLoader(options)
    let pending = 0
    let timer = null
    const settle = () => {
      if (--pending > 0) return
      clearTimeout(timer)
      timer = null
      if (loader.state === 'loading') loader.done()
    }
    const watched = function (input, init) {
      const url = typeof input === 'string' ? input : input?.url ?? String(input)
      if (filter && !filter(url, init)) return original.call(this, input, init)
      if (++pending === 1 && loader.state !== 'loading') timer ??= setTimeout(() => pending > 0 && loader.start(), delay)
      return original.call(this, input, init).finally(settle)
    }
    globalThis.fetch = watched
    return () => {
      if (globalThis.fetch === watched) globalThis.fetch = original
      clearTimeout(timer)
      loader.destroy()
    }
  }

  /** One-liner: `await CoffeeLoader.wrap(fetchData(), { drink: 'lungo' })`. A function receives the loader. */
  static wrap(task, options) {
    const loader = new CoffeeLoader(options)
    loader.on('close', () => queueMicrotask(() => loader.destroy()))
    return loader.track(typeof task === 'function' ? task(loader) : task)
  }

  // ---------------------------------------------------------------- internals

  _applyOptions(opts) {
    if (!DRINKS[opts.drink]) opts.drink = 'espresso'
    if (!MACHINES.includes(opts.machine)) opts.machine = 'modern'
    if (!CUPS.includes(opts.cup)) opts.cup = 'glass'
    const locale = opts.locale === 'fr' || opts.locale === 'en' ? opts.locale : detectLocale()
    this._opts = opts
    this._locale = locale
    this._labels = { ...LABELS[locale], ...opts.labels, drinks: { ...LABELS[locale].drinks, ...opts.labels?.drinks } }
    this._messages =
      opts.messages === false ? [] : Array.isArray(opts.messages) ? opts.messages : (opts.messages === 'litha' ? LITHA_MESSAGES : MESSAGES)[locale]
  }

  // Smoothed progress speed (percent per second), for the time-left estimate.
  _trackRate(p) {
    const now = performance.now()
    const e = this._eta
    if (!e || p < e.p) {
      this._eta = { t0: now, t: now, p, rate: 0 }
      return
    }
    const dt = (now - e.t) / 1000
    if (dt < 0.1) return
    const r = (p - e.p) / dt
    e.rate = e.rate ? e.rate * 0.7 + r * 0.3 : r
    e.t = now
    e.p = p
  }

  _reducedMotion() {
    if (this._opts.reducedMotion === true) return true
    return hasDom() && typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  _mount() {
    if (this._root) return
    const container = this._opts.container ?? document.body
    this._host = document.createElement('div')
    this._host.setAttribute('data-litha-coffee-loading', '')
    this._root = this._host.attachShadow({ mode: 'open' })
    this._root.innerHTML = `<style>${CSS}</style>
<dialog class="lcl" tabindex="-1" aria-labelledby="lcl-title" aria-describedby="lcl-message" data-state="idle">
  <h2 class="lcl-title" id="lcl-title"></h2>
  <div class="lcl-visual"></div>
  <p class="lcl-message" id="lcl-message"></p>
  <div class="lcl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><div class="lcl-bar-fill"></div></div>
  <p class="lcl-percent" aria-hidden="true"></p>
  <p class="lcl-sr" role="status" aria-live="polite" aria-atomic="true"></p>
  <div class="lcl-actions"></div>
</dialog>`
    this._dialog = this._root.querySelector('dialog')
    this._dialog.addEventListener('cancel', (e) => {
      e.preventDefault() // Escape: we decide what it does
      if (this._state === 'loading' && this._opts.cancelable) this._cancel()
      else if (this._state === 'ready' || this._state === 'error') this.close()
    })
    // Some browsers close a modal on a repeated Escape even if `cancel` was prevented: stay in sync.
    // The `close` event is async: ignore a late one from a previous close if we have reopened since.
    const dialog = this._dialog
    dialog.addEventListener('close', () => {
      // Also ignore it once destroy() has run: the instance no longer owns this dialog.
      if (this._dialog !== dialog || dialog.open) return
      if (this._state === 'loading') this._cancel()
      else if (this._state !== 'idle') this.close()
    })
    container.appendChild(this._host)
    this._applyTheme()
    this._renderMachine()
  }

  _applyTheme() {
    // Default light and dark palettes live in the CSS; inline style only carries the user's overrides.
    this._dialog.setAttribute('style', themeVars(this._opts.theme ?? {}))
    const scheme = this._opts.colorScheme
    if (scheme === 'light' || scheme === 'dark') this._dialog.dataset.scheme = scheme
    else delete this._dialog.dataset.scheme
    if (this._opts.reducedMotion === true) this._dialog.setAttribute('data-reduced-motion', '')
    else this._dialog.removeAttribute('data-reduced-motion')
  }

  _renderMachine() {
    const visual = this._root.querySelector('.lcl-visual')
    const { drink, brand, logo, scene, machine, cup } = this._opts
    visual.innerHTML =
      scene === 'closeup'
        ? closeupSvg({ uid: this._uid, brand, logo })
        : machine === 'classic'
          ? classicSvg({ drink, brand, uid: this._uid })
          : machineSvg({ drink, brand, uid: this._uid, machine, cup, logo })
    this._dialog.dataset.scene = scene === 'closeup' ? 'closeup' : 'machine'
    this._svg = visual.querySelector('svg')
    this._drawLevel()
  }

  _renderTexts() {
    const drinkName = this._labels.drinks[this._opts.drink]
    this._root.querySelector('.lcl-title').textContent = this._opts.title ?? `${this._labels.title} · ${drinkName}`
    this._root.querySelector('.lcl-bar').setAttribute('aria-label', this._labels.progress)
    if (this._state === 'loading') this._setMessage(this._customMessage ?? this._messages[0] ?? '')
    this._renderProgress()
  }

  _renderProgress() {
    const bar = this._root.querySelector('.lcl-bar')
    const fillEl = this._root.querySelector('.lcl-bar-fill')
    const percent = this._root.querySelector('.lcl-percent')
    const screen = this._svg?.querySelector('[data-screen]')
    if (this._progress == null) {
      bar.removeAttribute('aria-valuenow')
      bar.removeAttribute('aria-valuetext')
      bar.setAttribute('aria-busy', 'true')
      fillEl.style.width = ''
      percent.textContent = ''
      if (screen) screen.textContent = '☕'
      return
    }
    const n = Math.round(this._progress)
    bar.setAttribute('aria-valuenow', String(n))
    bar.setAttribute('aria-valuetext', fill(this._labels.percent, n))
    bar.setAttribute('aria-busy', String(this._state === 'loading'))
    fillEl.style.width = `${this._progress}%`
    const left = this._state === 'loading' ? this.timeLeft : null
    percent.textContent = fill(this._labels.percent, n) + (left ? ` · ${fill(this._labels.timeLeft, left)}` : '')
    if (screen) screen.textContent = this._state === 'ready' ? '✓' : `${n}%`
  }

  _renderActions() {
    const actions = this._root.querySelector('.lcl-actions')
    actions.textContent = ''
    const button = (label, ghost, onClick) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = ghost ? 'lcl-btn lcl-btn-ghost' : 'lcl-btn'
      b.textContent = label
      b.addEventListener('click', onClick)
      actions.appendChild(b)
      return b
    }
    if (this._state === 'loading' && this._opts.cancelable) button(this._labels.cancel, true, () => this._cancel())
    if (this._state === 'ready') button(this._labels.drink, false, () => this.close()).focus()
    if (this._state === 'error') button(this._labels.close, false, () => this.close()).focus()
  }

  _setMessage(main, hint) {
    const el = this._root.querySelector('.lcl-message')
    el.textContent = hint ? `${main} ${hint}` : main
  }

  _announce(text) {
    const el = this._root?.querySelector('.lcl-sr')
    if (!el || !text) return
    el.textContent = ''
    this._later(() => {
      el.textContent = text
    }, 60)
  }

  _startMessages() {
    if (this._customMessage || this._messages.length < 2) return
    const id = setInterval(() => {
      this._messageIndex = (this._messageIndex + 1) % this._messages.length
      this._setMessage(this._messages[this._messageIndex])
    }, this._opts.messageInterval)
    this._timers.add(() => clearInterval(id))
  }

  _open() {
    if (this._dialog.open) return
    this._returnFocus = document.activeElement
    if (typeof this._dialog.showModal === 'function') {
      try {
        this._dialog.showModal()
      } catch {
        this._dialog.setAttribute('open', '')
      }
    } else {
      this._dialog.setAttribute('open', '')
    }
    this._dialog.focus()
  }

  _cancel() {
    this._emit('cancel')
    this.close()
  }

  // Animation: one requestAnimationFrame loop while open, a slow timer under reduced motion.
  _startTicker() {
    if (this._ticking) return
    this._ticking = true
    let last = performance.now()
    const step = (now) => {
      if (!this._ticking) return
      const dt = Math.min(0.25, (now - last) / 1000)
      last = now
      if (this._state === 'loading' && this._progress == null) {
        this._target += (CREEP_LIMIT - this._target) * dt * 0.12
      }
      const reduced = this._reducedMotion()
      this._level = reduced ? this._target : this._level + (this._target - this._level) * Math.min(1, dt * 5)
      this._drawLevel()
      const settled = this._state !== 'loading' && Math.abs(this._target - this._level) < 0.002
      if (settled) {
        this._ticking = false
        return
      }
      this._frame = reduced ? setTimeout(() => step(performance.now()), 250) : raf(step)
    }
    this._frame = raf(step)
  }

  _stopTicker() {
    this._ticking = false
    cancelRaf(this._frame)
    clearTimeout(this._frame)
  }

  _drawLevel() {
    if (!this._svg) return
    if (this._opts.scene === 'closeup') {
      placeCloseup(this._svg, this._opts.drink, this._level)
      return
    }
    const { drink, machine, cup } = this._opts
    if (machine === 'classic') {
      // The classic gauge needle trembles a little while pouring.
      const wobble = this._state === 'loading' && !this._reducedMotion() ? Math.sin(performance.now() / 70) * 2.5 : 0
      placeClassic(this._svg, drink, this._level, wobble)
      return
    }
    placeMachine(this._svg, drink, this._level, machine, cup)
  }

  _later(fn, ms) {
    const id = setTimeout(() => {
      this._timers.delete(cancel)
      fn()
    }, ms)
    const cancel = () => clearTimeout(id)
    this._timers.add(cancel)
  }

  _clearTimers() {
    this._timers.forEach((cancel) => cancel())
    this._timers.clear()
  }

  _emit(type, detail) {
    this._listeners.get(type)?.forEach((cb) => {
      try {
        cb(detail, this)
      } catch (err) {
        console.error(err)
      }
    })
  }
}
