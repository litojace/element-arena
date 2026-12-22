# Chapter 7, "In the dark": how loud is the hum?

The last comic's black page only, 7.9 s: the Twins' note (TI) far off, a small "m" that stops itself, "mm~", then the answer. Only the two hums differ between the three clips; the rest of the mix is the same. All three are lifted by the same 10.9 dB, as the approved listening file was, so listen to them at one volume.

| File | The hums | What it is |
| --- | --- | --- |
| `1-approved.mp4` | `volume` 1 | as the owner first approved it |
| `2-volume-2.5.mp4` | `volume` 2.5 | in between: just under the answer |
| `3-volume-5.mp4` | `volume: HUM_IN_THE_DARK` (5) | chapter 2's level |

Measured in the game (dBFS, before the lift; Effects slider at its default), highest peak / loudest 50 ms:

| Clip | The Twins' note | "m" | "mm~" | The answer |
| --- | --- | --- | --- | --- |
| 1 | -27.0 / -40.1 | -44.3 / -48.2 | -44.3 / -48.3 | -34.3 / -37.9 |
| 2 | -27.0 / -40.1 | -36.3 / -40.2 | -36.3 / -40.4 | -34.3 / -37.9 |
| 3 | -27.0 / -40.1 | -30.3 / -34.2 | -30.3 / -34.4 | -34.3 / -37.9 |

At 5 the hums are about 4 dB louder than the answer, which is the page's big moment; at 2.5 they are about 2 dB under it.

Filmed by `scripts/comic-clip` at 667×375. Clips 1 and 3 are the game's own mix. Clip 2 is worked out from those two, not filmed: nothing on this page is loud enough to reach the limiter, so the levels add up plainly. 
**The owner chose clip 2** (22 Dec 2026). It is on `claude/story-chapter-7` as `HUM_BEFORE_THE_ANSWER` (60159ef5); filmed again from there, the game's own mix has the hums' peaks at -36.3, as worked out.
