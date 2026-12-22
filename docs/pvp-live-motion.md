# Live PvP motion

Strong hits previously froze every fighter's displayed position and animation
for 55–110 ms while the authoritative server kept moving. Unrelated fights in
FFA/teams could repeatedly trigger this pause; any knockout also slowed all
animation and zoomed the camera while other players were still fighting.

Live combat now uses hit flashes, haptics and a short, bounded push of the
local camera without global hit-stop. Knockout slow motion/zoom is reserved for a
non-playing phase. Damage, movement rules and server simulation are unchanged.

**One push, not a shake (22 Dec 2026).** Until then every hit and skill used
Phaser's camera shake, which puts the picture at a new random place every
frame. At a steady 60 frames a second the owner still felt "a light jerking"
when casting and when being hit, less with Reduce motion on. It also grew
with the square of the camera's zoom, so High shook about 2.6 times as far
as Low. `battle/camera-push.ts` takes the place of the camera's shake
effect: the picture goes once the way the blow went (down, for an effect
with no direction) and eases back.

- What reads as a stutter is how far the picture moves between two frames,
  so that is what is bounded: a bigger push takes longer to rise.
- Hits and skills share one cap (`CAMERA_PUSH.live`, 0.5% of the view's
  width, about 5 px on a phone). An ultimate's moment, a knockout and a
  boss's slam may go to 0.9% (`strong`).
- Pushes never add up or start over: a smaller one during another is let
  go, a bigger one takes over from where the picture is.
- Reduce motion has none, as before. Flash and vibration are unchanged.

A Voltkit duel in the real client at 965×434, 72 s, the picture's jump from
one frame to the next (CSS px, 95th percentile and largest):

| Within 250 ms of a hit on you | Before     | After    |
| ----------------------------- | ---------- | -------- |
| High                          | 11.7, 18.3 | 2.0, 2.5 |
| Low                           | 4.4, 6.8   | 2.0, 2.0 |

New effects call `fx.shake(ms, intensity)` or `pushCamera`, never
`camera.shake` (`tests/unit/camera-push.test.ts` fails on it and holds the
bounds above).

Battle nameplates retain unchanged text nodes/title styling. Their movement uses
transforms rather than rewriting left/top, leaving profile preview positioning
unchanged. Text changes still update immediately.

Validation: hit-feel/interpolation unit tests, four-player browser simulation,
and a browser regression that injects attacker/victim/unrelated critical KOs,
checks that the live scene never freezes/slows/zooms, checks stable text nodes
across frames and verifies subsequent name changes.

One local Chromium software-rendered comparison of the existing 5-second
four-player profile measured style recalculation time 0.395 → 0.205 seconds and
layout count 121 → 68. Frame timing was variable; this is evidence of reduced
DOM work, not a phone FPS benchmark or a claim that network latency is fixed.
