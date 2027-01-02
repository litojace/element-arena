# Music

The soundtrack is recorded (owner, 8 Dec 2026): thirteen tracks, the premiere film's own, and eight quiet pieces the story is read to: two songs each for the Lobby, raids and the Spire, four for PvP, and three endings; eight the owner made with Gemini and five made with ElevenLabs Music, cut to loop and levelled here ("The recordings" below). It is the only music in the game: nothing is synthesized. Until a scene's recording is decoded, the music is quiet; there is no stand-in.

The synthesized tunes that came before (the retro set of 26 Nov 2026: Pocket Parade, Hopscotch Heroes, Big Friendly Trouble, Skyward Steps and the result jingles, in `adventure-score.ts`, `pro-score.ts`, `music-score.ts` and `pro-synth.ts`) stood in while a recording loaded, and for good once a decode failed. On 9 Dec the owner, on the newest TestFlight build, still heard them on their iPhone, so they were taken out of the game completely ("Why the iPhone played the old tunes" below). The Lobby's song plays across the hub, the Plaza included, so going between them doesn't restart it (owner, 26 Nov 2026). Spire floors play the Spire's song (`battle-music.ts`).

## The recordings

| Theme        | Plays                                                                | File                     | Length                                           | Level in the mix |
| ------------ | -------------------------------------------------------------------- | ------------------------ | ------------------------------------------------ | ---------------- |
| lobby        | The Lobby, the Plaza and every menu                                  | `music/lobby.m4a`        | 171.4 s, 75 whole bars, looped                   | 0.294 (−10.6 dB) |
| lobby-stroll | The Lobby, the Plaza and every menu, in turn                         | `music/lobby-stroll.m4a` | 153.6 s, 64 whole bars, looped                   | 0.221 (−13.1 dB) |
| pvp          | PvP, first of four in turn: duels, 2v2, free-for-all, bots, practice | `music/pvp.m4a`          | 178.7 s, the whole song, looped                  | 0.363 (−8.8 dB)  |
| pvp-alt      | PvP, in turn ("Every place's songs take turns" below)                | `music/pvp-alt.m4a`      | 166.0 s, 101 whole bars, looped                  | 0.458 (−6.8 dB)  |
| pvp-funk     | PvP, in turn                                                         | `music/pvp-funk.m4a`     | 165.0 s, 88 whole bars, looped                   | 0.346 (−9.2 dB)  |
| pvp-hero     | PvP, in turn                                                         | `music/pvp-hero.m4a`     | 180.0 s, the whole song (120 bars), looped       | 0.338 (−9.4 dB)  |
| raid         | All seven raid bosses, the whole fight                               | `music/raid.m4a`         | 176.2 s, the whole song, looped                  | 0.38 (−8.4 dB)   |
| raid-charge  | All seven raid bosses, in turn                                       | `music/raid-charge.m4a`  | 160.0 s, 96 whole bars, looped                   | 0.266 (−11.5 dB) |
| spire        | Spire floors                                                         | `music/spire.m4a`        | 179.6 s, the whole song, looped                  | 0.355 (−9.0 dB)  |
| spire-climb  | The Spire, in turn                                                   | `music/spire-climb.m4a`  | 176.4 s, 97 whole bars, looped                   | 0.331 (−9.6 dB)  |
| victory      | A win, once                                                          | `music/victory.m4a`      | 7.5 s: from the full band's downbeat, 1.5 s fade | 0.351 (−9.1 dB)  |
| defeat       | A loss, once                                                         | `music/defeat.m4a`       | 9.6 s: the slow opening, 2.6 s fade              | 0.249 (−12.1 dB) |
| draw         | A draw, and the end of a match you watch, once                       | `music/draw.m4a`         | 5.4 s: the opening, 1.0 s fade                   | 0.343 (−9.3 dB)  |

The files live in `apps/client/src/music/` and are listed in `music-files.ts`. Spectators get the draw at a match's end, as before (`battle-music.ts`). A raid plays one track for the whole fight (owner, 8 Dec), and the Spire one for the whole climb.

### How they were cut

The owner's Gemini files are three-minute songs with a soft intro and an ending (MP3, 192 kbps, about −12 LUFS, peaks just over 0 dBFS). The backgrounds play whole (owner, 8 Dec: Gemini's intros already bring them in softly): only the digital silence at each end is trimmed (under −60 dBFS: 0.05 to 0.1 s at the start, 0.1 to 2.5 s at the end), with a 5 ms ramp at each end so the jump from the ending back to the intro has no click. They loop as a whole (`AudioBufferSourceNode.loop` over the buffer). The results were cut where the owner asked (8 Dec): the victory from its celebratory climax, the defeat's slow opening, the draw's opening, each with a short fade.

