# Voice and sound for the film stops

These scripts make the files in `public/audio/film`. The site itself never runs them.

```bash
npm install            # once; about 0.5 GB stays in node_modules here, outside the site
npm run voice          # narrator lines, plus resources/js/film/voice.json (when each sentence and word is said)
npm run voice -- try   # also other voices into out/ to compare
npm run sfx            # phone bell, clippers, whoosh (node sfx.mjs chime room writes only those)
node music.mjs <downloaded file> problems 0 52   # a music bed (start, length in seconds), faded at both ends
```

The narrator says exactly the words on the screen. To change them, change the text in the admin panel, put the same sentences in `LINES` in `voice.mjs`, run `npm run voice`, then `npm run build` in the project.
Until then a changed scene shows the new words and stays silent, so what is heard never differs from what is read.

## Sources and licences

| Sound | From | Licence |
|---|---|---|
| Narrator | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), voice `am_michael`, made on this computer | Apache 2.0 |
| When each word is said (`words.mjs`; nothing of it is on the page) | [wav2vec2-base-960h](https://huggingface.co/facebook/wav2vec2-base-960h), run on this computer | Apache 2.0 |
| All sound effects (phone, clippers, door, night and so on) | `sfx.mjs` (generated) | Our own |
| `problems-music.m4a`, `money-music.m4a` | Mixkit track 77, "Running Out of Time" | [Mixkit Stock Music Free License](https://mixkit.co/license/modal/musicFree/): free on websites and online ads; not for TV, radio, CD/DVD or games |
| `turn-music.m4a`, `home-music.m4a` (`node music.mjs out/turn-full.wav home 40 66`), `day-music.m4a` (`node music.mjs out/turn-full.wav day 92 50`) | Mixkit track 587, "Discover" | [Mixkit Stock Music Free License](https://mixkit.co/license/modal/musicFree/), same terms |
