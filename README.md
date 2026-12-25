# Audio Sampler — Selfie Social Society

Hear every procedural sound effect and music track in Selfie Social Society by
selecting its intended replacement file name — whether or not a replacement
file exists yet.

## What it does
- All 30 procedural SFX slots: 10 player emotes, 9 game SFX, 2 ambience,
  1 movement, 8 cat sounds
- 6 music tracks (board-game, home, minigames, plaza, shops, title-screen) —
  the six reference WAV files bundled in `music/`; six documented area-music slots (pond, garden, footbridge, cat-shelter, bank, festival) explicitly show that no reference is bundled here. Uploads can be auditioned without fetching or inventing a reference track.
- Each SFX card shows the intended replacement path (`assets/audio/sfx/<fileId>.wav`;
  .ogg/.wav/.m4a also accepted); each music card shows `assets/audio/music/<fileId>.wav`
- "Play procedural" triggers the game's real Web Audio synthesis engine
  (extracted verbatim from `assets/snug-audio.js`); "Play track" plays the
  bundled music WAV
- Upload your own recording per slot to A/B it against the original
- Search catalog by path, sound, or scene; choose a category; jump to an asset.
- Exclusive catalog A/B track audition, optional looping of up-front music and
  replacement clips, global volume, and a dedicated stop control.
- Upload checks inspect the file container before allowing a canonical game
  filename download. WAV is required for music replacement downloads; recognized
  WAV, MP3, OGG and M4A are accepted for SFX. Audition and game installation are
  separate steps; a recognized container is not a guarantee it decodes.

## Labs: generate your own
- **Sound Lab** — a small synth (wave, pitch sweep, noise, filter, wobble) with
  one-shot presets (coin, jump, pop, whoosh, click, power-up) and a randomizer
- **Music Lab** — composes 12-bar loop-ready tracks in the game's relaxed cozy
  style; pick a mood (Sunny Meadow, Quiet Evening, Playful), key, tempo, and
  melody density, then draft new melodies
- Both labs play instantly and download real WAV files
- **Sound Recipes** — 15 selectable synth recipes built from sine, square,
  sawtooth, and triangle tones, plus four formant voices (Ah, Ee, Oo, Eh);
  play, download, or save any of them as a new slot
- **Foley FX** — 8 procedural foley starters (footstep, whoosh, pop, splash,
  magic sparkle, UI blip, impact, riser) with instant play + WAV download
- **Loop Sequencer** — 16- or 32-step sequencer with 6 instrument rows
  (kick, snare, hats, bass, chord stab, lead/arp); tap a step to cycle
  off → 4 sound variants, each in its own color. Built-in effects rack
  (distortion, 8-bit crunch, LFO, echo, sustain, resonance, reverb) works
  live during preview and bakes into WAVs. Preview has loop autoplay + stop;
  save the pattern as a new music slot
- **Save as new slot** — give a creation its own filename and purpose (e.g.
  what game moment it belongs to); it lands in **My Creations** with its
  intended game path (`assets/audio/sfx/<name>.wav` or
  `assets/audio/music/<name>.wav`), and persists across visits
- **Export game music pack** — one click zips every saved music track whose
  filename or purpose names a game scene (title-screen, home, plaza, shops,
  minigames, board-game) into `game-music-pack.zip` using `assets/audio/music/<scene>.wav` paths; newest track wins per
  scene, anything ambiguous is left out

## Run it
Open `index.html` in a browser — it's self-contained apart from the `music/`
folder, which must sit next to `index.html`.

## Notes
- Game repo: `Kmberry1989/selsocsoc` (the game itself; this tool is separate)
- This sampler catalogs procedural SFX; it does not automatically mirror installed files from a later game revision.
- Replacement SFX belong in the game's `assets/audio/sfx/` folder; replacement
  music belongs in `assets/audio/music/`

## Verification
Run `node tests/catalog-contract.cjs` for script syntax, canonical path, file
container, loop, volume, cancellation, and failure handling checks. Run
`node tests/catalog-smoke.cjs` with Playwright and installed Chromium to exercise
the actual entry point (set `CHROMIUM_PATH` to override the browser executable).
No authored tracks were generated for these checks.
