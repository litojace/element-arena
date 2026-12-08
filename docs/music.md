# Music

The soundtrack is recorded (owner, 8 Dec 2026): seven tracks the owner made with Gemini, one per scene, cut to loop and levelled here ("The recordings" below). The synthesized tunes this page describes after that stay in the game as the stand-in: they play while a recording downloads or decodes, where one fails, and where a browser can't decode them, so the game is never silent. Before that the soundtrack was modern retro: each scene's original tune, played by chip-like voices with the mix a shipped game's soundtrack has, and synthesized as it plays. The owner chose the retro set on 26 Nov 2026 (replacing the recorded orchestra), then the produced hub and PvP themes the same day after a side-by-side listen; the raid, the Spire and the results followed in the same style, which retired the plain chip voices.

| Scene     | Tune                 | Arrangement                                                                                                                                                                                          | Tempo   | Loop |
| --------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ---- |
| Hub       | Pocket Parade        | A friendly town theme with a wide lead and glides, a counter-line, pad, plucked arpeggios through the delay, a syncopated bass that ducks under the kick, a gentle intro and a riser into the chorus | 112 BPM | 1:43 |
| PvP       | Hopscotch Heroes     | A fight with a driving ducked bass, four-on-the-floor in the chorus, a harmony line, arpeggio shimmer and tom fills                                                                                  | 148 BPM | 1:18 |
| Boss raid | Big Friendly Trouble | A boss fight: bass and kick, hats, a bell through the bridge (its growing phases went with the recordings, 8 Dec)                                                                                    | 132 BPM | 1:27 |
| Spire     | Skyward Steps        | A climb: plucked eighths rising up the chord and over the top through the delay, a bell in the bridge, kick, snare and hats                                                                          | 132 BPM | 1:27 |

Victory, defeat and draw keep their tunes (`adventure-score.ts`): a fanfare with drums, a crash and a tom fill; a falling farewell with no drums; two short phrases and a bell. The Lobby's tune plays across the hub, the Plaza included, so going between them doesn't restart it (owner, 26 Nov 2026; the Plaza's own Fountain Square was retired). Spire floors play Skyward Steps (`battle-music.ts`).

## The recordings

| Theme   | Plays                                                     | File                | Length                                           | Level in the mix |
| ------- | --------------------------------------------------------- | ------------------- | ------------------------------------------------ | ---------------- |
| lobby   | The Lobby, the Plaza and every menu                       | `music/lobby.m4a`   | 178.8 s, the whole song, looped                  | 0.339 (−9.4 dB)  |
| pvp     | Every PvP match: duels, 2v2, free-for-all, bots, practice | `music/pvp.m4a`     | 178.7 s, the whole song, looped                  | 0.363 (−8.8 dB)  |
| raid    | All seven raid bosses, the whole fight                    | `music/raid.m4a`    | 176.2 s, the whole song, looped                  | 0.38 (−8.4 dB)   |
| spire   | Spire floors                                              | `music/spire.m4a`   | 179.6 s, the whole song, looped                  | 0.355 (−9.0 dB)  |
| victory | A win, once                                               | `music/victory.m4a` | 7.5 s: from the full band's downbeat, 1.5 s fade | 0.351 (−9.1 dB)  |
| defeat  | A loss, once                                              | `music/defeat.m4a`  | 9.6 s: the slow opening, 2.6 s fade              | 0.249 (−12.1 dB) |
| draw    | A draw, and the end of a match you watch, once            | `music/draw.m4a`    | 5.4 s: the opening, 1.0 s fade                   | 0.343 (−9.3 dB)  |

The files live in `apps/client/src/music/` and are listed in `music-files.ts`. Spectators get the draw at a match's end, as before (`battle-music.ts`). The raid plays one track for the whole fight: the synthesized raid's extra layers by boss phase are gone (owner, 8 Dec).

### How they were cut

The owner's Gemini files are three-minute songs with a soft intro and an ending (MP3, 192 kbps, about −12 LUFS, peaks just over 0 dBFS). The backgrounds play whole (owner, 8 Dec: Gemini's intros already bring them in softly): only the digital silence at each end is trimmed (under −60 dBFS: 0.05 to 0.1 s at the start, 0.1 to 2.5 s at the end), with a 5 ms ramp at each end so the jump from the ending back to the intro has no click. They loop as a whole (`AudioBufferSourceNode.loop` over the buffer). The results were cut where the owner asked (8 Dec): the victory from its celebratory climax, the defeat's slow opening, the draw's opening, each with a short fade.

