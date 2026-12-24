let context, noise
const active = new Set()

export function silence() {
  for (const source of active) source.stop()
  active.clear()
}

// The context and the short paper sample are created only after an action.
// The filter changes slightly per stroke, without regenerating the noise.
export function rustle(count = 1, delay = 0, interval = 0.065) {
  if (!window.AudioContext) return
  if (!context) {
    try { context = new AudioContext() }
    catch { return }
    noise = context.createBuffer(1, Math.floor(context.sampleRate * 0.095), context.sampleRate)
    const data = noise.getChannelData(0)
    for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1
  }
  if (context.state === 'suspended') context.resume().catch(() => {})
  const start = context.currentTime + delay
  for (let i = 0; i < count; i++) {
    const src = context.createBufferSource()
    src.buffer = noise
    const time = start + i * interval
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 900 + Math.random() * 1450
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(count > 3 ? 0.085 : 0.13, time + 0.014)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09)
    src.connect(filter).connect(gain).connect(context.destination)
    src.onended = () => active.delete(src)
    active.add(src)
    src.start(time)
  }
}
