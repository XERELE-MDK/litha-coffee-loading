// Optional pouring sound, synthesised with Web Audio: no audio file to download.
// Off by default; enabled with { sound: true }. Any failure (autoplay policy, old browser) is silent.

export function createSound() {
  const Ctx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
  if (!Ctx) return null
  let ctx
  let pour

  const ensure = () => {
    ctx ??= new Ctx()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return ctx
  }

  return {
    startPour() {
      try {
        const c = ensure()
        const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
        const data = buffer.getChannelData(0)
        let last = 0
        for (let i = 0; i < data.length; i++) {
          // brown noise: a soft, liquid rumble
          last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
          data[i] = last * 3.5
        }
        const src = c.createBufferSource()
        src.buffer = buffer
        src.loop = true
        const filter = c.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 900
        const gain = c.createGain()
        gain.gain.value = 0.0001
        gain.gain.exponentialRampToValueAtTime(0.06, c.currentTime + 0.4)
        src.connect(filter).connect(gain).connect(c.destination)
        src.start()
        pour = { src, gain }
      } catch {
        /* sound is a bonus, never an error */
      }
    },
    stopPour() {
      if (!pour || !ctx) return
      const { src, gain } = pour
      pour = null
      try {
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25)
        src.stop(ctx.currentTime + 0.3)
      } catch {
        /* already stopped */
      }
    },
    ding() {
      try {
        const c = ensure()
        const osc = c.createOscillator()
        const gain = c.createGain()
        osc.frequency.value = 1046
        gain.gain.setValueAtTime(0.0001, c.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.12, c.currentTime + 0.01)
        gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.6)
        osc.connect(gain).connect(c.destination)
        osc.start()
        osc.stop(c.currentTime + 0.65)
      } catch {
        /* ignore */
      }
    },
    close() {
      this.stopPour()
      ctx?.close().catch(() => {})
      ctx = null
    },
  }
}