**The Lobby's song since 22 Dec** is the owner's new Gemini file (173.5 s, MP3), cut to repeat smoothly (owner: "nhớ fade in out gì đó cho hợp lý để repeat nhạc nền được mượt nha"). It keeps one tempo, 105 BPM, so the loop is exactly 75 bars (171.432 s from 0.030 s) and the beat runs on over the joint. The last two bars ease off by 4 dB, the first two beats come in from −9 dB, and a soft room on the last two bars rings on into the first, so no gap opens between them. Level: −3.4 dB, no limiter (−16.0 LUFS, true peak −2.7 dBTP); its gain matches the old song's average through a phone's range. `scripts/music/loop-lobby.py` makes it from `src.wav` (the MP3 decoded at 44.1 kHz), then `ffmpeg -i loop.wav -c:a aac -b:a 124k -movflags +faststart lobby.m4a`.

**From 10 to 22 Dec** it was Arena Stance, which the owner chose (V1 of the versions offered) and listened to at its loop: as it is, no extra fade. From the owner's Gemini file (178.5 s, MP3): the digital silence trimmed (0.08 s to 176.12 s; it ends on a hard stop), slowed to 92% (`atempo=0.92`) and warmed (+2 dB of bass at 150 Hz, −3 dB of treble at 6 kHz, a low-pass at 9 kHz), loudness-normalised (`loudnorm=I=-16:TP=-1.5:LRA=11`, which lands at −15.5 LUFS), with the same 5 ms ramp at each end, then AAC at 124 kbps:

    ffmpeg -ss 0.08 -to 176.12 -i Arena_Stance.mp3 -af "atempo=0.92,bass=g=2:f=150,treble=g=-3:f=6000,lowpass=f=9000,loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.005,areverse,afade=t=in:d=0.005,areverse" -ar 44100 -c:a aac -b:a 124k -movflags +faststart lobby.m4a

Its gain (0.563) puts its average through a phone's range level with the other backgrounds (−36.4 dB, its 3 s median −36.4 and 90th percentile −34.5, as theirs). Warmer and with more contrast than the others, its loudest 50 ms sits higher: −24.1 dB against their −28 to −30, still 3 dB under a skill.

**Every place's songs take turns** (`music/song-turns.ts`), each once before any comes round again: PvP's four (owner, 22 Dec: "luân phiên thay đổi cho đỡ nhàm chán pvp"; four since 30 Dec: "lấy cả hai bài, vì mình sẽ luân phiên đổi nhạc và mỗi trận cũng nhanh nên ko sợ bị mệt"), and since 30 Dec two each for the Lobby, raids and the Spire (owner: "lấy cả ba bài nhạc mới"). Another song is its name in that file's list, plus its file in `music-files.ts`. When a place changes song:

- **PvP and raids:** one song from start to end; the next fight has the other. **The Spire:** one song a climb, all its floors, as a climb is one match. The turn passes back in the hub after the result, where the next song is decoded; a fight left halfway doesn't use it up. Each place keeps its own turn.
- **The Lobby** (and the Plaza and menus): one song a visit, the other the next time the game opens. It never changes while you stand there, nor after a match: the Lobby's song stays decoded through the fight, so it is there at once on the way back, and another would mean decoding about 40 MB each time.

**What has no turns:** the three endings are one each. No boss, finale or story stage has a song of its own: every raid boss, a story stage's too, plays the raids'; a story stage with no boss plays PvP's; the title screen plays the Lobby's.

The turn is kept on the device. It is kept by the song's name, so a turn saved by the two-song builds carries on, and a build that doesn't know the name starts from the first song. **PvP's second song**, `pvp-alt.m4a`, is the owner's Gemini file (175.7 s) without its opening: a short riser and hit, then nearly four seconds of quiet with three count-in ticks. It starts at 6.405 s, where the band comes in, and runs 101 bars at 146 BPM; the three ticks moved to the end, over the last note's tail, so they count the band in again at each repeat. Level −3.3 dB, no limiter (−16.1 LUFS, true peak −1.1 dBTP); its gain matches the first song's average through a phone's range. `scripts/music/loop-pvp-alt.py` makes it from `src.wav`, then the same `ffmpeg` line as the Lobby's.

**The ElevenLabs songs** (30 Dec), `pvp-funk`, `pvp-hero`, `lobby-stroll`, `raid-charge` and `spire-climb`, were made with ElevenLabs Music (180 s each, MP3 at 192 kbps) from written prompts. The source files are not in the repo. `scripts/music/loop-generated.py <song> <its .mp3> <folder>` makes each `.m4a` in one step (cut, level, encode) and checks it was given the right file (its sha256). Each keeps one tempo from start to end, measured from its attacks: 128.00, 160.00, 100.00, 144.00 and 132.00 BPM.

