# ElevenLabs takes: accent and likeness

All 44 takes of the three chosen voices, judged on this machine with the same
models as number 4 (`../film-one-voice/NOTES.md`). **Nobody has listened.**
Voltkit's plain `-0` and `-1` are left out: they are the voice not chosen.

## In short

- **Redo two lines, both Mossloth's: "...It. Knocked." and "...Polite."** They
  lean British to judge 2 in both tries. The same words in number 4 score 0.99
  and 0.96 there, so it isn't only that they are short.
- **Swap two takes** for the other try: `it-knocked-0` and `see-fine-v1`.
- Voltkit and Pyranda sound American, and each character stays apart from the
  other two on every spoken line.
- The spoken lines are **less alike** from line to line than number 4's. No line
  sounds like another character, but whether it is one person is for an ear.

## One person?

Average over the spoken lines, model 1 / model 2. "Own" is likeness to the
character's other spoken lines, "others" to the other two characters.

| Character | ElevenLabs, own | ElevenLabs, others | Number 4, own | Number 4, others |
| --------- | --------------- | ------------------ | ------------- | ---------------- |
| Voltkit   | 0.49 / 0.53     | 0.18 / 0.19        | 0.60 / 0.69   | 0.29 / 0.31      |
| Pyranda   | 0.38 / 0.46     | 0.14 / 0.17        | 0.56 / 0.65   | 0.29 / 0.30      |
| Mossloth  | 0.40 / 0.40     | 0.02 / 0.03        | 0.50 / 0.52   | 0.11 / 0.07      |

- ElevenLabs scores lower than number 4 for all three. Its distance to the other
  characters is close to number 4's, because its three voices differ more.
- **The comparison favors number 4:** its lines were read on from one take, and
  picked from eight readings partly for likeness. These are two tries, unpicked.
