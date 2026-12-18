# Story comic, round 6 (never merged)

Recorded from the game itself (claude/story-comic, commit 10f3a41), 844 x 390,
vi and en, on a headless Chromium with software rendering (no GPU).

What changed since round 5 (owner, 18 Dec, 2:45 PM PT):

- **No skin ring under your fighter.** The comic asks the rig for no skin
  ground effects (`skinGround: false`). That drops the ground ring and the
  rune ticks drawn in front of the fighter. The skin's other effects stay.
  Fights, the Lobby and the Plaza don't set it, so they are unchanged.
  `zoom-hero-feet-r5-vs-r6.png` shows the hero's feet at 3x, nearest
  neighbour: round 5 (left) has the ring, round 6 (right) has none.
- **Sound.** `story-comic-<lang>-844x390-sound.mp4` is the comic with its
  sound, taken from the game's own audio output. All the sounds are
  synthesized in the game, through its effects bus (the Settings volume
  and mute apply), with no outside files:
  - panel 1: a breeze, then the Vale's low hum;
  - panel 2: Terradon snores;
  - panel 3: KRUMP, the ground bursting, then dirt pattering down;
  - a soft pop for each bubble, and a soft swish as a panel comes in.
  The Lobby's song fades out while the comic is open and comes back after.
  There is no ambience bed.

How the video was made: the page's audio was recorded beside the speakers
and muxed with Playwright's video. The software renderer makes Playwright's
video run about 11% slow, so the video was rescaled to real time, fitted on
the three panel turns (residuals under 12 ms). The KRUMP sound lands within
about 0.1 s of the KRUMP picture. The game draws at 60 fps; the video is 30.

The stills (`r6-<lang>-844x390-*.webp`) were taken in a separate pass, so
taking them didn't stall the video.
