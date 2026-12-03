// Styles live in the component's shadow root: they never leak into the host page,
// and the host page's CSS never breaks the loader.

export const THEME = {
  machine: '#2f3534', // anthracite body; set theme.machine to '#165c2e' for an all-green Litha machine
  machineDark: '#1b1f1e',
  panel: '#101413',
  accent: '#006638', // Litha Espresso logo green
  accentLight: '#7fd6a2',
  onAccent: '#ffffff',
  cream: '#fef6ec', // Litha Espresso cream background
  brandText: '#fef6ec', // text and light button on the machine: stays light in both schemes
  classicBody: '#165c2e', // machine: 'classic' keeps the Litha green
  classicBodyDark: '#0f4120',
  background: '#fffdf9',
  text: '#13221a',
  muted: '#4a5a50',
  screen: '#0b2614',
  screenText: '#9ff0bf',
  chrome: '#c7cfca',
  handle: '#1f2321',
  glass: 'rgba(255, 255, 255, 0.10)',
  glassEdge: '#c3d0c9',
  coffee: '#3a2114',
  coffeeDeep: '#1f1009',
  crema: '#c08045',
  milk: '#efe3d3',
  foam: '#fffaf2',
  steam: '#e4ebe7',
  focus: '#c08045',
  // Close-up scene (scene: 'closeup')
  sceneTop: '#6b757b',
  sceneBottom: '#2e3437',
  steel: '#c9d0d4',
  steelDark: '#6f7a81',
  porcelain: '#fdfcf9',
  porcelainShade: '#cfcac1',
  cremaLight: '#e7b77a',
  badge: '#1d1d1b',
  badgeText: '#ffffff',
  font: "Poppins, 'Open Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
}

// Dark variant: espresso-brown modal, same Litha greens. Used with prefers-color-scheme: dark,
// or forced with { colorScheme: 'dark' }. Only the keys that change are listed.
export const DARK_THEME = {
  machine: '#3a4140',
  machineDark: '#222827',
  panel: '#0e1211',
  accent: '#5fcf8f',
  accentLight: '#9be6b9',
  onAccent: '#0b1a11',
  cream: '#2b221c',
  background: '#1a1310',
  text: '#f4ebdf',
  muted: '#cbbba8',
  screen: '#07170d',
  chrome: '#9aa39e',
  handle: '#0c0e0d',
  glass: 'rgba(255, 255, 255, 0.08)',
  glassEdge: '#aebdb5',
  coffee: '#4a2a18',
  coffeeDeep: '#25130a',
  crema: '#c8894c',
  milk: '#e8dccb',
  foam: '#fff8ee',
  steam: '#d9e1dd',
  focus: '#e3a86a',
  sceneTop: '#3e4549',
  sceneBottom: '#16191b',
  steel: '#a9b2b7',
  steelDark: '#4f5960',
  porcelain: '#eeebe5',
  porcelainShade: '#a9a39a',
  cremaLight: '#d9a466',
}

const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

export const themeVars = (theme) =>
  Object.entries(theme)
    .map(([k, v]) => `--lcl-${kebab(k)}: ${v};`)
    .join(' ')

