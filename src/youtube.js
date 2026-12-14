// Accepts watch, youtu.be, shorts, live and embed links.
export function getVideoId(link) {
  try {
    const url = new URL(link.trim())
    const host = url.hostname.replace(/^(www\.|m\.|music\.)/, '')
    let id = null
    if (host === 'youtu.be') id = url.pathname.slice(1).split('/')[0]
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]
    }
    return /^[\w-]{11}$/.test(id || '') ? id : null
  } catch {
    return null
  }
}

const key = import.meta.env.VITE_YOUTUBE_API_KEY
export const API_KEY = key === 'paste_your_key_here' ? '' : key

// Titles come back with HTML codes such as &amp; and &#39;
const decode = (text) => new DOMParser().parseFromString(text, 'text/html').documentElement.textContent

export async function searchSongs(query) {
  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    videoEmbeddable: 'true', // skip videos that block other sites
    maxResults: '8',
    q: `${query} karaoke`,
    key: API_KEY,
  })
  const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`)
  const data = await res.json()
  if (!res.ok) {
    const quota = data.error?.errors?.[0]?.reason === 'quotaExceeded'
    throw new Error(quota ? 'Daily search limit reached. Paste a link instead.' : 'Search failed. Check your API key.')
  }
  return data.items.map((item) => ({
    id: item.id.videoId,
    title: decode(item.snippet.title),
    channel: decode(item.snippet.channelTitle),
    image: item.snippet.thumbnails.medium.url,
  }))
}
