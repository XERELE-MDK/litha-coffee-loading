export type Drink = 'espresso' | 'lungo' | 'cappuccino' | 'latte'
export type LoaderState = 'idle' | 'loading' | 'ready' | 'error'
export type LoaderEvent = 'start' | 'progress' | 'done' | 'error' | 'cancel' | 'stop' | 'close' | 'destroy'

export interface CoffeeTheme {
  machine: string
  machineDark: string
  /** Control panel and spout of the machine. */
  panel: string
  accent: string
  accentLight: string
  /** Text colour on accent buttons. */
  onAccent: string
  cream: string
  /** Brand text and light button on the machine. */
  brandText: string
  classicBody: string
  classicBodyDark: string
  background: string
  text: string
  muted: string
  screen: string
  screenText: string
  chrome: string
  handle: string
  glass: string
  glassEdge: string
  coffee: string
  /** Bottom of the coffee gradient. */
  coffeeDeep: string
  crema: string
  milk: string
  foam: string
  steam: string
  focus: string
  sceneTop: string
  sceneBottom: string
  steel: string
  steelDark: string
  porcelain: string
  porcelainShade: string
  cremaLight: string
  badge: string
  badgeText: string
  font: string
}

export interface CoffeeLabels {
  title: string
  ready: string
  readyHint: string
  failed: string
  drink: string
  close: string
  cancel: string
  progress: string
  /** `{n}` is replaced by the percentage. */
  percent: string
  /** `{n}` is replaced by the estimated seconds left. */
  timeLeft: string
  started: string
  /** `{n}` is replaced by 25, 50 or 75. */
  milestone: string
  drinks: Record<Drink, string>
}

export interface CoffeeLoaderOptions {
  /** Default 'espresso'. */
  drink?: Drink
  /** Default: from `<html lang>`, French if it starts with "fr", English otherwise. */
  locale?: 'fr' | 'en'
  labels?: Partial<Omit<CoffeeLabels, 'drinks'>> & { drinks?: Partial<Record<Drink, string>> }
  /** Funny messages shown in turn while loading; `'litha'` for facts about Litha Espresso; `false` for none. */
  messages?: string[] | 'litha' | false
  /** With real progress, show an estimate of the time left ("62 % · ≈ 4 s"). Default true. */
  timeLeft?: boolean
  /** Milliseconds between messages. Default 2600. */
  messageInterval?: number
  theme?: Partial<CoffeeTheme>
  /** Text on the machine, `\n` for a second line; empty string or `false` to hide. Default 'LITHA\nESPRESSO'. */
  brand?: string | false
  /** Replaces the default title. */
  title?: string
  /** Synthesised pouring sound. Default false. */
  sound?: boolean
  /** Close by itself after done(). Default true. */
  autoClose?: boolean
  /** Milliseconds the full glass stays on screen. Default 1600. */
  closeDelay?: number
  /** Show a Cancel button and let Escape cancel. Default false. */
  cancelable?: boolean
  /** 'auto' follows the system setting; `true` always reduces motion. Default 'auto'. */
  reducedMotion?: 'auto' | true
  /** 'auto' follows the system light/dark setting; 'light' or 'dark' forces it. Default 'auto'. */
  colorScheme?: 'auto' | 'light' | 'dark'
  /** 'machine': front view of a Litha machine (default). 'closeup': the cup under the portafilter, in 2.5D. */
  scene?: 'machine' | 'closeup'
  /** Machine look: 'modern' (anthracite, default), 'silver', or 'classic' (the green Litha machine with a gauge, which keeps its own glass). */
  machine?: 'modern' | 'silver' | 'classic'
  /** Container: 'glass' (double-wall, default), 'ribbed', 'mug', 'cup' (with saucer) or 'latte'. */
  cup?: 'glass' | 'ribbed' | 'mug' | 'cup' | 'latte'
  /** Close-up scene: image URL (http(s), relative or data:image) printed on the cup instead of the text badge. */
  logo?: string
  /** Where the component is attached. Default document.body. */
  container?: HTMLElement
}

export declare class CoffeeLoader {
  constructor(options?: CoffeeLoaderOptions)
  readonly state: LoaderState
  /** 0-100, or null while indeterminate. */
  readonly progress: number | null
  readonly isOpen: boolean
  /** Estimated seconds left with real progress, or null when unknown. */
  readonly timeLeft: number | null
  update(options: CoffeeLoaderOptions): this
  start(options?: { progress?: number; message?: string }): this
  setProgress(value: number): this
  /** Resolves when the modal has closed. */
  done(message?: string): Promise<void>
  fail(message?: string): this
  stop(): this
  close(): this
  destroy(): void
  on(type: 'progress', callback: (value: number, loader: CoffeeLoader) => void): () => void
  on(type: 'error', callback: (message: string | undefined, loader: CoffeeLoader) => void): () => void
  on(type: LoaderEvent, callback: (detail: undefined, loader: CoffeeLoader) => void): () => void
  track<T>(promise: Promise<T>): Promise<T>
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>
  /** Defaults for every loader created afterwards on this page; constructor options still win. No argument resets. */
  static setDefaults(options?: CoffeeLoaderOptions): typeof CoffeeLoader
  /** One shared loader for every fetch() slower than `delay` ms (default 400). Returns a function that stops watching. */
  static watchFetch(
    options?: CoffeeLoaderOptions & { delay?: number; filter?: (url: string, init?: RequestInit) => boolean },
  ): () => void
  static wrap<T>(task: Promise<T> | ((loader: CoffeeLoader) => Promise<T>), options?: CoffeeLoaderOptions): Promise<T>
}

export declare function defineCoffeeLoaderElement(tagName?: string): CustomElementConstructor | undefined
export declare const drinks: Drink[]
export declare const machines: Array<'modern' | 'silver' | 'classic'>
export declare const cups: Array<'glass' | 'ribbed' | 'mug' | 'cup' | 'latte'>
export declare const defaultTheme: CoffeeTheme
export declare const darkTheme: Partial<CoffeeTheme>
export default CoffeeLoader
