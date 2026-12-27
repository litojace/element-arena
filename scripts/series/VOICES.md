# The voices

The owner chose the voices and approved the lines on 27 Dec 2026. Every line
is a finished file made with ElevenLabs on the owner's account by the session
that coordinates the series. **Nothing here makes speech:** no new line is
read, no credits are spent, and nobody in this studio uses that account.

| Character | Lines in episode 1 |
| --------- | ------------------ |
| Voltkit   | 12 and a scream    |
| Pyranda   | 11 and a scream    |
| Mossloth  | 3                  |

The files came from `docs/art/story-voices/film-elevenlabs/episode-1/` on the
branch `claude/film-voices-elevenlabs-1798404`. Which voice, model and
settings each line has is written there, not here.

**Not looked up:** what that service's terms ask of a published film (the
plan it needs, whether a credit is due). The coordinator was asked on 27 Dec.
It must be answered before anything is posted.

## From a file to the film

```bash
cd scripts/series
pip install -r voices/requirements.txt
python voices/measure_takes.py <folder of MP3s> episodes/ep1/takes
```

It turns each file, whole, into `takes/<line>.wav` (48 kHz, mono) and writes
`takes/takes.json`: how long the words last, how much quiet comes before the
first of them, where each phrase starts and ends, and a mouth for each film
frame. Nothing is cut, stretched or repitched.

The mix (`sound/voices.ts`) only sets how loud a line is and where it comes
from: shouts above plain speech, whispers a little below.

Nobody here can hear. The levels, the pauses and the clear second round each
knock are measured (`check.mts`), never listened to.