export const CSS = `
.lcl { ${themeVars(THEME)} }
.lcl[data-scheme='dark'] { ${themeVars(DARK_THEME)} }
@media (prefers-color-scheme: dark) { .lcl:not([data-scheme='light']) { ${themeVars(DARK_THEME)} } }
.lcl {
  box-sizing: border-box;
  width: min(92vw, 340px);
  max-height: 92vh;
  margin: auto;
  padding: 20px 22px 22px;
  border: 0;
  border-radius: 22px;
  background: var(--lcl-background);
  color: var(--lcl-text);
  font: 15px/1.45 var(--lcl-font);
  text-align: center;
  box-shadow: 0 24px 60px rgb(0 10 10 / 35%);
  overflow: auto;
}
.lcl *, .lcl *::before, .lcl *::after { box-sizing: inherit; }
.lcl[open] { animation: lcl-in 0.28s ease-out; }
.lcl::backdrop { background: rgb(0 10 10 / 55%); }
.lcl:focus { outline: none; }
.lcl:focus-visible { outline: 3px solid var(--lcl-focus); outline-offset: 3px; }

.lcl-title { margin: 0 0 4px; font-size: 1.1rem; font-weight: 600; color: var(--lcl-accent); }
.lcl-machine { display: block; width: 100%; max-width: 210px; height: auto; margin: 0 auto; }
.lcl-brand { font: 600 7.5px var(--lcl-font); letter-spacing: 2.2px; fill: var(--lcl-brand-text); opacity: 0.9; }
.lcl-brand-sub { font: 600 7px var(--lcl-font); letter-spacing: 2.4px; fill: var(--lcl-accent-light); }
.lcl-classic-brand { font: 700 15px var(--lcl-font); letter-spacing: 3px; fill: var(--lcl-brand-text); }
.lcl-classic-brand-sub { font: 600 7px var(--lcl-font); letter-spacing: 2.4px; fill: var(--lcl-accent-light); }
.lcl-badge-name { font: italic 700 10px Georgia, 'Times New Roman', serif; fill: var(--lcl-badge-text); }
.lcl-badge-sub { font: 700 4.2px var(--lcl-font); letter-spacing: 0.5px; fill: var(--lcl-badge-text); }
.lcl-surface { transition: opacity 0.6s ease; }
.lcl-screen-text { font: 700 11px ui-monospace, 'SF Mono', Menlo, Consolas, monospace; fill: var(--lcl-screen-text); }
.lcl-glass-edge { stroke: var(--lcl-glass-edge); }
.lcl-steam { stroke: var(--lcl-steam); opacity: 0; transform-box: fill-box; transform-origin: bottom center; }
.lcl-stream, .lcl-steam-group, .lcl-spill { visibility: hidden; }
.lcl-drop, .lcl-art { opacity: 0; }
.lcl-art { transform-box: fill-box; transform-origin: center; }

.lcl[data-state='loading'] .lcl-stream { visibility: visible; }
.lcl[data-state='loading'] .lcl-stream line { animation: lcl-pour 0.5s linear infinite; }
.lcl[data-state='loading'] .lcl-led { animation: lcl-blink 1.2s ease-in-out infinite; }
.lcl[data-state='loading'] .lcl-steam-group, .lcl[data-state='ready'] .lcl-steam-group { visibility: visible; }
.lcl[data-state='loading'] .lcl-steam { animation: lcl-steam-soft 2.8s ease-in-out infinite; }
.lcl[data-state='ready'] .lcl-steam { animation: lcl-steam 2.4s ease-in-out infinite; }
.lcl[data-state='loading'] .lcl-wave { animation: lcl-wave 0.9s linear infinite; }
.lcl[data-state='ready'] .lcl-drop { animation: lcl-drop 0.55s ease-in 2 both; }
.lcl[data-state='ready'] .lcl-art { opacity: 1; animation: lcl-art 0.7s ease-out 0.15s both; }
.lcl[data-state='error'] .lcl-spill { visibility: visible; }

.lcl-message { min-height: 2.9em; margin: 6px 0 10px; color: var(--lcl-muted); }
.lcl[data-state='ready'] .lcl-message { color: var(--lcl-accent); font-weight: 600; }

.lcl-bar { position: relative; height: 10px; border-radius: 999px; overflow: hidden; background: var(--lcl-cream); box-shadow: inset 0 0 0 1px var(--lcl-glass-edge); }
.lcl-bar-fill { position: absolute; inset: 0 auto 0 0; width: 0; background: var(--lcl-crema); border-radius: inherit; transition: width 0.3s ease; }
.lcl[data-mode='indeterminate'][data-state='loading'] .lcl-bar-fill { width: 35%; animation: lcl-slide 1.4s ease-in-out infinite; }
.lcl-percent { margin: 6px 0 0; font-size: 0.85rem; color: var(--lcl-muted); font-variant-numeric: tabular-nums; }

.lcl-actions { display: flex; justify-content: center; gap: 8px; margin-top: 14px; }
.lcl-actions:empty { display: none; }
.lcl-btn {
  min-height: 44px; padding: 10px 22px; border: 2px solid var(--lcl-accent); border-radius: 999px;
  background: var(--lcl-accent); color: var(--lcl-on-accent); font: 600 0.95rem var(--lcl-font); cursor: pointer;
}
.lcl-btn:hover { filter: brightness(1.1); }
.lcl-btn:focus-visible { outline: 3px solid var(--lcl-focus); outline-offset: 2px; }
.lcl-btn-ghost { background: transparent; color: var(--lcl-accent); }

.lcl-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@keyframes lcl-in { from { opacity: 0; transform: translateY(12px) scale(0.97); } }
@keyframes lcl-pour { to { stroke-dashoffset: -34; } }
@keyframes lcl-blink { 50% { opacity: 0.35; } }
@keyframes lcl-steam { 0% { opacity: 0; transform: translateY(4px); } 45% { opacity: 0.9; } 100% { opacity: 0; transform: translateY(-10px); } }
@keyframes lcl-steam-soft { 0% { opacity: 0; transform: translateY(6px) scaleX(0.9); } 50% { opacity: 0.55; } 100% { opacity: 0; transform: translateY(-12px) scaleX(1.15); } }
@keyframes lcl-slide { 0% { transform: translateX(-100%); } 100% { transform: translateX(290%); } }
@keyframes lcl-wave { to { transform: translateX(12px); } }
@keyframes lcl-drop { 0% { opacity: 1; transform: translateY(0); } 85% { opacity: 1; } 100% { opacity: 0; transform: translateY(var(--lcl-fall, 40px)); } }
@keyframes lcl-art { from { opacity: 0; transform: scale(0.4); } }

/* Reduced motion: from the visitor's system setting, or forced with { reducedMotion: true }. */
.lcl[data-reduced-motion] *, .lcl[data-reduced-motion] { animation: none !important; transition: none !important; }
.lcl[data-reduced-motion][data-state='ready'] .lcl-steam { opacity: 0.7; }
.lcl[data-reduced-motion][data-state='loading'] .lcl-steam { opacity: 0.4; }
@media (prefers-reduced-motion: reduce) {
  .lcl *, .lcl { animation: none !important; transition: none !important; }
  .lcl[data-state='ready'] .lcl-steam { opacity: 0.7; }
  .lcl[data-state='loading'] .lcl-steam { opacity: 0.4; }
}
`
