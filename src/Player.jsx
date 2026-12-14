import { useEffect, useRef } from 'react'

let api
// Loads YouTube's player script once, so we can tell when a song ends.
function loadApi() {
  api ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT)
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => {
      api = null
      script.remove()
      reject(new Error('YouTube did not load'))
    }
    document.head.appendChild(script)
  })
  return api
}

export default function Player({ videoId, playerRef, onState, onError }) {
  const box = useRef(null)

  useEffect(() => {
    let player
    let gone = false
    const target = box.current.appendChild(document.createElement('div'))
    loadApi().then((YT) => {
      if (gone) return
      player = new YT.Player(target, {
        videoId,
        playerVars: { rel: 0 },
        events: {
          onReady: () => (playerRef.current = player),
          onStateChange: (e) => onState(e.data),
          onError: () => onError('This video cannot play here. Try another one.'),
        },
      })
    }, () => onError('Could not reach YouTube. Check your connection.'))
    return () => {
      gone = true
      playerRef.current = null
      onState(-1)
      player?.destroy()
      box.current?.replaceChildren()
    }
  }, [videoId])

  return <div className="player" ref={box} />
}
