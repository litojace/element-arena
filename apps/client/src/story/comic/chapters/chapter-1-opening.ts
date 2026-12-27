/**
 * Chapter 1's opening comic, before its first stage (T1): panels 1, 2, 3,
 * 3a and 3b of docs/story/03-chapter-1.md on claude/story-design
 * ("Sample panels", "Opening", with their drawing and motion notes). The
 * road east, the boulder, Terradon waking, Wombolder bursting out to say
 * hi, your reply. Lines marked † there are the champions' own Lobby lines
 * (quips keys), so they read word for word in every language.
 *
 * Framing and motion are data: where each figure stands, its pose, its
 * beats, the camera, when each bubble and sound comes in, the shake and
 * how long each panel plays. Changing the panels changes only this file.
 *
 * The boulder is a rock from the Plaza's kit, not Terradon's Shell Up:
 * the rig keeps Terradon's back crystal showing in its shell (as in a
 * fight), which read as a shard falling off it in a still panel.
 */
import type { Comic } from "../comic-types";

export const CHAPTER_1_OPENING: Comic = {
  id: "ch1.opening",
  place: { before: "c1-t1" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.title",
  pages: [
    {
      // Panel 1 · establishing · eye level, low · 4 s: a cold open (the
      // story review "The Eighth Note", point 5; account 1's LEAD on
      // #1505): the Vale is off-key before any words. The hum, then a
      // second, sour note over the windmill; the scene flinches (a light
      // jolt) and you flinch, then squint; only then the place's name. Why you came
      // is the next page's caption, the rock the one after.
      id: "road",
      panels: [
        {
          backdrop: "vale-wide",
          width: 1,
          ms: 4000,
          // "A low, slightly flat hum first; a breeze."
          cues: [
            { at: 300, cue: "hum" },
            { at: 600, cue: "breeze" },
            // The sour note, heard with its lettering and the flinch.
            { at: 1100, cue: "sour" },
          ],
          // Pans right along the road, from you to the boulder; the far
          // layer barely moves, the near tuft slides most.
          camera: {
            from: { x: 3, y: 0, zoom: 1.07 },
            to: { x: -3, y: 0, zoom: 1.07 },
            ms: 4000,
          },
          props: [{ rock: 7, spot: { x: 66, bottom: 12, height: 36 } }],
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              moods: [
                { at: 1150, mood: "worried" },
                { at: 2300, mood: "listening" },
              ],
              gazes: [{ at: 1150, gaze: "down" }, { at: 2300 }],
              spot: { x: 33, bottom: 13, height: 30 },
              // You flinch at the sour note (the rig's hurt pose and its
              // wince), then squint at the valley.
              beats: [
                { at: 1150, pose: "hurt" },
                { at: 2300, pose: "blink" },
              ],
            },
          ],
          // The sour note: the scene flinches with it.
          shake: { at: 1150, strength: "light" },
          sounds: [
            {
              text: "hmmMMmm~",
              x: 42,
              bottom: 3,
              tilt: -3,
              size: "soft",
              at: 300,
              drift: true,
            },
            {
              // Off-key: tilted against the first, up by the windmill.
              text: "hMm…mm?",
              x: 74,
              bottom: 52,
              tilt: 11,
              size: "soft",
              at: 1100,
              drift: true,
            },
          ],
          caption: "story.ch1.opening.place",
          captionAt: 2400,
        },
      ],
    },
    {
      // Why you came (the read-through, P1): the same road, the Coliseum on
      // the horizon before you, your snacks in hand.
      id: "why",
      panels: [
        {
          backdrop: "vale-wide",
          width: 1,
          ms: 3600,
          cues: [{ at: 200, cue: "breeze", volume: 0.8 }],
          // Toward the Coliseum, where you are looking.
          camera: {
            from: { x: 0, y: 0, zoom: 1.08 },
            to: { x: -3, y: 1, zoom: 1.14 },
            ms: 3600,
          },
          // The rock of the page before is still on the road ahead of you.
          props: [{ rock: 7, spot: { x: 77, bottom: 19, height: 45 } }],
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              has: { picture: "snack-bundle", x: 32, up: -4, width: 42 },
              walkIn: { from: -14, ms: 1500 },
              spot: { x: 32, bottom: 20, height: 38 },
            },
          ],
          caption: "story.ch1.opening.came",
          captionAt: 500,
        },
      ],
    },
    {
      // Panel 2 on its own page, wide: its caption (the rock) needs the
      // panel's top, and Terradon's bubble sits beside its head, clear of it.
      id: "wake",
      panels: [
        {
          // Panel 2 · close · 3 s: the boulder wakes; it is Terradon. The
          // caption lands on the rock, which then talks.
          backdrop: "vale-close",
          width: 1,
          ms: 3000,
          // "A long, comfortable snore."
          cues: [{ at: 1000, cue: "snore" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: -2, zoom: 1.1 },
            ms: 2600,
          },
          actors: [
            {
              who: "terradon",
              pose: "idle",
              // Asleep the whole panel, eyes shut and content (the rig's
              // happy face): it snores, and says "five more minutes" in
              // its sleep. Never wide-eyed while it snores.
              mood: "happy",
              noShadow: "cut off",
              spot: { x: 47, bottom: -40, height: 96 },
            },
            {
              // Near: you at the left edge, mid-poke. The design asks for
              // your paw alone; the rig has no arm apart from the champion,
              // so you lean into the frame instead.
              who: "you",
              pose: "basic",
              at: 0.2,
              facing: "right",
              moods: [{ at: 1500, mood: "listening" }],
              noShadow: "cut off",
              spot: { x: 4, bottom: -30, height: 80 },
              beats: [{ at: 150, pose: "basic" }],
            },
          ],
          sounds: [
            {
              text: "Zzz",
              x: 66,
              bottom: 52,
              tilt: -10,
              size: "soft",
              at: 1000,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "terradon",
              line: "quips.terradon.fiveMore",
              // Over Terradon's head, under the caption (the panel's top).
              left: 22,
              right: 22,
              top: 23,
              at: 1400,
            },
          ],
          caption: "story.ch1.opening.blocked",
        },
      ],
    },
    {
      // Panel 3 on its own page.
      id: "burst",
      // The music comes in with the KRUMP (owner, 21 Dec: "Nhạc từ lúc
      // KRUMP"); panels 1 and 2 have none, the sour note is the hook. The
      // duel's song (pvp.m4a), from its strongest early hit at 9.01 s,
      // 10 ms ahead so its attack lands with the burst (the burst cue's
      // `at`), and on through 3a until a reply is picked: 144 bpm and
      // bright where the Lobby's Arena Stance is slowed and warmed, and 3a
      // leads into a fight. That stretch is the song's softer early part:
      // at 0.9 of its level in the mix it sits about 4.5 dB under the
      // Lobby's song, and the KRUMP 12 dB or more over it (PR #1505).
      song: { theme: "pvp", from: 9.0, at: 300, volume: 0.9 },
      panels: [
        {
          // Panel 3 · wide · low angle · 3.5 s: the road bursts open.
          backdrop: "burst",
          width: 1,
          ms: 3500,
          // "A ground burst, then dirt pattering down."
          cues: [
            { at: 300, cue: "burst" },
            { at: 750, cue: "patter" },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 3500,
          },
          shake: { at: 300, strength: "strong", fly: true },
          props: [
            { picture: "vale-hole", spot: { x: 32, bottom: 5.4, height: 21 } },
          ],
          actors: [
            {
              who: "wombolder",
              pose: "victory",
              at: 0.5,
              on: "its hole's near lip",
              // Leaping out, over the hole: nothing there to take one.
              noShadow: "in the air",
              spot: { x: 32, bottom: 6.4, height: 47 },
              rise: { at: 300, ms: 300 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              tag: true,
              moods: [
                { at: 600, mood: "surprised" },
                { at: 1700, mood: "listening" },
              ],
              spot: { x: 80, bottom: 13, height: 31 },
              // Knocked a step back: surprised, not hurt (big eyes).
              beats: [{ at: 600, pose: "hurt" }],
            },
          ],
          sounds: [
            {
              text: "KRUMP!",
              x: 54,
              bottom: 44,
              tilt: -8,
              size: "loud",
              at: 400,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "quips.wombolder.tunnel",
              left: 3,
              right: 56,
              top: 11,
              at: 1200,
            },
            {
              who: "wombolder",
              line: "story.ch1.opening.newOnes",
              left: 45,
              right: 3,
              top: 11,
              at: 2200,
            },
          ],
        },
      ],
    },
    {
      // Panel 3a · medium, over your shoulder · waits for your reply.
      // Wombolder says the story's premise once, plainly: a note, and what a
      // tussle is for, before you answer. Between its two lines the ground shakes a
      // little, and nobody says a word about it (Plan A does: "Feel that?").
      id: "reply",
      panels: [
        {
          backdrop: "vale-medium",
          width: 1,
          ms: 4000,
          cues: [{ at: 2050, cue: "rumble", volume: 0.6 }],
          shake: { at: 2000, strength: "light" },
          props: [
            {
              picture: "pebbles-a",
              spot: { x: 80, bottom: 9, height: 10 },
              motion: { kind: "hop", at: 2000 },
            },
            {
              picture: "pebbles-c",
              spot: { x: 47, bottom: 9, height: 8 },
              motion: { kind: "hop", at: 2080 },
            },
          ],
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: 0, y: 0, zoom: 1.05 },
            ms: 3000,
          },
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              mood: "gentle",
              gaze: "left",
              moods: [{ at: 2900, mood: "normal" }],
              spot: { x: 62, bottom: 14, height: 46 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              noShadow: "cut off",
              spot: { x: 22, bottom: -34, height: 92 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.opening.premise",
              left: 20,
              right: 42,
              top: 7,
              at: 300,
            },
            {
              who: "wombolder",
              line: "story.ch1.opening.premiseBump",
              left: 51,
              right: 3,
              top: 7,
              at: 2900,
            },
          ],
        },
      ],
      replies: [
        { id: "bringIt", line: "story.ch1.opening.bringIt" },
        { id: "rockOkay", line: "story.ch1.opening.rockOkay" },
      ],
    },
    {
      // Panel 3b · close · 2.5 s, only after "…Is the rock okay?":
      // Wombolder not looking round; the boulder asleep behind, soft.
      id: "rock",
      after: "rockOkay",
      panels: [
        {
          backdrop: "vale-close",
          width: 1,
          ms: 2500,
          // "A faint snore from behind."
          cues: [{ at: 300, cue: "snore", volume: 0.45 }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.04 },
            ms: 2500,
          },
          props: [
            { rock: 7, soft: true, spot: { x: 18, bottom: 16, height: 34 } },
          ],
          actors: [
            {
              who: "wombolder",
              pose: "idle",
              facing: "right",
              mood: "gentle",
              noShadow: "cut off",
              spot: { x: 60, bottom: -30, height: 100 },
              beats: [{ at: 800, pose: "blink" }],
            },
          ],
          sounds: [
            {
              text: "Zzz",
              x: 12,
              bottom: 52,
              tilt: -10,
              size: "soft",
              at: 300,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.ch1.opening.itsFine",
              left: 6,
              right: 6,
              top: 8,
              at: 500,
            },
          ],
        },
      ],
    },
  ],
};