- `pvp-funk` runs from the band's entry (7.5 s) to its last fill (172.5 s), 88 bars. Its quiet four-bar intro and its outro are left out, as they would open a 7.5 s hole at each repeat. The fill lands on the groove as it does inside the song: the level either side of the joint, sixteenth by sixteenth, is that of the same place at bar 16 to within 4 dB, mostly 1. Its two lighter breaks (bars 25 to 32 and 57 to 64 of the loop) stay. Gain −3.3 dB, no limiter: −16.1 LUFS, true peak −2.2 dBTP.
- `pvp-hero` plays whole, 120 bars. It has no ending: its chorus stops at bar 120 on the last chord of its round of four (E), and bar 1 starts the round again (B). A soft room on the last bar (`loop_kit.py`, the Lobby's) rings into the first, so the chorus doesn't stop dead against the sparer opening riff. Gain −5.5 dB, no limiter: −16.2 LUFS, true peak −4.3 dBTP.
- `lobby-stroll` runs from the bass's entry (19.2 s) to the bar before its ending (172.8 s): 64 bars, sixteen rounds of its four chords (C, A minor, F, G). The quiet eight-bar intro is left out: at each repeat the song would drop away for 19 s. Gain −2.6 dB, no limiter: −16.0 LUFS, true peak −3.3 dBTP.
- `raid-charge` runs from its first full phrase (13.3 s) to the bar before its last hit (173.3 s): 96 bars, twelve phrases of eight, all over A. Its peak falls back to a lighter phrase at the joint, as it does inside the song at bar 40. Gain −4.5 dB, no limiter: −16.1 LUFS, true peak −4.6 dBTP.
- `spire-climb` plays whole but for its last hit: 97 bars, as bar 80 is a one-bar break. It ends on the last chord of its round (D) and starts the round again (B minor), as it does all through the song. Gain −4.0 dB, no limiter: −16.1 LUFS, true peak −3.8 dBTP.

**Their license** (ElevenLabs' [Music Terms](https://elevenlabs.io/music-terms), last updated 9 Oct 2026, read by the session coordinating 2.0 on 30 Dec 2026):

- The Starter plan they were made on allows all online and offline commercial use except film, TV, radio and Studio Games. A game with under $500,000 of revenue since its first release, by a developer with under $1,000,000 a year from games, is an Indie Game, not a Studio Game; past that there are 60 days to change plan (section 4.7).
- No attribution is required on Starter, and a song keeps the terms of the plan it was made on (1.5).
- Not allowed: music streaming services (Spotify and the like), film, TV, and offering the songs as a library for others to use (4.2).

The five files are for this game only and are not licensed for reuse, though the repository is public.

Each of the five is a whole number of AAC frames, so a decoder that ignores the end trim leaves no gap at the joint. Where that would move the beat more than 2 ms there (`raid-charge`, `spire-climb`: 8 to 9 ms), the script stretches the loop to fit, by 0.005% (a tenth of a cent).

All are AAC in .m4a at 44.1 kHz stereo, 128 kbps but the first Lobby song's, `pvp-alt`'s and the ElevenLabs songs' 124 kbps, which iPhone and Android play: about 2.4 to 3 MB a background, 0.1 to 0.16 MB a result. Loudness, measured with ffmpeg's EBU R128 meter: pvp, raid and spire −16.1 LUFS (true peak −1.4 to −3.5 dBTP), the Lobby −16.0 LUFS (true peak −2.7 dBTP), the results −15.0 to −15.2 LUFS (true peak −1.5 to −4.3 dBTP; the draw through a limiter).

### Level in the game

A recording is much denser than a synthesized tune: at the same LUFS it sits 7 to 10 dB louder through a phone's speaker range. So each carries a gain (`MUSIC_TRACKS`), set by rendering offline in Chromium through the music bus at the default slider and its limiter, and measuring through a phone speaker's range (300 Hz to 9 kHz), over the whole file. They first matched the synthesized Lobby (−31.5 dB at a 35% slider played straight); the owner found that too loud, even with the slider low (8 Dec), so the gains came down 2 dB and the slider became perceptual ("Volume" below). At the default slider now:

| Theme        | Recording, phone range (dB) | Loudest 50 ms (dB)                 | Before 8 Dec's change (dB) | Synthesized tune, then (dB) |
| ------------ | --------------------------- | ---------------------------------- | -------------------------- | --------------------------- |
| Lobby        | −36.4                       | −24.1 (since 10 Dec; −28.3 before) | −31.5 (loudest −23.4)      | −31.0 (loudest 50 ms −24.0) |
| Lobby stroll | −36.4                       | −30.5                              |                            |                             |
| PvP          | −36.4                       | −30.1                              | −31.5 (−25.2)              | −32.5 (−24.7)               |
| PvP funk     | −36.4                       | −29.4                              |                            |                             |
| PvP hero     | −36.4                       | −32.5                              |                            |                             |
| Raid         | −36.4                       | −29.3                              | −31.5 (−24.3)              | −33.4 (−26.1)               |
| Raid charge  | −36.3                       | −30.5                              |                            |                             |
| Spire        | −36.4                       | −29.1                              | −31.5 (−24.2)              | −33.1 (−25.9)               |
| Spire climb  | −36.3                       | −32.1                              |                            |                             |
| Victory      | −34.8                       | −30.2                              | −29.9 (−25.2)              | −31.6 (−26.9)               |
| Defeat       | −34.9                       | −29.4                              | −30.0 (−24.5)              | −33.9 (−29.1)               |
| Draw         | −34.8                       | −27.2                              | −29.8 (−22.2)              | −33.1 (−26.4)               |

(The five ElevenLabs songs, 30 Dec: rendered the same way next to `pvp`, whose reading in that run was 0.5 dB over its row here for the average and 0.8 dB for the loudest 50 ms; theirs are given less the same. `scripts/music/measure-levels.mjs` measures.)

A skill's loudest 50 ms at the default sliders is −21 dB and an ultimate's −16 ("Volume"): the music's loudest moments now sit 6 to 9 dB under a skill.

### Starting and stopping

A recorded background starts at full level at its first note: its own soft intro brings it in (owner, 8 Dec; `pvp-alt`, `pvp-funk`, `lobby-stroll` and `raid-charge` start with the band, their intros cut), at the first start (once the first tap unlocks the audio on an iPhone), as a match starts and back in the Lobby after a result. The theme being left fades out (a time constant of 0.25 s, 0.08 s into a result), so nothing cuts off. A result comes in within 0.12 s.

### The music the story is read to

Each chapter's comics are read to one quiet piece (owner, 2 Jan 2027: "mỗi chương có 1 bài khác nhau"; what it must never cover, and the owner's words: [story-audio/direction.md](story-audio/direction.md)). A story comic holds the scene's song down (`audio.holdMusic`) and plays its piece instead, under its own sounds and its place's ([audio/story-soundscapes.md](audio/story-soundscapes.md)). The map has the Lobby's song, a story stage a fight's.

| Piece  | File (`story/music/`) | Loop    | Gain   | Size   |
| ------ | --------------------- | ------- | ------ | ------ |
| 1      | `reading-ch1.m4a`     | 160.0 s | 0.0546 | 820 KB |
| 2      | `reading-c2.m4a`      | 153.6 s | 0.0714 | 790 KB |
| 3      | `reading-c3.m4a`      | 151.5 s | 0.066  | 791 KB |
| 4      | `reading-c4.m4a`      | 152.6 s | 0.0734 | 783 KB |
| 5      | `reading-c5.m4a`      | 160.0 s | 0.0793 | 822 KB |
| 6      | `reading-c6.m4a`      | 164.6 s | 0.0841 | 846 KB |
| 7      | `reading-c7.m4a`      | 169.5 s | 0.0717 | 868 KB |
| finale | `reading-finale.m4a`  | 174.6 s | 0.0681 | 893 KB |

- **Written as notes, in code,** in `scripts/music/story-reading/`: `compose.py` writes chapter 1's, `engine.py` plays the other seven from the score in `pieces.py` (run it second: it brings each to chapter 1's loudness). Instruments and their license: `story/music/CREDITS.md`.
- **Cut by `cut.py`** there, which prints the loop and the gain. An AAC file has silence at both ends, so each holds half a second of its loop again at each end, and the game loops between them.
- **Level:** the loudest 1% of 50 ms at −44 dB in a phone's range (300 Hz to 9 kHz) at the default Music slider, as the owner heard it. That counts the 6.5 dB that the music bus's limiter adds to all it plays (its make-up gain).
- **The joint,** measured in Chromium through the game's own player (`scripts/sounds/measure-reading.spec.ts`): no gap, its step smaller than the music's own quickest, its change of sound within what each piece's notes do elsewhere.
- **The last thing a comic asks for:** downloaded once every page is drawn, at low priority, and not at all with the music off.
- **One piece decoded at a time, at 16 kHz:** 19 to 22 MB, let go as the comic closes, before a fight loads. None holds anything to hear over 8 kHz (−53 dB and less of its energy).
- **It remembers where it was** for as long as the game is open (`music/reading-song.ts`).

