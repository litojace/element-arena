# The film's voices in American English: five to compare

`../film-accent.mp4` (71.4 s, 1080 × 1350): Voltkit, Pyranda and Mossloth each
say the same two lines of "DO NOT OPEN" as versions 0 to 4, with the number,
the name and a Vietnamese label on screen. The owner picks by ear, one number
for each character. **Nobody has listened to it: every check here is a machine's.**

| No. | What it is                                                                   |
| --- | ---------------------------------------------------------------------------- |
| 0   | Today's take from the film (`claude/series-do-not-open-ep1`, f4ca3db77)      |
| 1   | Same stock voice and shaping; American sounds written by hand, natural pace  |
| 2   | As 1, with milder shaping (closer to the stock voice)                        |
| 3   | Another American stock voice, milder shaping                                 |
| 4   | A voice made from a description in words (Qwen3-TTS VoiceDesign), no shaping |

## The accent judges: what they can and can't tell

Two open models (`accent.py`, `second_accent.py`) each give how American a
sound is, from 0 to 1. First they were tried on known voices: 10 stock voices,
with American and with British sounds, raw and under each character's shaping,
at three lengths. On average, both put the American voices (American sounds)
above the British ones (British sounds) in every condition, shaped ones too.

- **They hear the voice, not a single sound.** An American voice made to say
  British sounds still scored 0.76 to 0.99. So they can't show that a t or a
  vowel is right, and a high score is no proof that a person hears no accent.
- **Very short lines are shaky.** "Polite." is one word; the two often disagree.
- **Versions 1 to 3 were picked with them**, the best of up to 27 readings, so
  their scores look better than the recipe is. "Average" is over all of that
  line's readings and is the fairer number.

## Numbers

Each pair is judge 1 / judge 2, measured on the take in the clip.

| Who      | No. | Line                                            | Stock voice     | American    | Average     | Pitch  | Length |
| -------- | --- | ----------------------------------------------- | --------------- | ----------- | ----------- | ------ | ------ |
| Voltkit  | 0   | Boxes don't knock!                              | af_heart        | 1.00 / 0.97 | –           | 347 Hz | 1.03 s |
| Voltkit  | 0   | We're professionals. We deliver. We don't peek. | af_heart        | 0.99 / 0.99 | –           | 328 Hz | 2.37 s |
| Voltkit  | 1   | Boxes don't knock!                              | af_heart        | 0.99 / 1.00 | 0.99 / 0.96 | 300 Hz | 1.43 s |
| Voltkit  | 1   | We're professionals. We deliver. We don't peek. | af_heart        | 0.99 / 0.99 | 0.94 / 0.99 | 335 Hz | 2.76 s |
| Voltkit  | 2   | Boxes don't knock!                              | af_heart        | 0.99 / 1.00 | 0.99 / 0.99 | 267 Hz | 1.43 s |
| Voltkit  | 2   | We're professionals. We deliver. We don't peek. | af_heart        | 0.99 / 1.00 | 0.99 / 1.00 | 297 Hz | 2.59 s |
| Voltkit  | 3   | Boxes don't knock!                              | af_sarah        | 0.99 / 0.99 | 0.99 / 0.97 | 270 Hz | 1.27 s |
| Voltkit  | 3   | We're professionals. We deliver. We don't peek. | af_sarah        | 0.99 / 1.00 | 0.99 / 0.99 | 295 Hz | 2.71 s |
| Voltkit  | 4   | Boxes don't knock!                              | made from words | 0.00 / 0.86 | –           | 424 Hz | 1.24 s |
| Voltkit  | 4   | We're professionals. We deliver. We don't peek. | made from words | 0.99 / 0.99 | –           | 267 Hz | 2.36 s |
| Pyranda  | 0   | It was getting cold.                            | af_bella        | 0.02 / 0.97 | –           | 268 Hz | 1.71 s |
| Pyranda  | 0   | Is it okay? Is it broken? Is it mad?            | af_bella        | 0.06 / 0.75 | –           | 264 Hz | 2.44 s |
| Pyranda  | 1   | It was getting cold.                            | af_bella        | 0.99 / 0.98 | 0.93 / 0.92 | 289 Hz | 1.15 s |
| Pyranda  | 1   | Is it okay? Is it broken? Is it mad?            | af_bella        | 0.60 / 0.99 | 0.11 / 0.82 | 276 Hz | 3.23 s |
| Pyranda  | 2   | It was getting cold.                            | af_bella        | 0.98 / 0.99 | 0.98 / 0.81 | 260 Hz | 1.39 s |
| Pyranda  | 2   | Is it okay? Is it broken? Is it mad?            | af_bella        | 0.87 / 0.86 | 0.20 / 0.86 | 259 Hz | 3.09 s |
| Pyranda  | 3   | It was getting cold.                            | af_sarah        | 0.97 / 0.93 | 0.67 / 0.77 | 241 Hz | 1.04 s |
| Pyranda  | 3   | Is it okay? Is it broken? Is it mad?            | af_sarah        | 0.99 / 0.92 | 0.97 / 0.72 | 238 Hz | 2.85 s |
| Pyranda  | 4   | It was getting cold.                            | made from words | 0.99 / 1.00 | –           | 325 Hz | 1.53 s |
| Pyranda  | 4   | Is it okay? Is it broken? Is it mad?            | made from words | 0.83 / 1.00 | –           | 343 Hz | 4.02 s |
| Mossloth | 0   | It knocked.                                     | am_michael      | 0.03 / 1.00 | –           | 91 Hz  | 1.69 s |
| Mossloth | 0   | Polite.                                         | am_michael      | 0.07 / 0.95 | –           | 94 Hz  | 2.00 s |
| Mossloth | 1   | It knocked.                                     | am_michael      | 0.87 / 0.92 | 0.44 / 0.48 | 98 Hz  | 0.88 s |
| Mossloth | 1   | Polite.                                         | am_michael      | 0.94 / 0.65 | 0.21 / 0.36 | 96 Hz  | 0.85 s |
| Mossloth | 2   | It knocked.                                     | am_michael      | 0.93 / 0.96 | 0.42 / 0.55 | 120 Hz | 0.89 s |
| Mossloth | 2   | Polite.                                         | am_michael      | 0.89 / 0.91 | 0.22 / 0.69 | 102 Hz | 0.85 s |
| Mossloth | 3   | It knocked.                                     | am_adam         | 0.93 / 0.98 | 0.62 / 0.66 | 109 Hz | 0.83 s |
| Mossloth | 3   | Polite.                                         | am_adam         | 0.79 / 0.61 | 0.42 / 0.32 | 100 Hz | 0.51 s |
| Mossloth | 4   | It knocked.                                     | made from words | 0.99 / 0.99 | –           | 114 Hz | 0.93 s |
| Mossloth | 4   | Polite.                                         | made from words | 0.95 / 0.84 | –           | 118 Hz | 0.95 s |