All seven are AAC in .m4a at 128 kbps, 44.1 kHz stereo (iPhone and Android play them; about 3 MB a background, 0.1 to 0.16 MB a result). Loudness, measured with ffmpeg's EBU R128 meter: the backgrounds −16.1 LUFS (true peak −1.4 to −3.5 dBTP; the Lobby through a limiter, as its AAC overshot), the results −15.0 to −15.2 LUFS (true peak −1.5 to −4.3 dBTP; the draw through a limiter).

### Level in the game

A recording is much denser than a synthesized tune: at the same LUFS it sits 7 to 10 dB louder through a phone's speaker range. So each carries a gain (`MUSIC_TRACKS`), set by rendering offline in Chromium through the music bus at the default slider and its limiter, and measuring through a phone speaker's range (300 Hz to 9 kHz), over the whole file. They first matched the synthesized Lobby (−31.5 dB at a 35% slider played straight); the owner found that too loud, even with the slider low (8 Dec), so the gains came down 2 dB and the slider became perceptual ("Volume" below). At the default slider now:

| Theme   | Recording, phone range (dB) | Loudest 50 ms (dB) | Before 8 Dec's change (dB) | Synthesized tune, then (dB) |
| ------- | --------------------------- | ------------------ | -------------------------- | --------------------------- |
| Lobby   | −36.4                       | −28.3              | −31.5 (loudest −23.4)      | −31.0 (loudest 50 ms −24.0) |
| PvP     | −36.4                       | −30.1              | −31.5 (−25.2)              | −32.5 (−24.7)               |
| Raid    | −36.4                       | −29.3              | −31.5 (−24.3)              | −33.4 (−26.1)               |
| Spire   | −36.4                       | −29.1              | −31.5 (−24.2)              | −33.1 (−25.9)               |
| Victory | −34.8                       | −30.2              | −29.9 (−25.2)              | −31.6 (−26.9)               |
| Defeat  | −34.9                       | −29.4              | −30.0 (−24.5)              | −33.9 (−29.1)               |
| Draw    | −34.8                       | −27.2              | −29.8 (−22.2)              | −33.1 (−26.4)               |

A skill's loudest 50 ms at the default sliders is −21 dB and an ultimate's −16 ("Volume"): the music's loudest moments now sit 6 to 9 dB under a skill.

### Starting and stopping

A recorded background starts at full level at its first note: its own soft intro brings it in (owner, 8 Dec), at the first start (once the first tap unlocks the audio on an iPhone), as a match starts and back in the Lobby after a result. The theme being left fades out (a time constant of 0.25 s, 0.08 s into a result), so nothing cuts off. A result comes in within 0.12 s. The synthesized stand-in fades in over 1.1 s, as it did.

### Before the first tap

The audio starts as soon as the browser lets it: `audio.start()` makes and resumes the audio context at launch, and again on the first tap, key or return to the page.

