# Full-viewport raid presentation

Boss fights and boss skill practice share a fixed overview camera. The drawing
surface fills the available battle stage on desktop and landscape touch devices.
The health display overlays this surface, and the camera fits the entire
1600 × 900 fighting floor below its measured bottom edge, with a 6 CSS px gap.
Uniform scale preserves circular warnings and hitboxes. On desktop, portrait
and with reduced motion, player movement, casting, downing and knockouts do not
pan or zoom the raid camera. Browser-bar resizing and changes in HUD height
recalculate the available view at the renderer's density.

## Phones in landscape: the follow camera

On a landscape phone (touch, at most 600 CSS px tall; tablets keep the overview) the whole court made fighters tiny and easy to lose
(owner, 20 Nov 2026), so raids and the Spire follow the raider there
(`RaidCamera` in `apps/client/src/raid-camera.ts`):

- **One steady zoom, whatever the boss casts** (owner, 16 Dec 2026: "nên
  giữ một mức zoom vào tướng của mình nhẹ nhàng chứ ko xa quá cũng ko nên
  quá gần như pvp để còn thấy được chiêu của boss ... tránh zoom out toàn
  cảnh khi boss xài chiêu vì có thể gây confusing"). The zoom is halfway, in
  scale, between the whole-court overview and a phone's PvP zoom
  (`raidFollowZoom`: the geometric mean of the two, from the shared
  `PHONE_PVP_ZOOM`), and only a resize or a turn of the phone changes it. On
  844×390 that is zoom 0.49 against the overview's 0.37 and PvP's 0.63:
  fighters about 1.3× the size of the whole-court view, PvP's about 1.3× that.
  The court's top edge never goes under the HUD.
- The view leans 35% of the way toward the nearest boss, but the raider always
  stays inside the middle 62% of the view. A downed raider's camera stays on
  them. Between chapters and at the end, with nobody to follow, the view holds
  where it was.
- **Court-wide casts no longer pull out.** Until 16 Dec the camera framed
  every court-wide warning and mechanic (`raidFrame`), out to the whole court
  for sweeps and dreams, and eased back in after: Cragmuff's Volley took
  844×390 from zoom 0.53 to 0.37. The attacks whose answer may lie anywhere
  keep `view: "court"` in `RAID_ATTACKS` (`packages/shared/src/raid.ts`):
  they are the candidates for an off-screen marker (below).
- **Snoozaku's dreams are the raids' one exception** (`raidDreaming`: a running
  dream, or a Dream Sequence, Twin Dream or Dream Tide warning). For the 9
  to 13 s a dream lasts the phone shows the whole court, gliding out once and
  back in once (about 2 s each, `DREAM_GLIDE_MS`): the rune pads, the eclipse icon and the dream panel were laid
  out to be read in that view, clear of the touch controls
  (`tests/visual/ascendant-snoozaku.spec.ts`). Leaning the steady view toward
  the pads still put the eclipse icon off screen at 844×390 and a pad's ring
  under the joystick at 667×375.
- **A story Keeper's phase may hold its stage in view** (`stage` in its view,
  `apps/client/src/story/keepers/`; Lumiwick's three rings are the only one).
  `raidStageView` puts that part of the court, whole, in the middle of what
  the HUD and the touch controls leave clear, at the steady zoom or as far
  out as it needs, with room over it for an ally's name tag (`STAGE_TAG`).
  A raider blown up to 220 px out of it stays in the same view; past that
  the view follows them. It glides there and back like a dream's.
- **What the steady view shows, measured.** Bots played every boss (the
  balance simulator's stand-ins, two runs each alone and in a party of four,
  sampled every quarter second), and each warning that reached the followed
  raider was checked against the view at 667×375, 844×390, 852×393 and
  932×430, with the HUD and every touch control's box as measured on those
  screens. See "Measured coverage" below.
- The off-screen boss gets the PvP arrow circling the raider. Off-screen allies
  get a small arrow in the allies' blue (as on their nameplates, whatever their
  champion's colour) at the screen's edge (`ally-bearings.ts`); a downed ally's
  turns red with a pulsing "!", so a reviver knows where to run.
- **Clear of the touch controls.** The joystick's and skill buttons' reach in
  from each side is measured once per layout (`ControlSides`, on the first raid
  frame after `fitRenderer` or after the controls are laid out again,
  `TouchControls.onLayout`). Your raider always stands between them, with
  about a fighter's half-width to spare; the court may scroll past the screen's
  edge for that, showing the dim scenery round it. The boss is kept clear too
  when both fit.
  When the boss still ends up under the buttons or the joystick, it gets the
  off-screen arrow, and right-side ally arrows sit by the buttons (never under
  them or over the clock).
- **Prismatail's Turn mirror / Look away** on phones are one round contextual
  button in the touch cluster's slot, left of skill 1 (above it on a narrow
  screen; `mobileLayout`'s `context`), as action games put an interact prompt
  by the skills. It shows only when usable: Turn mirror by a mirror, Look away
  while Glare winds up (taking the slot, with the wind-up as a gold ring). The
  follow camera keeps your raider clear of the slot. Desktop keeps both as
  labelled buttons.
- Players who prefer the overview tick **Whole court in raids** in Settings →
  Controls (phones only; `raidCourt` in the saved controls). The Ascendant
  specs that read the whole arena against the HUD and touch controls choose it.

Dim mirrored continuations of the current floor fill the newly exposed perimeter.
Eight images reuse the selected baked floor texture, including asynchronous art
refreshes; they introduce no extra image downloads or floor bakes. The brighter
central floor and its existing border define the fighting area. The perimeter is
scenery: collision bounds, spawns, boss mechanics and server coordinates remain
unchanged. Leaving a raid hides these images and restores the existing PvP/solo
practice camera and desktop HUD placement.

The visual layout checks cover all seven bosses in normal and skill-practice
states, small phone/browser-bar sizes and desktop shapes. They verify the HUD gap,
all four fighting-floor corners on desktop, a phone's zoom held through a
court-wide warning, unchanged camera position when a learner moves to the edge
on desktop, mechanic-control alignment, and the scene's shared floor textures.

## Measured coverage (16 Dec 2026)

How much of each boss's warnings the steady phone view shows (`raidFollowZoom`),
measured as above: every warning that reached within 150 px of the followed
raider, on the court's 25 px grid, against the view below the HUD and outside
every touch control's box.

| What                                                             | 667×375 | 844×390 | 852×393 | 932×430 |
| ---------------------------------------------------------------- | ------- | ------- | ------- | ------- |
| The way out (nearest safe spot) in view                          | 100%    | 100%    | 100%    | 100%    |
| Long lines and cones: share of their area in view (lowest kinds) | 78–91%  | 87–95%  | 81–92%  | 88–95%  |
| Court-wide casts: nearest pillar or island in view               | 87–100% | 96–100% | 90–100% | 96–100% |
| Tidelotl's High Tide: every island in view                       | 38%     | 68%     | 54%     | 54%     |

The lowest kinds are Prismell's Fan Display (650 px long), Cragmuff's Charge,
Inkpurr's Lunge, Prism Lance and the Storm Twins' Twin Rush: what is off
screen is their far end, away from the raider. Not measured: Inkpurr's Split
copies (which one casts a shadow) and the Ascendants' own mechanics. Compared
with the old cover zoom, the steady view shows more of every long shape and
answer piece on the modern sizes (High Tide's islands 29% → 68% at 844×390).

Where a mechanic's answer can be off screen (High Tide's islands, Split's
copies: the `view: "court"` attacks), the next step proposed is a marker at
the screen's edge pointing to it, as allies have, rather than a zoom. (In the
steady view all four of a dream's rune pads showed only 63–69% of the time on
the modern sizes, which is why dreams keep the whole court.)

## Phones: the shared top corners

Every raid and every Spire floor share one top layout on landscape phones
(owner, 21 Nov 2026), whatever the boss, now and in later updates:

- The quick-chat button in the top-left corner and the gear in the
  top-right, both 4px in from the safe area, the same size and height.
- The boss's (or floor's) HUD between them, with the same 56px clear on
  both sides, so its bar is centred on screen.
- Under them: the party's health on the left (screens/raid-party.css), the
  clock on the right (see-through glass, no blur: battles stay blur-free).
- A boss's own actions in the touch cluster's contextual slot by skill 1.

The rules use only `battle-raid` and `touch-mode` (no boss or floor
selectors), so a new boss or floor gets them as it is. Keep boss- and
floor-specific UI out of these corners. `tests/visual/raid-corners.spec.ts`
checks every boss in `RAID_BOSS_ORDER` (a new one is checked without a test
change), a Spire wave floor and boss floor, with and without the Dynamic
Island's insets.