### The premiere's

The story's film ([story-introduction.md](story-introduction.md)) has one song of its own, `music/premiere.m4a` (42.0 s, AAC 128 kbps, 48 kHz, peak −3 dBFS). It is no theme: it is made for one film, plays once and never in turn with another. `music/film-song.ts` plays it through the music's bus and keeps it with the pictures; `story/premiere/song.ts` has its gain.

`scripts/music/cut-premiere.py` makes it in one step from an ElevenLabs Music piece (76.0 s, MP3; the source isn't in the repo, and the script checks its sha256) and prints the gain. The piece runs at 120 BPM, as the film does, so its bars fall on the film's pictures. Two stretches of it are used, each from a bar line: bars 6 to 16 from the first picture to the wrong note (22 s), and bar 32 to its end from the song's return (26 s), so that its own last chord lands on the title.

**Its loudness is led along one curve** (owner: "làm những lúc chuyển to nhỏ mượt hơn", "m check coi là nhạc nền âm lượng đều chưa"). By itself the piece swells and thins. The script measures that over 3 s (BS.1770), takes it out, and lays one slow curve on: even from the start, a little softer under the seven Keepers, and 3.7 LU up as you walk off. It comes in over 2.5 s, goes in 1.5 s before the wrong note and comes back over 2.5 s. Measured in the film: −51 to −46 LUFS over 1.5 s, with the voices and notes 8 to 19 dB over it.

The film's times stand in the script (`WRONG`, `BACK`, `LENGTH`), and `tests/unit/premiere-song.test.ts` holds them to `premiere/timing.ts` and to the file's length. License: as the five ElevenLabs songs', above (the same account and Starter plan). It is for this game only and isn't licensed for reuse.

### Before the first tap

The audio starts as soon as the browser lets it: `audio.start()` makes and resumes the audio context at launch, and again on the first tap, key or return to the page.

- **On the web** (Safari, Chrome, the installed web app on an iPhone), browsers keep page audio off until the player first touches the page, so the music starts on that first tap. A page can't change that. Chrome on Android lets an installed web app (added to the home screen) play without one.
- **In the iOS app** the Lobby plays at launch with no tap (owner, on an iPhone with the TestFlight build, 8 Dec). Capacitor 8.6.2 builds its web view with `mediaTypesRequiringUserActionForPlayback = []` (`CAPBridgeViewController.swift`, line 125), which lifts the rule, and nothing in `capacitor.config.ts` or `apps/client/ios` sets it back. WebKit has had reports of a web view's audio context still starting suspended on some iOS versions; the first tap still starts it there.
- On an iPhone, WebKit plays Web Audio as "ambient" sound: the silent switch mutes it, and it mixes with the player's own music app instead of stopping it.

### Back from the background (iPhone)

Going Home and coming back through the app switcher could leave every sound gone, music and effects (owner, on TestFlight bb35cd7, 9 Dec). WebKit can hand a page's audio context back dead after the app was in the background: stuck in its own "interrupted" or "suspended" state, with a `resume()` that never settles, or "running" with its clock stopped and nothing coming out (WebKit bugs 243727, 276016, 281566, 291892). Not reproduced in the cloud containers (no iOS WebKit there); confirmed on an iPhone by the owner on TestFlight build 2413302 (10 Dec): back from Home and the app switcher, a lock and unlock, Siri and a call, the music and the effects all come back. What `audio.ts` does since 9 Dec:

- **Going to the background** (the page hidden, `pagehide`): the context is suspended.
- **Back in front** (the page shown, `focus`, `pageshow`): it is resumed, and 0.6 s later its clock must have moved. If it hasn't, the context is suspended and, 0.25 s later, resumed once more (what brings WebKit's back in bug 276016). Still stopped after that, the context is closed and **a new one is made**: the music and effects buses and the court's ambience again, the scene's song from its start. The decoded songs are kept (a buffer plays in any context), so nothing is fetched or decoded again and the memory stays as it was.
- **An interruption while the game is in front** (a call, Siri, another app's sound): when the context leaves "running", it is resumed, but at most three times, 2 s apart, until the game is next shown; a tap or key always asks again. Answering every state change made thousands of resumes a second when WebKit kept bouncing a resumed context back to "interrupted" after the app switcher, each one audio-session work on its main thread, and the game all but froze (owner, 10 Dec, TestFlight e16e0fc; `audio-startup.test.ts` counted 2,002 resumes in 10 s before, 6 at most now).

### Loading and memory

The music is decoded ahead so it is there at once (owner, 9 Dec: "ráng làm cho nhạc mới có sẵn liền nha"): at launch the Lobby's song first, then a duel's (PLAY most often goes to one) and the three endings, one after another in the background (`audio.ts` `warm`, `WARM_ORDER`). Only one battle song is kept decoded, so this warm-up skips a duel's once a match has asked for another (`MusicLibrary.warm`). The startup curtain over the Lobby waits for the Lobby's song (`curtainWaitsForMusic`, up to 6 s once the scene is complete; it plays under the title screen too), so the Lobby opens to its music (`startup-curtain.spec.ts`, "the Lobby opens to its song"). A raid's or the Spire's song decodes from its room (`audio.prepare`, `matchMusic`), and a match's loading screen waits until its songs are decoded and no other is downloading or decoding (`audio.idle`), with no cap of its own (only the loading screen's 20 s, docs/match-preload.md), so a fight never opens quiet for a decode still under way and none decodes in a fight (`match-nothing-loads.spec.ts`). Where a song can't be had (its download or decode failed, or a browser that can't decode AAC, as CI's Chromium), that fight is quiet: there is no other music, and it isn't asked for again until the hub. A theme whose recording isn't ready is quiet (the theme being left fades out), and the recording comes in when it is decoded; a result that comes more than 3 s after its moment stays quiet. With the music slider at 0 nothing downloads; turned up, they load and the scene's comes in. The service worker keeps the files once played (on the device's disk, not in memory: `arena-music-v1`, songs only, at most 16, and `arena-sounds-v1` for the short sounds, `sounds/audio-caches.ts`; until 30 Dec the 200 short sounds shared its ten places and pushed the songs out), not in the install; their names carry a content hash. (The iOS app has no service worker: its files are in the app.)

Songs decode **one at a time** (`MusicLibrary`; the downloads run side by side): a room asks for four, and iOS's WebKit has failed, even crashed, decoding several at once (WebKit bug 227636). A failed download or decode is tried again, but never in a fight (nothing may be fetched there): the Lobby's song a few times, 3 s apart, and every song once the player is back in the hub and a scene or room asks for it. Nothing turns the recordings off for good. (CI's Chromium can't decode AAC at all. So the visual harness answers every song's URL with a two-second silent WAV, which every Chromium decodes, and the music loads there as it does on a phone: `tests/visual/song-stand-in.ts`. Before that, 20 Dec, every decode failed on CI and the Lobby's song was asked for again three times on every page, which a test that counts requests saw.)

The recordings decode at 32 kHz (`DECODE_RATE`, through an `OfflineAudioContext`; a buffer plays in any context): the AAC files carry nothing above about 17 kHz, and what is between 16 and 17 kHz sits about 48 dB under the loudest band. A three-minute song then takes about 46 MB instead of 69 MB at a phone's 48 kHz. Where a browser can't make a 32 kHz context, or the decode at 32 kHz fails, the song decodes at the audio context's own rate.

Kept decoded: the Lobby's and the three endings always, and one battle track (a PvP, raid or Spire song), the one asked for last (`MusicLibrary`). Asking for another battle track drops the last one before the new one decodes, and a battle track asked for earlier that finishes decoding later (the launch's duel song, after a raid room asked for the raid's) is not kept. Measured in Chromium (9 Dec, decoding the files at 32 kHz; frames × 2 channels × 4 bytes):

| Song         | Frames    | Decoded | Decode time (cloud container)                     |
| ------------ | --------- | ------- | ------------------------------------------------- |
| lobby        | 5,485,824 | 43.9 MB | not measured (22 Dec, worked out from its length) |
| lobby-stroll | 4,915,200 | 39.3 MB | not measured (30 Dec, worked out from its length) |
| pvp          | 5,717,215 | 45.7 MB | 638 ms                                            |
| pvp-alt      | 5,312,877 | 42.5 MB | not measured (22 Dec, worked out from its length) |
| pvp-funk     | 5,280,032 | 42.2 MB | not measured (30 Dec, worked out from its length) |
| pvp-hero     | 5,760,035 | 46.1 MB | not measured (30 Dec, worked out from its length) |
| raid         | 5,638,079 | 45.1 MB | 532 ms                                            |
| raid-charge  | 5,120,279 | 41.0 MB | not measured (30 Dec, worked out from its length) |
| spire        | 5,746,176 | 46.0 MB | 726 ms                                            |
| spire-climb  | 5,643,378 | 45.1 MB | not measured (30 Dec, worked out from its length) |
| victory      | 240,000   | 1.9 MB  | 36 ms                                             |
| defeat       | 307,200   | 2.5 MB  | 45 ms                                             |
| draw         | 172,800   | 1.4 MB  | 26 ms                                             |

Kept at once: at most 50 MB always (the visit's Lobby song, 43.9 or 39.3 MB, and the endings 5.8 MB) and at most 46 MB more, about 96 MB in every place: a second song adds nothing, as only one of a place's is decoded. Keeping all thirteen would take about 443 MB (with the seven of 9 Dec, 188 MB, the renderer's resident memory grew by 281 MB decoding them, with the measuring script's own copies of the files): too much next to a battle's textures on an older iPhone, where WebKit ends a page's process under memory pressure (9 Dec). Decoding the backgrounds in mono would halve them, but the songs are mixed in stereo; a lower rate would cut what the files carry above its half. Not measured on an iPhone.

### Why the iPhone played the old tunes

**The cause (found 9 Dec, after the stand-in was gone and the TestFlight build went quiet):** in the iOS app, Capacitor serves the game's own files (`WebViewAssetHandler.swift` in `@capacitor/ios`), and it answers an audio file (`m4a`, `mp3` and other "media" extensions) with a plain `URLResponse`, without an HTTP status, while every other file gets an HTTP 200. WebKit's `fetch` reports such an answer as status 0, `ok` false, though the whole file is there (Safari does the same for a `file://` URL). The game's download took `ok` at its word, so on the iPhone every song failed: the synthesized stand-in played, and once it was gone, nothing. Since then a status-0 answer with bytes counts (`readSong` in `music-files.ts`); only an HTTP error or an empty answer fails. Confirmed on an iPhone by the owner: the music plays on TestFlight build bb35cd7 (9 Dec). On the web, Render answers with HTTP 200 and the recordings always played.

What was found first, before that cause was known:

The owner heard the synthesized tunes on the TestFlight build on 9 Dec. Checked then: Xcode Cloud's archives since 51de8ca (8 Dec, 10:40 AM PT) carry the recordings; the files are AAC-LC in an M4A container, which iOS decodes; the iOS app has no service worker to serve an old copy. Not reproduced on an iPhone (there is no iOS WebKit in the cloud containers): the cause, from the code, is how the stand-in worked. A theme waited only 0.8 s for its recording, less than a three-minute song's decode can take on a phone, and then played the synthesized tune; one failed decode turned the recordings off and played the synthesized tunes for every scene until the app restarted; a failed load counted as ready, so a match began on the synthesized tune; and a late result kept its synthesized jingle. On the phone, a decode could fail through the 32 kHz context or the four songs a room decoded at once. Since 9 Dec the stand-in is gone, the songs decode one at a time, a failed 32 kHz decode tries the context's own rate, and failures are retried.

## Volume

The music and the effects each have a bus: the Settings slider's level times a gain (`MIX` 1 for music, `SFX_GAIN` 0.52 for effects), then a safety limiter (a compressor at −14 dB for music, −10 dB for effects, ratio 12, 1 ms attack). The Music slider plays as its square (`musicLevel`; owner, 8 Dec: low was still loud): 0 is silent and 100% full as before, 50% a quarter (−12 dB), 30% −21 dB, 10% −40 dB; the effects slider is straight. A player who never moved the sliders hears 50% music (a quarter's level: 2.9 dB under the 35% played straight it was) and 60% effects. A saved Music level keeps its place on the slider, so it now plays quieter: 35% by 9 dB, 10% by 20 dB, 100% the same. Raid boss cues go through the effects bus too.

Until 26 Nov 2026 the defaults were 12% music (at a gain of 0.5) and 30% effects (at 0.26), which put the music near −53 dB: too quiet on a phone even with the slider full (owner, 26 Nov). Measured offline in Chromium, with the limiters, after they settle (a compressor starts with its gain still moving, and Web Audio's adds a little makeup gain under its threshold):

| At the default sliders           | Before (dB) | Now (dB)   |
| -------------------------------- | ----------- | ---------- |
| Music, average (Lobby to Spire)  | −52 to −55  | −30 to −33 |
| A basic attack, loudest 50 ms    | −37         | −26        |
| A skill, loudest 50 ms           | −33         | −21        |
| An ultimate, loudest 50 ms       | −27         | −16        |
| A hit (12 damage), loudest 50 ms | −34         | −22.5      |

The music sits under the skills, as it did, but much less far under. The worst case found, a knockout you take every half second over the raid's busiest phase with both sliders full, peaks at −0.5 dBFS; at the default sliders, −2 dBFS.

## Courts have no background sound

No court has an ambience: no crowd, sea, forge or wind under a match, and no drum on a knockout (owner, 10 Dec, after hearing "a strange background sound" in matches: "bỏ hết mấy cái tiếng đó đi. Xoá luôn đừng bao giờ thêm lại nếu có design sân mới"). A match plays its recorded song and the effects, nothing under them. The synthesized ambience (`court-ambience.ts`, `audio.setAmbience`, `audio.cheer`) was deleted, and `tests/unit/no-court-ambience.test.ts` fails if it, or any sound keyed to the court, comes back. A new court is designed without one.

## Sound effects

Skills, raid bosses, hits and the story are recordings ([docs/audio/skill-sounds.md](audio/skill-sounds.md), [docs/audio/game-sounds.md](audio/game-sounds.md), and below). Every recorded sound also has a synthesized recipe, which plays when its file can't be had; the effects without a recording play their recipe always (`sfx.ts`): a recipe is up to eight short layers, each a tone or filtered noise with its own pitch and filter sweep, and nothing downloads. Each sound costs a handful of Web Audio nodes, released when it ends.

### Recorded sounds: the story's

The story's sounds are recordings (owner, 21 Dec: "Tiếng cốt truyện trước", the story first). These are the comic's hum, sour note, breeze, snore, burst, dirt patter, page turn and bubble pop, and the star reveal's tings, whoosh and chime.

- **The files:** CC0 recordings from OpenGameArt, cut, levelled and encoded as AAC .m4a, a few kilobytes each, in `apps/client/src/sounds/`. `CREDITS.md` there has each one's source, author and licence; `scripts/sounds/cut-story-sounds.py` remakes them.
- **The data:** `sounds/files/` holds each set's files and levels, `sounds/sound-files.ts` lists the sets (`SOUND_FILES`) and which cue plays which (`CUE_SOUNDS`). The comic's cues, each with its recording, are in `story/comic/cues/` ([story-comics.md](story-comics.md), "A new sound").
- **Playback:** they go through the effects bus like the synthesized effects (`audio.ts` `sfx`), so the Effects slider and mute apply.
- **Loading:** none at launch. The screen that plays some asks for them before it shows (`audio.prepareSounds`): a comic its own (`comicRecordings`; it shows once its pictures and its sounds are in, at most 3 seconds after the pictures), a story stage its stars' behind the loading screen (`matchSounds`). So none loads when it is due, and a player who never opens the story fetches none. Until 22 Dec all 13 were loaded at launch, with the story still off: 151 KB, 2.2 MB decoded at 48 kHz.
- **One decode at a time,** songs and sounds in one line (`music/decode-line.ts`): iOS's WebKit has crashed decoding several at once.
- **A missing file:** if a file can't be had, its synthesized recipe plays instead (CI's Chromium, which has no AAC decoder, hears the recipes).
- **Levels:** each was fitted to the loudest 50 ms of the recipe it replaced, measured through a phone's range as above, but the hum and the sour note: they sit 6 dB under the KRUMP on a phone, far over their recipes, which are below what a phone speaker plays. How to measure, and what an unsettled limiter hides: [story-comics.md](story-comics.md), "A new sound".

  `tests/unit/story-sounds.test.ts` holds the measurements.

### Recorded sounds: the fight's, the menus' and the bosses'

Hits, moves, the countdown, the tap, a purchase, a match found, and every boss's raid, the Ascendants too (22 Dec): [docs/audio/game-sounds.md](audio/game-sounds.md). A sheet that can't be had leaves the synthesized sound.

### Skill sounds: every champion its own

All 18 champions have recorded skill sounds in parts, which follow how long a skill lasts and how often it lands (owner, 22 Dec; `skill-audio/kits/`, [docs/audio/skill-sounds.md](audio/skill-sounds.md), "Sounds in parts").

What follows is their stand-in: the synthesized cast a champion plays when its file couldn't be downloaded or decoded (CI's Chromium has no AAC decoder and hears only these). None of the 90 is spare, so none was deleted.

