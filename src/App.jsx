import { useEffect, useRef, useState } from 'react'
import { API_KEY, getVideoId, searchSongs } from './youtube.js'
import { createEffects } from './audio.js'
import NeonSign from './NeonSign.jsx'
import Player from './Player.jsx'
import ScoreCard from './ScoreCard.jsx'
import { addFrame, getScore, newStats } from './score.js'
import { AudioLines, AudioWaveform, Drum, Landmark, Mic, MicOff, Music, Headphones, Repeat, Search, Sparkles, Timer, Trophy, Volume2, Waves } from 'lucide-react'

const SLIDERS = [
  ['volume', Volume2, 'Mic volume', 0, 200, '%'],
  ['echo', Waves, 'Echo level', 0, 100, '%'],
  ['delay', Timer, 'Echo delay', 50, 600, ' ms'],
  ['repeat', Repeat, 'Echo repeat', 0, 80, '%'],
  ['reverb', AudioLines, 'Reverb', 0, 100, '%'],
  ['bass', Drum, 'Bass', -12, 12, ' dB'],
  ['treble', AudioWaveform, 'Treble', -12, 12, ' dB'],
]

const PRESET_ICONS = { Clean: Mic, Karaoke: Music, 'Big hall': Landmark, 'Super echo': Sparkles }

const PRESETS = {
  Clean: { volume: 100, echo: 0, delay: 250, repeat: 0, reverb: 0, bass: 0, treble: 0 },
  Karaoke: { volume: 100, echo: 40, delay: 220, repeat: 35, reverb: 25, bass: 2, treble: 2 },
  'Big hall': { volume: 100, echo: 25, delay: 350, repeat: 40, reverb: 70, bass: 0, treble: 0 },
  'Super echo': { volume: 100, echo: 70, delay: 400, repeat: 60, reverb: 30, bass: 0, treble: 0 },
}

