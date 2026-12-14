// mic -> volume -> bass -> treble -> speakers, plus echo and reverb on the side.
export function createEffects(ctx, source) {
  const volume = ctx.createGain()
  const bass = ctx.createBiquadFilter()
  bass.type = 'lowshelf'
  bass.frequency.value = 200
  const treble = ctx.createBiquadFilter()
  treble.type = 'highshelf'
  treble.frequency.value = 3000
  source.connect(volume).connect(bass).connect(treble)
  treble.connect(ctx.destination)

  // Echo: a delay that feeds back into itself.
  const delay = ctx.createDelay(1)
  const feedback = ctx.createGain()
  const echo = ctx.createGain()
  treble.connect(delay)
  delay.connect(feedback).connect(delay)
  delay.connect(echo).connect(ctx.destination)

  // Reverb: fading noise used as the sound of a room.
  const room = ctx.createConvolver()
  const length = ctx.sampleRate * 2
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3
  }
  room.buffer = impulse
  const reverb = ctx.createGain()
  treble.connect(room).connect(reverb).connect(ctx.destination)

  return function update(s) {
    volume.gain.value = s.volume / 100
    echo.gain.value = s.echo / 100
    delay.delayTime.value = s.delay / 1000
    feedback.gain.value = s.repeat / 100
    reverb.gain.value = s.reverb / 100
    bass.gain.value = s.bass
    treble.gain.value = s.treble
  }
}