Every skill has its own cast sound, written for what it does and who casts it (owner, 14 Dec: "thiết kế lại âm thanh đặc biệt của từng skill của mỗi tướng"; its design and measurements: [docs/audio/skill-sounds.md](audio/skill-sounds.md)). They live in `apps/client/src/skill-sounds/`, one sheet per champion, one recipe per ability id, built from a few instruments (`instruments.ts`: tone, noise, ping, glass, thump, crack, bubble):

- **A champion has an identity**: its animal, element and personality give it a palette (Voltkit chirps and crackles, Pyranda "pomf"s like a mortar, Glacelle rings like glass) and a **two-note motif** heard in its key skills and its ultimate.
- **A skill says what it does**: a lob whistles as it arcs, a wall of fire rises and holds, a freeze cracks, a dash rushes. No two skills of one champion share a sound (`tests/unit/skill-sounds.test.ts`).
- **The slot is the size**: basics short and quiet, ultimates a wind-up and a payoff, up to 1.5 s.
- **Loudness is set from measurement**: each recipe's `gain` is fitted (`scripts/skill-sfx/render.spec.ts`, `fit-gains.ts`) so every basic sits at −19.2 dB, every skill at −14.6 and every ultimate at −10.4 through a phone's range, within 1 dB, peaking at most +3 dBFS before the bus (after it, under full scale) (`tests/visual/skill-sounds.spec.ts`). Those targets are the medians of the shared recipes they replaced, so the mix around them did not move.

