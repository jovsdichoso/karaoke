# Karaoke

## Run
1. Install Node.js (version 20 or newer)
2. npm install
3. npm run dev
4. Open http://localhost:5173 in Chrome or Edge

## Use
1. Put on headphones
2. Type a song name (needs an API key) or paste a YouTube link, then press "Find song"
3. Press "Turn mic on" and allow the microphone
4. Pick a preset or move the sliders (echo, reverb, bass, treble)

## Score
Keep the mic on while the song plays. The score appears when the song ends, or press
"Finish and score". It measures how much you sing, how steady your notes are and your
voice energy. It does not compare you with the song's real melody. Use headphones,
or the music from your speakers can count as singing.

## Song search (YouTube Data API)
1. Go to https://console.cloud.google.com and create a project
2. Open "APIs & Services" > "Library", enable "YouTube Data API v3"
3. Open "Credentials" > "Create credentials" > "API key"
4. Copy `.env.example` to a new file named `.env.local` and put your key in it
5. Stop the app (Ctrl+C) and run `npm run dev` again

The default limit is 100 searches per day. Pasting a link does not use it.
The key is visible to anyone who opens the site. Before putting the app online,
restrict the key to your website address and to the YouTube Data API.

## Notes
- Use wired headphones. Bluetooth adds a noticeable voice delay.
- With speakers the mic picks up its own sound and can howl.
- The mic works on localhost or an HTTPS site only.
- Set song volume with the YouTube player, voice volume with "Mic volume".
- Some YouTube videos do not allow playing on other sites. Try another upload.