export default function App() {
  const [link, setLink] = useState('')
  const [videoId, setVideoId] = useState(null)
  const [error, setError] = useState('')
  const [settings, setSettings] = useState(PRESETS.Karaoke)
  const [micOn, setMicOn] = useState(false)
  const [starting, setStarting] = useState(false)
  const [level, setLevel] = useState(0)
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [score, setScore] = useState(null)
  const [notice, setNotice] = useState('')
  const mic = useRef(null)
  const player = useRef(null)
  const playing = useRef(false)
  const stats = useRef(newStats())

  useEffect(() => {
    mic.current?.update(settings)
  }, [settings, micOn])

  useEffect(() => () => stopMic(), [])

  function finishSong() {
    // About 10 seconds of the song with the mic on.
    if (stats.current.frames < 125) {
      setNotice('To get a score, keep the mic on and sing for at least 10 seconds.')
    } else {
      player.current?.pauseVideo()
      setScore(getScore(stats.current))
      setNotice('')
    }
    stats.current = newStats()
  }

  // YouTube states: 1 = playing, 0 = ended.
  function onPlayerState(state) {
    playing.current = state === 1
    if (state === 1) setScore(null)
    if (state === 0) finishSong()
  }

  function replay() {
    setScore(null)
    stats.current = newStats()
    player.current?.seekTo(0)
    player.current?.playVideo()
  }

  function playSong(id) {
    stats.current = newStats()
    setScore(null)
    setNotice('')
    setVideoId(id)
    setResults([])
    setError('')
  }

  // A YouTube link plays right away. Anything else is a song search.
  async function loadSong(e) {
    e.preventDefault()
    const text = link.trim()
    if (!text || searching) return
    const id = getVideoId(text)
    if (id) return playSong(id)
    setResults([])
    if (!API_KEY) return setError('Add your YouTube API key to search (see README), or paste a video link.')
    setError('')
    setSearching(true)
    try {
      const songs = await searchSongs(text)
      setResults(songs)
      if (!songs.length) setError('No songs found. Try another name.')
    } catch (err) {
      setError(err.message)
    }
    setSearching(false)
  }

  async function startMic() {
    setStarting(true)
    setError('')
    let stream
    try {
      // Turn off call-style processing: it muffles singing and adds delay.
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, latency: 0 },
      })
      const ctx = new AudioContext({ latencyHint: 'interactive' })
      const source = ctx.createMediaStreamSource(stream)
      const update = createEffects(ctx, source)
      update(settings)

      // Level meter and score, both from the raw voice (before effects)
      const analyser = ctx.createAnalyser()
      source.connect(analyser)
      const data = new Float32Array(analyser.fftSize)
      const timer = setInterval(() => {
        analyser.getFloatTimeDomainData(data)
        const peak = data.reduce((max, v) => Math.max(max, Math.abs(v)), 0)
        setLevel(Math.min(100, peak * 150))
        if (playing.current) addFrame(stats.current, data, ctx.sampleRate)
      }, 80)

      await ctx.resume()
      mic.current = { ctx, stream, update, timer }
      setMicOn(true)
    } catch {
      stream?.getTracks().forEach((t) => t.stop())
      setError('Microphone not available. Allow microphone access and try again.')
    }
    setStarting(false)
  }

  function stopMic() {
    if (!mic.current) return
    const { ctx, stream, timer } = mic.current
    clearInterval(timer)
    stream.getTracks().forEach((t) => t.stop())
    ctx.close()
    mic.current = null
    setMicOn(false)
    setLevel(0)
  }

  return (
    <main>
      <NeonSign live={micOn} />

      <form onSubmit={loadSong}>
        <input type="text" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Search a song or paste a YouTube link" aria-label="Song name or YouTube link" />
        <button disabled={searching}><Search aria-hidden="true" />{searching ? 'Searching...' : 'Find song'}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}

      {results.length > 0 && (
        <ul className="results">
          {results.map((song) => (
            <li key={song.id}>
              <button type="button" onClick={() => playSong(song.id)}>
                <img src={song.image} alt="" />
                <span>{song.title}</span>
                <small>{song.channel}</small>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="layout">
        <div>
          <div className="screen">
            {videoId ? (
              <Player videoId={videoId} playerRef={player} onState={onPlayerState} onError={setError} />
            ) : (
              <p><Music aria-hidden="true" />Your song plays here</p>
            )}
          </div>
          {videoId && (
            <div className="finish">
              <button onClick={finishSong} disabled={!micOn}><Trophy aria-hidden="true" />Finish and score</button>
              <p className="hint" role="status">{notice || (micOn ? 'Your score also shows when the song ends.' : 'Turn the mic on to get a score.')}</p>
            </div>
          )}
        </div>

        <section className="mixer">
          <button className={micOn ? 'mic on' : 'mic'} onClick={micOn ? stopMic : startMic} disabled={starting}>
            {micOn ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
            {micOn ? 'Turn mic off' : 'Turn mic on'}
          </button>
          <p className="hint"><Headphones aria-hidden="true" />Use headphones to avoid loud feedback.</p>
          <div className="meter"><div style={{ width: `${level}%` }} /></div>

          <div className="presets">
            {Object.entries(PRESETS).map(([name, values]) => {
              const Icon = PRESET_ICONS[name]
              return (
                <button key={name} className={settings === values ? 'chip on' : 'chip'} onClick={() => setSettings(values)}>
                  <Icon aria-hidden="true" />{name}
                </button>
              )
            })}
          </div>

          {SLIDERS.map(([key, Icon, label, min, max, unit]) => (
            <label key={key}>
              <span><em><Icon aria-hidden="true" />{label}</em><b>{settings[key]}{unit}</b></span>
              <input type="range" min={min} max={max} value={settings[key]} onChange={(e) => setSettings({ ...settings, [key]: Number(e.target.value) })} />
            </label>
          ))}
        </section>
      </div>
      {score && <ScoreCard score={score} onReplay={replay} onClose={() => setScore(null)} />}
    </main>
  )
}