A new champion, or a skill without a sheet entry, still sounds: `castRecipeOf` falls back to the shared recipe (`sfx-recipes.ts` `castRecipe`), from the data:

- **The element is the timbre**: Electric zaps and crackles, Fire roars and crackles, Water bloops and splashes, Aura rings like glass, Light chimes, Psychic warbles, Earth thuds and knocks, Shadow breathes darkly, Nature knocks like wood and rustles. A new element sounds like Aura until it gets a palette (the unit test asks for one).
- **The kind is the gesture**: a shot, a volley, a strike, a beam, a field, a move or a buff (`KIND_GESTURES`; TypeScript asks for every new kind).
- **The slot is the size**, and sturdier champions (more health) sound lower.

A skill's later pulses (`burst` events: a field's pulse, a landing) still play a short shot of its element.

### Hits, cues and how they play

Hits tell yours (a crisp confirm), the ones you take (duller) and others' apart, grow with the damage, add a touch of the attacker's element, and mark knockouts, combos, ambushes and misses. Burn ticks are a quiet tick, at most one per beat per target. Other players' casts play at 42%, panned to their side and softer with distance. Your own cast plays on the key press and not again when the server confirms it (`cast-prediction.ts`). There are also cues for dashes, jumps, landings, healing orbs, ult ready, EX armed, the countdown and "Fight", the end of a round, arena hazards and button taps (not on the battle's touch buttons, which sound as their casts).