- **On the web** (Safari, Chrome, the installed web app on an iPhone), browsers keep page audio off until the player first touches the page, so the music starts on that first tap. A page can't change that. Chrome on Android lets an installed web app (added to the home screen) play without one.
- **In the iOS app** the Lobby plays at launch with no tap (owner, on an iPhone with the TestFlight build, 8 Dec). Capacitor 8.6.2 builds its web view with `mediaTypesRequiringUserActionForPlayback = []` (`CAPBridgeViewController.swift`, line 125), which lifts the rule, and nothing in `capacitor.config.ts` or `apps/client/ios` sets it back. WebKit has had reports of a web view's audio context still starting suspended on some iOS versions; the first tap still starts it there.
- On an iPhone, WebKit plays Web Audio as "ambient" sound: the silent switch mutes it, and it mixes with the player's own music app instead of stopping it.

### Loading and memory

Only the Lobby's recording downloads at start (before the first tap; it decodes once the audio can start). A match's battle track and its three endings download and decode from its room (`audio.prepare`, `matchMusic`), so nothing loads in the fight. A theme whose recording isn't ready waits up to 0.8 s for it, then the synthesized tune plays, and a background's recording replaces it when it arrives (a result keeps its synthesized jingle). With the music slider at 0 nothing downloads. The service worker keeps the files once played (`arena-music-v1`), not in the install; their names carry a content hash.

The recordings decode at 32 kHz (`DECODE_RATE`, through an `OfflineAudioContext`; a buffer plays in any context): the AAC files carry nothing above about 17 kHz, and what is between 16 and 17 kHz sits about 48 dB under the loudest band. A three-minute song then takes about 46 MB instead of 69 MB at a phone's 48 kHz. The Lobby's, the results' (about 6 MB together) and one battle track's are kept: about 98 MB at most, against 100 MB for the earlier two-minute loops at 48 kHz. Where a browser can't make a 32 kHz context, it decodes at its own rate.

## How the synthesized tunes are made

- **The tunes** (`adventure-score.ts`): 32 bars of melody and chords per scene, played in the form statement, answer, quieter bridge, celebratory chorus, varied answer and homecoming (48 bars); and the results' jingles.
- **The arrangements** (`pro-score.ts`): each scene's role above, a harmony line of chord tones a third to a sixth under the tune in the big sections (`below()`), a counter-line answering in the tune's rests, grooves that change by section, tom fills closing each section, a crash opening the big ones and a riser through the bridge's last bar.
- **The voices** (`pro-synth.ts`): leads of two pulse waves a few cents apart and spread left and right, with a filter envelope, delayed vibrato and glides into long notes; a pad of three detuned saws; plucked pulses for arpeggios; a bass of a sub sine and a filtered pulse (bite a phone can play); an FM bell; a synthesized kit (kick, snare, hats, shaker, toms, crash) and a noise riser.
- **The mix**: a plate-like reverb (a 2.2 s impulse made once per audio context), a dotted-eighth ping-pong delay, the pads and bass ducking under each kick (sidechain), and a bus with a low cut, a presence lift at 3 kHz, air above 8 kHz and gentle glue compression. Where a browser lacks a compressor, a convolver or custom waves, that part is left out, not the music (pulse voices fall back to squares).

The volume, mute, background-page handling and theme crossfades are as before (`audio.ts`).

### Levels, measured

Each theme carries a trim (`PRO_GAIN`), set by rendering it offline in Chromium through the game's music bus and limiter at the default slider and measuring it through a phone speaker's range (300 Hz to 9 kHz). The backgrounds are measured over a minute once the limiter has settled, the results over the whole jingle. Each sits within about 1 dB of the chip version it replaced, so no scene got noticeably louder or quieter on a phone:

| Theme   | Phone range (dB) | Chip it replaced (dB) | Peak (dBFS) |
| ------- | ---------------- | --------------------- | ----------- |
| Hub     | −33.2            | −34.3                 | −3.8        |
| PvP     | −34.2            | −33.8                 | −4.5        |
| Raid    | −35.2            | −35.1                 | −5.5        |
| Spire   | −34.6            | −35.2                 | −6.5        |
| Victory | −33.7            | −34.3                 | −13.3       |
| Defeat  | −37.3            | −37.2                 | −17.4       |
| Draw    | −37.0            | −36.9                 | −15.7       |