- **Loosest lines:** "Wait!" (0.27 / 0.40), "You've had your ear on it" (0.31 /
  0.46, about 270 Hz where Pyranda's other sentences are 280 to 365) and Mossloth's
  shout (0.34 / 0.29, at 325 Hz where the calm lines are 87 to 134).
- These numbers are not the ones in number 4's notes: there each line was held
  against one chosen take, and there is none here.

## Line by line

American: judge 1 / judge 2, 1 is American. Own: as above. In the two try
columns, the first is `-0` (Voltkit `-v0`), the second `-1` (`-v1`).

| Who      | Line                    | American, first | American, second | American, number 4 | Own, first  | Own, second | Own, number 4 | Better | Why                                                                                   |
| -------- | ----------------------- | --------------- | ---------------- | ------------------ | ----------- | ----------- | ------------- | ------ | ------------------------------------------------------------------------------------- |
| Voltkit  | customer                | 0.97 / 1.00     | 0.99 / 0.98      | 0.44 / 0.99        | 0.52 / 0.54 | 0.52 / 0.53 | 0.60 / 0.69   | v1     | A tie on every number; v1 is higher and livelier (440 against 392 Hz)                 |
| Voltkit  | last-door               | 1.00 / 0.97     | 1.00 / 1.00      | 1.00 / 0.99        | 0.48 / 0.53 | 0.49 / 0.55 | 0.68 / 0.73   | v0     | A tie: keep the one the owner heard                                                   |
| Voltkit  | nobody                  | 0.99 / 1.00     | 0.99 / 0.99      | 0.00 / 0.99        | 0.52 / 0.53 | 0.49 / 0.51 | 0.53 / 0.66   | v0     | A tie: keep the one the owner heard                                                   |
| Voltkit  | professionally          | 0.99 / 0.97     | 0.98 / 0.74      | 0.03 / 0.99        | 0.45 / 0.51 | 0.46 / 0.53 | 0.56 / 0.64   | v0     | Accent: judge 2 is unsure of v1 (0.74)                                                |
| Voltkit  | see-fine                | 0.58 / 0.99     | 0.99 / 0.96      | 0.03 / 1.00        | 0.50 / 0.55 | 0.51 / 0.55 | 0.64 / 0.73   | v1     | **Swap.** Accent: judge 1 is unsure of v0 (0.58); the rest is a tie                   |
| Voltkit  | what-number (whisper)   | 0.00 / 0.99     | 0.00 / 1.00      | 0.98 / 1.00        | 0.17 / 0.22 | 0.33 / 0.26 | 0.49 / 0.61   | v0     | A tie, both true whispers: keep the one the owner heard                               |
| Voltkit  | scream-voltkit (scream) | 0.00 / 0.94     | 0.15 / 0.84      | 0.00 / 0.45        | 0.10 / 0.11 | 0.11 / 0.05 | 0.12 / 0.31   | v1     | Not judged: keep the one the owner heard                                              |
| Voltkit  | scream-trip (scream)    | 0.00 / 0.91     | 0.00 / 0.99      | 0.00 / 0.99        | 0.18 / 0.15 | 0.26 / 0.19 | 0.02 / 0.39   | v0     | Not judged: keep the one the owner heard                                              |
| Pyranda  | sandwich                | 0.99 / 0.99     | 0.99 / 0.99      | 0.99 / 0.99        | 0.40 / 0.50 | 0.41 / 0.48 | 0.56 / 0.68   | 0      | A tie: keep the one the owner heard                                                   |
| Pyranda  | says                    | 0.99 / 1.00     | 0.99 / 0.99      | 0.99 / 1.00        | 0.44 / 0.51 | 0.47 / 0.45 | 0.60 / 0.64   | 1      | A tie: keep the one the owner heard                                                   |
| Pyranda  | wait                    | 0.02 / 0.99     | 0.16 / 1.00      | 0.00 / 1.00        | 0.27 / 0.40 | 0.21 / 0.42 | 0.43 / 0.53   | 0      | A tie; 0 is higher, more of a shout (502 against 373 Hz)                              |
| Pyranda  | your-ear                | 0.99 / 1.00     | 0.99 / 0.99      | 0.99 / 0.99        | 0.34 / 0.47 | 0.31 / 0.46 | 0.58 / 0.70   | 1      | A tie: keep the one the owner heard                                                   |
| Pyranda  | the-number              | 0.93 / 0.96     | 0.98 / 0.99      | 0.99 / 0.99        | 0.42 / 0.47 | 0.41 / 0.43 | 0.61 / 0.67   | 0      | Words: the recognizer hears "Vulcan" in 1, "Voltkit" is less clear there              |
| Pyranda  | counting (whisper)      | 0.98 / 1.00     | 0.01 / 0.99      | 0.99 / 1.00        | 0.17 / 0.36 | 0.16 / 0.27 | 0.57 / 0.69   | 0      | The truer whisper (7% voiced against 42%) and a little closer to the voice            |
| Pyranda  | is-it-okay              | 0.97 / 0.97     | 0.98 / 0.99      | 0.96 / 0.99        | 0.43 / 0.49 | 0.45 / 0.49 | 0.59 / 0.70   | 0      | A tie: keep the one the owner heard                                                   |
| Pyranda  | scream-pyranda (scream) | 0.00 / 0.97     | 0.10 / 0.95      | 0.23 / 0.46        | 0.06 / 0.14 | 0.04 / 0.14 | 0.32 / 0.27   | 0      | Not judged: keep the one the owner heard                                              |
| Mossloth | it-knocked              | 0.99 / 0.74     | 0.99 / 0.01      | 0.99 / 0.99        | 0.44 / 0.44 | 0.41 / 0.40 | 0.52 / 0.52   | 0      | **Swap.** Accent: judge 2 gives 0.74 against 0.01                                     |
| Mossloth | it-knocked-again        | 0.01 / 0.01     | 0.90 / 0.00      | 0.93 / 0.99        | 0.41 / 0.40 | 0.41 / 0.38 | 0.55 / 0.55   | 1      | **Redo.** 0 is British to both judges, 1 to judge 2                                   |
| Mossloth | polite                  | 0.94 / 0.20     | 0.95 / 0.21      | 0.69 / 0.96        | 0.38 / 0.37 | 0.41 / 0.42 | 0.49 / 0.50   | 1      | **Redo.** Both are British to judge 2 (0.20, 0.21); 1 is a little closer to the voice |
| Mossloth | trial-shout             | 0.95 / 1.00     | 0.58 / 0.99      | 0.98 / 0.99        | 0.34 / 0.29 | 0.27 / 0.30 | 0.43 / 0.47   | 0      | Accent: judge 1 is unsure of 1 (0.58)                                                 |
| Mossloth | trial-long              | 0.99 / 0.95     | 0.99 / 1.00      | 0.99 / 1.00        | 0.45 / 0.47 | 0.45 / 0.48 | 0.52 / 0.57   | 1      | A tie: keep the one the owner heard                                                   |
| Mossloth | trial-whisper (whisper) | 0.01 / 0.41     | 0.34 / 1.00      | 0.99 / 1.00        | 0.34 / 0.37 | 0.26 / 0.27 | 0.44 / 0.48   | 1      | Uncertain. Accent favors 1, likeness favors 0; both are whispers                      |

## Leans British

- **"...It. Knocked."**: first try 0.01 with both judges; second 0.90 / 0.00.
- **"...Polite."**: judge 2 says 0.20 and 0.21, judge 1 0.94 and 0.95.
- **"...It knocked."**: second try 0.01 with judge 2; the first is better, 0.74.
- Joined to 5 seconds, Mossloth's three short lines still score 0.00 to 0.01 with
  judge 2, against 1.00 for number 4. Judge 1 says 0.83 to 0.93. So the judges
  disagree: this is a reason to redo and listen, not proof.
- Mossloth's long line is American to both (0.95 or more), so it isn't the voice
  everywhere.
- "Wait!" scores 0.02 and 0.16 with judge 1. Number 4's scores 0.00, judge 2
  says 0.99 or more: a word that short is probably beyond judge 1.

## What to watch for

- **Listen to Mossloth's short lines first**, for clipped vowels in "knocked" and
  "polite".
- **Whispers are real here.** "What number?" and the first "It's counting down."
  have a voice in 5 to 7% of the sound (number 4: 94 to 100%); the second
  "counting" and Mossloth's whisper are a third to two fifths voiced.
- **Loudness varies by 14 dB** between spoken takes, so level them as the clips do.
  No take is clipped.
- **Length:** the 19 film lines take 37.2 s in the takes the owner heard,
  30.7 s in number 4 and 31.3 s in today's film.

## What the models cannot judge

- **Screams:** likeness falls to 0.04 to 0.26, a stranger's level, for these as for
  number 4's. Whether they are Voltkit and Pyranda is for an ear. Accent
  scores on them mean nothing.
- **Whispers:** with hardly any voice there is little to compare (0.16 to 0.37),
  and judge 1's low scores on them are no evidence.
- **One-word lines:** the shorter the line, the weaker both answers.
- Whether the acting fits, a joke lands, or a listener believes it is one person.
- Two tries within about 0.05 of each other are a tie, not a ranking.

Every number: `check.json`, made by `scripts/story-voices/cast_check.py`. Number 4
saved as MP3 like these takes gave the same averages, so the file format explains none
of the gap. No speech was generated and no credits were spent.