`battle-sounds.ts` decides which events sound, how loud and where. The audio manager (`audio.ts`) plays at most 14 effects at once, and other players' only up to 9, so yours are never dropped. Each sound has a minimum gap so repeats don't pile up. Everything goes through one effects bus with a gentle limiter.

### Loudness, measured

Every recipe was rendered offline in Chromium and measured: peak, the loudest 50 ms, and the loudest 50 ms through a phone speaker's range (300 Hz to 9 kHz, where small speakers play). Each element and gesture carries a trim in dB (`gain`), fitted to those measurements, so a shot and a field, or Earth and Light, sit at one level on a phone. Against each other, through a phone's range:

| Sound                         | Against a skill | Note                             |
| ----------------------------- | --------------- | -------------------------------- |
| Basic attacks                 | −4.6 dB         | Repeated all match: quieter      |
| Skills                        | 0               | Each within 1 dB (measured)      |
| Ultimates                     | +4.2 dB         | Each within 1 dB (measured)      |
| Hits (8 / 25 damage)          | −4 / +1 dB      | Knockouts +3 to +5 dB            |
| Burn ticks, misses            | about −15 dB    |                                  |
| Dash, orb, countdown, EX      | −5 to −7 dB     |                                  |
| Ult ready, "Fight", round end | +1 to −1 dB     |                                  |
| Button tap                    | about −12 dB    | The quietest: it is on every tap |

How loud they play is under "Volume" above. Low thuds start high and drop fast, as a drum's do, so a phone still plays the start while headphones get the rest.
