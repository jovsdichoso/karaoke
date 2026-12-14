// Scores HOW you sing. It does not know the song's real melody.

// Finds the pitch of a short piece of sound (autocorrelation). Returns null if it is not a note.
export function findPitch(samples, rate) {
  const size = samples.length >> 1
  const min = Math.floor(rate / 1000)
  const max = Math.min(size - 1, Math.floor(rate / 80))
  let sum = 0
  let best = null
  for (let lag = 1; lag <= max; lag++) {
    let diff = 0
    for (let i = 0; i < size; i++) diff += (samples[i] - samples[i + lag]) ** 2
    sum += diff
    const score = sum ? (diff * lag) / sum : 1
    if (lag < min) continue
    if (best) {
      if (score < best.score) best = { lag, score }
      else break
    } else if (score < 0.15) best = { lag, score }
  }
  return best ? rate / best.lag : null
}

export const newStats = () => ({ frames: 0, sung: 0, held: 0, energy: 0, lastNote: null })

// Call about 12 times a second while the song plays.
export function addFrame(stats, samples, rate) {
  stats.frames++
  const loudness = Math.sqrt(samples.reduce((total, v) => total + v * v, 0) / samples.length)
  const pitch = loudness > 0.02 ? findPitch(samples, rate) : null
  if (!pitch) {
    stats.lastNote = null
    return
  }
  const note = 12 * Math.log2(pitch / 440)
  stats.sung++
  stats.energy += Math.min(1, loudness / 0.15)
  if (stats.lastNote !== null && Math.abs(note - stats.lastNote) < 0.6) stats.held++
  stats.lastNote = note
}

export function getScore({ frames, sung, held, energy }) {
  const percent = (value) => Math.round(Math.min(1, value) * 100)
  // Songs have music breaks, so singing half of the time already gets full marks.
  const singing = percent(frames ? sung / frames / 0.5 : 0)
  const steady = percent(sung ? held / sung / 0.7 : 0)
  const power = percent(sung ? energy / sung : 0)
  // Little singing means a low total, however good those few notes were.
  const total = Math.round((singing * 0.4 + steady * 0.35 + power * 0.25) * Math.min(1, singing / 40))
  return { total, singing, steady, power }
}
