# One voice a character: Voltkit, Pyranda and Mossloth

The owner chose number 4 by ear (27 Dec 2026): voices made from a description
in words. Asking for the same description again gives **another** voice each
time, so this page is about holding the chosen one for a whole film.

**It holds.** `../film-one-voice.mp4` (71.1 s) plays each character's chosen take
(★), then its lines, each read new in that voice. **Nobody has listened to it: every check
here is a machine's.** The film's own takes are not changed.

## The recipe

1. The chosen take is the reference: `chosen/<character>.flac`. It is our own
   designed voice. No recording of a person is used anywhere.
2. **Every line is read on from that take** by the Base model (road `take`).
   This is the model's own documented way, "Voice Design then Clone", "especially
   useful when you want a consistent character voice across many lines".
3. **Where a line needs a shout or fear**, design an acted reading of that
   line first (road `words`: description plus the line's `acting`), put the
   closest one in `chosen/acted/`, and read on from that with the **chosen
   take's speaker** (road `acted`). Use it only if it holds the voice as well.
4. Eight readings a line. `one_voice_pick.py` keeps the liveliest of the
   closest that is heard right.

```bash
cd scripts/story-voices        # PYTHONPATH: the film's scripts/series/voices
python one_voice.py take <Base> ../../docs/art/story-voices/film-one-voice/chosen <out> 8 [line ids…]
python one_voice.py words <VoiceDesign> ../../docs/art/story-voices/film-one-voice/chosen <out> 12 [line ids…]
python one_voice.py acted <Base> ../../docs/art/story-voices/film-one-voice/chosen <out> 8 [line ids…]
python one_voice_check.py <out> ../../docs/art/story-voices/film-one-voice/chosen <likeness> <accent> <accent 2> <Whisper> <result.json>
python one_voice_pick.py <result.json> <picks.json>
```

Lines, descriptions and acting are data: `one-voice.json`. A new character
is a new entry there with a chosen take, nothing else.

**Same input, same take:** two lines read again from this repository's files
came out bit for bit the same, 16 of 16. The seed is 1 for every line, and
**the count is part of the recipe**: 8 readings and 12 readings give different
ones. Another version of torch or another machine may too, so keep the takes.

| What           | Version                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------ |
| Base           | `Qwen/Qwen3-TTS-12Hz-1.7B-Base`, `fd4b254389122332181a7c3db7f27e918eec64e3`                      |
| VoiceDesign    | `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign`, `5ecdb67327fd37bb2e042aab12ff7391903235d3`               |
| Packages       | `qwen-tts` 0.1.1, torch 2.16.0 (CPU, float32), transformers 4.57.3; the model's default sampling |
| Chosen takes   | VoiceDesign, seeds: Voltkit 1, Pyranda 1, Mossloth 17                                            |
| Likeness       | `speechbrain/spkrec-ecapa-voxceleb`, `spkrec-resnet-voxceleb` (Apache 2.0)                       |
| `words` counts | 12 a line                                                                                        |
| `take` counts  | 8 a line, but 16 for `scream-voltkit`                                                            |

It ran on 4 CPUs, about a minute for 8 readings of a line. One model needs
about 10 GB of memory: never run two at once, nor the check beside one.

## License

Both model cards say `license: apache-2.0` in their header (read 27 Dec 2026);
the code's `LICENSE` file is Apache 2.0 too. The README itself names no license
for the weights. Neither card says what the models were trained on.

They speak 10 languages: Chinese, English, Japanese, Korean, German, French,
Russian, Portuguese, Spanish and Italian. **Vietnamese is not one of them.**

## Which road holds the voice

Likeness to the chosen take, model 1 / model 2, average over all readings of
the lines with words. For scale, on voices whose answer is known: the same
speaker scores about 0.55 to 0.75, another of the same sex about 0.25; two halves
of one chosen take score 0.56 to 0.69.

| Road                           | Voltkit     | Pyranda     | Mossloth    | Heard right |
| ------------------------------ | ----------- | ----------- | ----------- | ----------- |
| `take`: read on from the take  | 0.60 / 0.69 | 0.62 / 0.69 | 0.58 / 0.60 | 120 of 120  |
| `voice`: only its speaker      | 0.61 / 0.67 | 0.62 / 0.68 | 0.52 / 0.54 | 120 of 120  |
| `words`: the description again | 0.40 / 0.53 | 0.46 / 0.57 | 0.26 / 0.28 | 156 of 180  |

- `words`, many readings and keeping the closest, is the wrong road: Mossloth
  becomes a stranger and lines come out garbled ("He knocked.").
- `acted` keeps the voice on four lines and is used there. It lifts "A
  customer!" from about 390 to 515 Hz; on the three fear lines it changes less.
  It loses the voice on "Wait!" and on Mossloth's shout, so those stay on
  `take`. The acted references are readings 5 (customer), 11 (what-number), 4
  (counting) and 0 (trial-whisper) of road `words`.

## The lines in the clip

"Today" is the length of the film's take. Pitch is the middle and the range in
semitones.

| Line       | Words                                                                                 | Reading                   | Likeness    | American    | Pitch         | Today | New   |
| ---------- | ------------------------------------------------------------------------------------- | ------------------------- | ----------- | ----------- | ------------- | ----- | ----- |
| Voltkit 1  | A customer! A real one!                                                               | `acted/customer-5`        | 0.70 / 0.75 | 0.08 / 0.99 | 543 Hz, 12 st | 1.5 s | 2.0 s |
| Voltkit 2  | It says “to the last door.” What’s the ten?                                           | `take/last-door-1`        | 0.72 / 0.73 | 1.00 / 0.99 | 390 Hz, 14 st | 2.4 s | 3.0 s |
| Voltkit 3  | Nobody asked, buddy.                                                                  | `take/nobody-4`           | 0.62 / 0.72 | 0.00 / 0.99 | 388 Hz, 14 st | 1.2 s | 1.2 s |
| Voltkit 4  | Professionally.                                                                       | `take/professionally-6`   | 0.66 / 0.79 | 0.04 / 1.00 | 334 Hz, 15 st | 0.9 s | 1.0 s |
| Voltkit 5  | See? It's fine. It loves us.                                                          | `take/see-fine-0`         | 0.63 / 0.75 | 0.03 / 1.00 | 394 Hz, 14 st | 1.9 s | 2.2 s |
| Voltkit 6  | What number?                                                                          | `acted/what-number-4`     | 0.53 / 0.65 | 0.98 / 1.00 | 406 Hz, 14 st | 0.8 s | 0.9 s |
| Voltkit 7  | Aaaaaah!                                                                              | `take/scream-voltkit-14`  | 0.13 / 0.32 | 0.00 / 0.38 | 597 Hz, 8 st  | 0.7 s | 0.9 s |
| Voltkit 8  | Whoa! Aaaah!                                                                          | `take/scream-trip-4`      | 0.05 / 0.44 | 0.00 / 0.99 | 590 Hz, 4 st  | 0.7 s | 1.4 s |
| Pyranda 1  | We delivered a sandwich.                                                              | `take/sandwich-0`         | 0.64 / 0.78 | 0.99 / 0.99 | 346 Hz, 10 st | 1.7 s | 1.6 s |
| Pyranda 2  | It says do not open.                                                                  | `take/says-0`             | 0.68 / 0.70 | 0.99 / 1.00 | 343 Hz, 9 st  | 1.9 s | 1.9 s |
| Pyranda 3  | Wait!                                                                                 | `take/wait-4`             | 0.50 / 0.58 | 0.01 / 1.00 | 445 Hz, 7 st  | 0.9 s | 0.5 s |
| Pyranda 4  | You've had your ear on it for five minutes.                                           | `take/your-ear-3`         | 0.67 / 0.77 | 0.99 / 0.99 | 349 Hz, 8 st  | 2.6 s | 2.7 s |
| Pyranda 5  | Voltkit. Did you change the number?                                                   | `take/the-number-0`       | 0.73 / 0.77 | 0.99 / 0.99 | 340 Hz, 12 st | 2.6 s | 2.6 s |
| Pyranda 6  | It's counting down.                                                                   | `acted/counting-6`        | 0.71 / 0.74 | 0.99 / 1.00 | 340 Hz, 12 st | 1.9 s | 1.5 s |
| Pyranda 7  | Is it okay? Is it broken? Is it mad?                                                  | `take/is-it-okay-4`       | 0.85 / 0.85 | 0.96 / 0.99 | 355 Hz, 13 st | 2.4 s | 2.9 s |
| Pyranda 8  | Aaaaaah!                                                                              | `take/scream-pyranda-2`   | 0.36 / 0.26 | 0.24 / 0.60 | 575 Hz, 12 st | 0.6 s | 0.8 s |
| Mossloth 1 | …It knocked.                                                                          | `take/it-knocked-6`       | 0.68 / 0.68 | 0.99 / 0.99 | 116 Hz, 10 st | 1.7 s | 1.0 s |
| Mossloth 2 | …It. Knocked.                                                                         | `take/it-knocked-again-2` | 0.71 / 0.71 | 0.95 / 0.99 | 108 Hz, 13 st | 2.8 s | 1.7 s |
| Mossloth 3 | …Polite.                                                                              | `take/polite-4`           | 0.59 / 0.68 | 0.55 / 0.97 | 122 Hz, 13 st | 2.0 s | 0.9 s |
| Mossloth 4 | Hey! Wait for me! _(trial line)_                                                      | `take/trial-shout-5`      | 0.52 / 0.50 | 0.99 / 0.99 | 184 Hz, 14 st | –     | 1.6 s |
| Mossloth 5 | I was here the whole time. Nobody looked. That's okay. I like it here. _(trial line)_ | `take/trial-long-5`       | 0.74 / 0.68 | 0.99 / 1.00 | 153 Hz, 14 st | –     | 4.7 s |
| Mossloth 6 | Don't move. It's looking at us. _(trial line)_                                        | `acted/trial-whisper-5`   | 0.59 / 0.63 | 0.99 / 1.00 | 116 Hz, 10 st | –     | 3.0 s |

Mossloth has only three lines in the script, so three are **trial lines I
wrote** to test a shout, a long line and fear. They are marked on screen and
are no proposal for the script.

## Length and pace

The 19 lines that have a take in the film (three screams with them) last 31.3 s
today. The new ones last 31.7 s as read, 29.8 s with rests cut to 0.25 s and 8%
quicker, and 27.6 s at 15% quicker. Voltkit got longer (10.1 to 12.6 s) and
Mossloth shorter (6.5 to 3.5 s), so scenes need new timing even where the
total agrees. Likeness, melody and words
hardly changed at either speed; an ear must say if it sounds hurried.

- `pace.py`: `shorter_rests` cuts the middle out of long silences; `quicker`
  speeds the whole take at the same pitch.
- "Is it okay? Is it broken? Is it mad?": 2.4 s today, 3.8 s as read, **2.9 s
  with only its rests cut to 0.25 s**. That is how it is in the clip.
- Every other line in the clip is untouched.

## Checked on the finished file

- All 25 segments show the right name, number and line; every line is heard in
  full. The recognizer spells "Voltkit" "Volkit", as it does a made-up name.
- All as loud as each other within 0.2 dB, peak -1.4 dB, nothing clipped, each
  starts and ends in silence, no steady hiss.

## What is weak

- **It doesn't whisper.** Asked for a real whisper, it speaks: about 90% of
  the sound is still voiced. The fear lines are spoken, not breathed.
- **Screams can't be judged by these models.** Even screams read on from the
  chosen take score like a stranger's (0.05 to 0.44). Whether they are
  Voltkit and Pyranda is for an ear alone.
- **Mossloth's shout is mild** (about 184 Hz against 107 in the chosen take)
  and its likeness (0.52 / 0.50) is the lowest of the lines with more than two words.
- **Accent judge 1 is no use on Voltkit:** it calls four of the six lines
  British (under 0.1), and called one of the takes the owner chose as "truly
  American" 0.00. Judge 2 says 0.99 to 1.00.

No measurement can tell whether a listener believes it is one person, whether
a joke lands, or whether the fear is felt. Only episode 1 was tried, 22 lines.