Against the chip versions the stereo width is up 6 to 11 dB (side against mid), and the energy from 2 to 6 kHz is up from 3–7% to 8–18% in the backgrounds and the victory; the defeat and the draw stay soft (about 2%). How loud it all plays is set in `audio.ts`; see "Volume" below.

### Keeping it light on older phones

The music shares the phone with the battle. Each note is a handful of Web Audio nodes, released when it ends; the reverb, delay and bus are made once per theme. Counted over each loop: the hub creates about 130 nodes a second, PvP 180 (its busiest bar 290), the raid about 105 and the Spire about 130. (Before 8 Dec the raid and the Spire grew by phase, to 240 and 180.)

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

## Sound effects

Effects are synthesized, not recorded (`sfx.ts`): a recipe is up to eight short layers, each a tone or filtered noise with its own pitch and filter sweep, and nothing downloads. Each sound costs a handful of Web Audio nodes, released when it ends.

Skill sounds come from the shared data (`sfx-recipes.ts`), so a new champion needs no sound work:

- **The element is the timbre**: Electric zaps and crackles, Fire roars and crackles, Water bloops and splashes, Aura rings like glass, Light chimes, Psychic warbles, Earth thuds and knocks, Shadow breathes darkly, Nature knocks like wood and rustles. A new element sounds like Aura until it gets a palette (the unit test asks for one).
- **The kind is the gesture**: a shot, a volley, a strike, a beam, a field, a move or a buff (`KIND_GESTURES`; TypeScript asks for every new kind).
- **The slot is the size**: basics are short and quieter, ultimates longer with a low swell and a bright tail. Sturdier champions (more health) sound lower, light ones higher, so two champions of one element differ.

Hits tell yours (a crisp confirm), the ones you take (duller) and others' apart, grow with the damage, add a touch of the attacker's element, and mark knockouts, combos, ambushes and misses. Burn ticks are a quiet tick, at most one per beat per target. Other players' casts play at 42%, panned to their side and softer with distance. Your own cast plays on the key press and not again when the server confirms it (`cast-prediction.ts`). There are also cues for dashes, jumps, landings, healing orbs, ult ready, EX armed, the countdown and "Fight", the end of a round, arena hazards and button taps (not on the battle's touch buttons, which sound as their casts).

`battle-sounds.ts` decides which events sound, how loud and where. The audio manager (`audio.ts`) plays at most 14 effects at once, and other players' only up to 9, so yours are never dropped. Each sound has a minimum gap so repeats don't pile up. Everything goes through one effects bus with a gentle limiter.

### Loudness, measured

Every recipe was rendered offline in Chromium and measured: peak, the loudest 50 ms, and the loudest 50 ms through a phone speaker's range (300 Hz to 9 kHz, where small speakers play). Each element and gesture carries a trim in dB (`gain`), fitted to those measurements, so a shot and a field, or Earth and Light, sit at one level on a phone. Against each other, through a phone's range:

| Sound                         | Against a skill | Note                             |
| ----------------------------- | --------------- | -------------------------------- |
| Basic attacks                 | about −4 dB     | Repeated all match: quieter      |
| Skills                        | 0               | Each within about ±4 dB          |
| Ultimates                     | about +4 dB     |                                  |
| Hits (8 / 25 damage)          | −4 / +1 dB      | Knockouts +3 to +5 dB            |
| Burn ticks, misses            | about −15 dB    |                                  |
| Dash, orb, countdown, EX      | −5 to −7 dB     |                                  |
| Ult ready, "Fight", round end | +1 to −1 dB     |                                  |
| Button tap                    | about −12 dB    | The quietest: it is on every tap |

How loud they play is under "Volume" above. Low thuds start high and drop fast, as a drum's do, so a phone still plays the start while headphones get the rest.