What they say:

- **Pyranda and Mossloth, 0:** judge 1 hears today's four takes as British
  (0.02 to 0.07); judge 2 hears them as American. Versions 1 to 3 do better on
  judge 1 on all four lines.
- **Voltkit, 0:** both judges already call today's two takes American. If the
  owner hears British in Voltkit, these numbers don't explain it.
- **Mossloth:** the averages of versions 1 and 2 stay low (0.21 to 0.69), so
  the slow, low shaping is still a risk on other lines, take by take.
- **Voltkit 4, "Boxes don't knock!":** the judges disagree (0.00 and 0.86).
- **Pace:** "natural" is not always faster. Mossloth and "It was getting cold."
  got quicker; Voltkit's lines and "Is it okay?" got slower than today's.

## Checked on the finished file

- Every one of the 30 segments shows its own number, name and line.
- A speech recognizer hears every line in full, but for today's "Polite."
  (Mossloth 0), which it doesn't recognize. That take is as it is in the film.
- All takes are as loud as each other, within 0.2 dB. Peak -1.5 dB, nothing
  clipped, each take ends in silence, and the quietest moments are at least
  24 dB under the voice, so no steady hiss.

## Not checked

- How anything sounds to a person, and whether the shaping still leaves an
  accent. No phone was tried.
- Which cause mattered most. Version 1 changes sounds and pace together.
- Every other American voice. For version 3, `af_jessica`, `af_river`
  (Voltkit), `am_liam` and `am_eric` ran the line into the sentence before it
  and couldn't be cut cleanly; `af_nicole` was not tried.
- `film_voices.py` was changed after some takes were made. Those takes were
  made again from their settings and scored the same; the whole script was not
  run from start to end since.

## The recipe, if 1 or 2 wins

- Write the sounds by hand: a tap for the t in "getting" and "is it okay", a
  held t in "don't" and "it was", weak "was", "is" and "it".
- Say a very short line after a short sentence and cut that off; alone, the
  model reads it carefully and stiffly.
- Read each line about 27 ways (three wordings, three paces, three styles) and
  keep the liveliest that is heard right and that both judges call American.
- Exact sounds, pace and shaping: `readings.json`, `scripts/story-voices/film-voices.json`.

## If 4 wins

The model is Apache 2.0 and used no recording of anyone: the voice comes from
the words below. Two open questions: its makers don't name what it was trained
on, and **each run makes a slightly different voice**, so a whole film needs a
way to hold one voice, which has not been built or tried.

All three start "General American accent, from California."

| Who      | Seed | Description                                                                                                                                                           | Cut from the reading (seconds) |
| -------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Voltkit  | 1    | A tiny, fast, cocky cartoon animal hero, a very high, bright, buzzy, childlike voice full of energy. Talking to a friend at a natural, quick pace, not reading aloud. | 0–1.24, 1.24–3.6               |
| Pyranda  | 1    | A small, shy, sweet cartoon animal girl, a high, soft, warm, slightly breathy voice, a little worried. Talking to a friend at a natural pace, not reading aloud.      | 0–1.56, 2.1–6.16               |
| Mossloth | 17   | A big, sleepy, kind cartoon sloth, a low, soft, lazy, slow male voice, dry and funny. Talking to friends, not reading aloud. (Read after "That box is weird.")        | 2.06–3.04, 3.67–4.66           |

## Make it again

`film_voices.py` (versions 1 to 3), `accent-cards.mjs` (the pictures), then
`accent_clip.py`, all in `scripts/story-voices/`; each says how to run it.
