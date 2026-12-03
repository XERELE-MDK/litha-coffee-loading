import { CoffeeLoader } from './loader.js'

/**
 * Registers <litha-coffee-loading>, usable from any framework (React, Vue, Angular, Svelte…) or plain HTML.
 *
 *   <litha-coffee-loading open drink="lungo" progress="40"></litha-coffee-loading>
 *
 * Attributes: open, ready, progress (0-100, remove it for indeterminate), drink, locale, cancelable, sound.
 * Events: coffee-start, coffee-progress, coffee-done, coffee-error, coffee-cancel, coffee-stop, coffee-close.
 */
export function defineCoffeeLoaderElement(tagName = 'litha-coffee-loading') {
  if (typeof customElements === 'undefined' || customElements.get(tagName)) return customElements?.get(tagName)

  class CoffeeLoaderElement extends HTMLElement {
    static observedAttributes = ['open', 'ready', 'progress', 'drink', 'locale', 'cancelable', 'sound', 'machine', 'cup', 'scene']

    get loader() {
      if (!this._loader) {
        this._loader = new CoffeeLoader({ ...this._optionsFromAttributes(), container: this })
        for (const type of ['start', 'progress', 'done', 'error', 'cancel', 'stop', 'close']) {
          this._loader.on(type, (detail) => this.dispatchEvent(new CustomEvent(`coffee-${type}`, { detail, bubbles: true })))
        }
        // Keep the `open` attribute true to the real state (e.g. after Escape or auto-close).
        this._loader.on('close', () => {
          this._syncing = true
          this.removeAttribute('open')
          this.removeAttribute('ready')
          this._syncing = false
        })
      }
      return this._loader
    }

    connectedCallback() {
      if (this.hasAttribute('open')) this._sync()
    }

    disconnectedCallback() {
      this._loader?.destroy()
      this._loader = null
    }

    attributeChangedCallback(name) {
      if (this._syncing || !this.isConnected) return
      if (['drink', 'locale', 'cancelable', 'sound', 'machine', 'cup', 'scene'].includes(name)) this.loader.update(this._optionsFromAttributes())
      this._sync()
    }

    _optionsFromAttributes() {
      const opts = {}
      if (this.hasAttribute('drink')) opts.drink = this.getAttribute('drink')
      if (this.hasAttribute('locale')) opts.locale = this.getAttribute('locale')
      for (const k of ['machine', 'cup', 'scene']) if (this.hasAttribute(k)) opts[k] = this.getAttribute(k)
      opts.cancelable = this.hasAttribute('cancelable')
      opts.sound = this.hasAttribute('sound')
      return opts
    }

    _sync() {
      const loader = this.loader
      if (!this.hasAttribute('open')) {
        if (loader.isOpen) loader.stop()
        return
      }
      if (this.hasAttribute('ready')) {
        if (loader.state !== 'ready') {
          if (!loader.isOpen) loader.start()
          loader.done()
        }
        return
      }
      const progress = this.getAttribute('progress')
      const determinate = progress !== null && progress !== ''
      // No (or empty) progress attribute: back to indeterminate.
      if (loader.state !== 'loading' || (!determinate && loader.progress !== null)) loader.start()
      if (determinate) loader.setProgress(Number(progress))
    }
  }

  customElements.define(tagName, CoffeeLoaderElement)
  return CoffeeLoaderElement
}
