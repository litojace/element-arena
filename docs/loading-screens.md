# Loading screens: the startup curtain

Opening the game used to show four different screens in about two seconds
(an HTML "Entering the arena…" page, the plaza front door with "Checking your
account…", a starfield "Opening the arena…" panel, then the Lobby), and the
Lobby kept changing after it appeared: "Log in / Sign up" turned into the
player's profile and coins, the default fighter (Voltkit) swapped for the one
the account last picked, the Journey card and the worn skin arrived last.

Measured in the visual harness with 250 ms per request (Nov 2026): the Lobby
was drawn at about 1.75 s, the saved fighter arrived at about 1.95 s and the
Shop record (coins, skins) at about 2.5 s. The Lobby only waited for the
account and the socket, while the raids, Spire and Shop records loaded one
after another and the saved fighter and avatar were not waited for at all.

## What other games do

- **Hold the splash until the home screen is complete.** Supercell describes
  Brawl Stars loading its UI, textures, sounds, models and animations while
  it connects to the server, before any menu is shown
  ([Titan game engine](https://supercell.com/en/news/titan-game-engine/)).
  The common pattern in big mobile games (an observation from playing them,
  not something the studios document) is one branded screen with a progress
  bar that opens on a home screen already in its final state: your look,
  your currency, your fighter.
- **Gate on readiness, not on a timer.** The screen ends when a checklist of
  things the first screen needs is done, with a safety cap so it never traps
  a player (Roblox's loading-screen guide uses a forced timeout for the
  same reason:
  [Roblox loading screens](https://create.roblox.com/docs/players/loading-screens)).
- **A fade hides the swap.** A short fade covers the moment the scene behind
  changes; it should be quick, since a slow transition repeated often
  becomes tedious
  ([screen transitions that feel good](https://bugnet.io/blog/how-to-implement-screen-transitions-that-feel-good)).
- **Progress, not just a spinner.** Waits of over a second need feedback;
  long ones a percent-done bar
  ([Nielsen Norman Group, response times](https://www.nngroup.com/videos/3-response-time-limits-interaction-design/)).
  The bar must never move backwards.
- **No half-drawn pictures.** `img.decode()` resolves once an image is safe
  to show without a blank or partial frame
  ([MDN, decode()](https://developer.mozilla.org/docs/Web/API/HTMLImageElement/decode)).

## How TussleTails does it

1. `index.html`'s boot shell shows the same sky, title and bar as the curtain
   while the code downloads (it remains the retry page when code fails).
2. `startStartupCurtain` (`startup-curtain.ts`) holds the curtain
   (`server-connection.ts`) from the first frame. A healthy server no
   longer removes it; the bar moves through the startup steps:
   server (30%) → account → profile (50%) → connection (72%) → scene (88%).
3. The hub is not drawn before `AccountUI.checked`, which now also waits
   (up to 4 s) for the saved fighter and avatar. The raids, Spire and Shop
   records load together, so the profile takes one round trip, not three.
4. When the first real screen is drawn underneath, `sceneSettled` waits for
   fonts, decodes the pictures on screen and waits for the Lobby fighter's
   live rig (`.is-ready`), at most 2.5 s; then the bar fills and the curtain
   fades in 0.45 s (it takes taps as soon as the fade starts).
5. Signed out, the curtain lifts as soon as the front door can show its
   sign-up / log-in panel. A server that is waking up, offline or failed
   keeps its own status and retry button. Once the server has answered, the
   curtain waits at most 12 s (`CURTAIN_CAP_MS`) and then shows whatever the
   game has.

   **A new player's first battle** opens under this same curtain
   (`training/first-battle.ts`, [onboarding.md](onboarding.md)): the bar goes
   on from the profile (50%) through the training's room and its arena (to
   97%), by itself between the few big pieces it waits for, which alone take
   it no further than 80%, so the last second moves too
   (`curtain/first-battle-bar.ts`), and the runner goes with every bit of it
   (`creeps` in `curtain/runner-gait.ts`): it never stands still for more than
   0.7 s, a slow start included, or goes back (owner, 1 Jan 2027). The match's own black loading never shows. The arena's wait ends by itself
   (`arena-wait.ts`), so the 12 s don't cut it. Over the front door, the door
   stays until the curtain fading in covers it: the Lobby isn't drawn under a
   curtain still half clear.

6. **Every Lobby panel is ready when the curtain lifts** (owner, 28 Nov:
   a tap on any tile must never show a wait). At sign-in, beside the
   profile's own load, `AccountUI.warmLobby` asks for each panel's data the
   way the panel does (the player card's records, name status and first
   page of matches; Friends; Ranks, both boards; the Raids panel's friends)
   and loads the code of the screens that load on demand (Raids, the Shop,
   the Journey), every den's drawing and painted pictures (`preloadDens`:
   the den you stand in first, then the other seven, about 3.7 MB the
   first time, so a den you switch to shows at once: owner, 9 Dec) and every font the
   game downloads (`font-warm.ts`: the Plaza's Barlow Condensed and DM Sans
   used to swap in a moment after it opened). Once the scene is complete the curtain waits for that too,
   at most 1.5 s more (`LOBBY_WAIT_MS`), with "Tidying the Lobby…" on
   the bar while it does; a slow or failed answer never holds it longer,
   and `CURTAIN_CAP_MS` still caps everything. Small JSON, code and fonts,
   and the dens' pictures (what is not in by the cap comes in behind the
   Lobby).
   Then, without the curtain waiting, every picture Raids shows is
   downloaded, none decoded (owner, 5 Dec: the game is light, load what a
   tap would wait for; `warmRaidPictures`): first the hall's (the Spire's
   poster and the seven cards, about 1 MB), then a boss's painting, a room's banner and the trophies (about 2.3 MB). Raid
   art is not installed with the game, so this is what has it on the phone
   before the first tap; the service worker keeps it after. Once Raids is
   unlocked, never with Save-Data. The rest of what a tap shows is already
   on the phone: the frames' pictures and the fonts are installed by the
   service worker, and the fighters are drawn by the client. Never during a
   battle (a room rejoined at startup): the warm-up waits for the battle to
   end and the curtain doesn't wait for it.
   Each panel then opens on the copy it has, whatever its age, and asks
   again behind it once the copy is older than `COPY_MAX_AGE_MS` (30 s;
   Friends 10 s). An answer the same as the last one is the same object
   (`server-copies.ts`), so the panel draws nothing again; a changed one is
   redrawn in place. A POST, the server saying records changed, and another
   account forget the copies as before; another account also forgets what
   was drawn from them. `tests/visual/lobby-ready.spec.ts` opens each panel
   the moment the curtain lifts, with every API answer 600 ms late, and
   fails on any loading state or a panel built again after its first frame;
   it also checks that every Raids picture and every font are in soon after
   the curtain lifts.

   **What is open comes first.** Everything downloaded before it is needed
   (the dens, Raids, the skill tiles, the next start's painting, the story,
   the Plaza, the courts) waits in one line (`art/ahead-line.ts`): twelve
   files at a time, the soonest a player can need in front (`ORDER`). Nothing
   new starts while the screen shows a picture that hasn't come, while a
   screen loads what it waits for (`playerWaitsFor`), or in a match. A new
   warm-up goes through `downloadAhead` or `ahead`, never straight to `fetch`
   or `new Image()`. What the player opens never waits in the line: it asks
   for its own at once. The browser can't do this alone: it raises a shown
   picture's priority, but doesn't take back what it already sent for, and
   the Lobby sent for the Plaza's 158 pictures (6.9 MB) at once. The raids'
   four posters, on a built game over HTTP/2 from a first visit, 844×390
   (2 Jan 2027; one run each, from the tap on Raids to the last poster):

   | Line     | Tap after the lift | Before | Now   |
   | -------- | ------------------ | ------ | ----- |
   | 400 KB/s | 0.3 s              | 14.1 s | 3.4 s |
   | 400 KB/s | 1.5 s              | 10.8 s | 3.1 s |

   With 6 at a time a slow line stood half idle and the Plaza came much
   later; with 20 the posters took up to 0.7 s longer.
   `tests/visual/open-screen-first.spec.ts` holds the posters back and fails
   if anything for later is asked for meanwhile.

7. **This device's copy of the profile** (`profile-copy.ts`): what the first
   screen shows (account, coins, worn skins, raid look, Journey and missions
   cards, Spire card, avatar, the account's fighter) is kept in
   `localStorage` whenever it changes. The next start draws the hub from it
   at once while the fresh profile loads (`AccountUI.fromCopy`), so the
   curtain no longer waits for the profile's round trips. It still gives the
   fresh copy up to 800 ms (`COPY_GRACE_MS`): on a quick connection nothing
   changes on screen; on a slow one only what changed on another device
   updates after. The copy is only used for the same account, for 30 days,
   in the same format version; a fresh profile that fails to load drops it
   (the front door offers to try again, as before), a refused login and
   signing out forget it.
8. **No tips** (27 Nov 2026). The curtain showed a gameplay tip while it
   loaded (`loading-tips.ts`, 20–27 Nov); the owner took them out of the
   game: over a painting the tip and the status line covered the art. The
   curtain still never waits for a tap: the game opens as soon as its first
   screen is complete (the owner, 20 Nov: enter by itself, no "Tap to
   enter"; it still waits for the fighter, skins and pictures, so nothing
   pops in). `index.html`'s first inline script still reads
   `localStorage["ea-loading-tips"]` and sets a class nothing uses: it is
   left as it is because inline scripts are allowed by hash (CLAUDE.md);
   take the line out the next time that script has to change anyway.

9. **Paintings** (`loading-art.ts`, 20 Nov):
   hand-painted pictures, made in ChatGPT, of champions in Legendary and
   Mythical Shop skins fighting in the PvP modes
   ([loading-art-prompts.md](loading-art-prompts.md)). With one, the curtain
   takes its painting layout: the painting fills the screen and stays
   clear; the title stands top right by itself (the gold star beside it
   went, owner, 10 Dec: the wordmark alone); along
   the bottom a loading bar across the whole width, the runner on it, and
   one status line UNDER it at its left end (the owner, 27 Nov; before that
   the owner's style K of 20 Nov had the line over the bar and a tip above
   it). Each startup step fades the last status out, then the new one in,
   each shown at least 0.8 s so every step can be read (the curtain lifts
   once the status on screen has had its time), then the bar holds full for
   a beat and the curtain fades in 0.45 s. A shade along the bottom keeps
   the line readable on any painting. Every painting has the same chance,
   never twice in a row. The next start's painting is chosen and downloaded
   once the game is up (`ea-next-art`), so it is on the device before that
   curtain needs it; a first start shows the dawn sky. The painting
   fades in once decoded; a missing one leaves ink behind the same layout.
   index.html's boot screen reads the same key and takes the same layout,
   so nothing moves at the hand-over either.
   Paintings are named `startup-art-<scene>.webp` in `src/art/loading-art/`:
   a scene shows only once its picture is there. The service worker does
   not install them with the game (fourteen are 3.2 MB): it keeps the one each
   start downloads for the next (`sw.ts`, `arena-startup-art-v1`).
   Thirteen are painted with champions in them; the fourteenth,
   `calm-spire-road`, is the way to the Spire with nobody in it, modeled in
   Blender from the story comic's view
   ([how to make it](../scripts/comic-blender/spire_loading/README.md)).

The status line shows the bar's percentage beside it once the server has
answered (while it wakes up the bar is only an estimate, so no number).
Not downloaded megabytes: the curtain waits on answers (account, profile,
connection, drawing the Lobby), not on a download; the web app's offline
files come in the background and never hold it.

`tests/visual/startup-curtain.spec.ts` records every uncovered frame from
the start and checks the hub is only ever seen complete, from the saved copy
too, that the curtain never waits for a tap, the runner, the painting
layout and the next painting chosen ahead; `tests/unit/loading-art.test.ts` checks the
scenes' skins and that choices are even.

## The other loading moments

The same rule after startup: the player never watches a screen being put
together, and no cover ever traps them.

- **Logging in, another account, a dropped connection.** When the front
  door would show "connecting" or "loading" (a log-in from the front door,
  signing in as another account, the hub's connection lost, say when the
  app comes back from the background), `renderGate` holds the same curtain
  again (`startStartupCurtain(..., again)`): painting, runner and status line,
  fading in over what was showing, lifted the same way once the Lobby is
  complete, and capped the same way. A front-door screen that needs the
  player (signed out, another device) lifts it at once.
- **Raid and Spire briefings.** _I'm ready_ reads "Loading · N%"
  and waits, as the PvP Reveal does, until the battle engine, every
  fighter's art and the boss's illustrated floor are in (`briefing-ready.ts`,
  `arenaLoading` in main.ts, `scene.floorPending`); it ends once nothing
  new has loaded for `ARENA_WAIT_MAX_MS` (`arena-wait.ts`,
  [match-preload.md](match-preload.md), "A slow device").
- **Solo test mode.** It has no briefing, so a full-screen cover with the
  same progress line stays over the court until the arena has loaded
  (`#arena-overlay.is-practice-loading`).
- **The story.** Its map and trails open out of closed clouds once their
  pictures are in, Back working meanwhile
  ([story-world-map.md](story-world-map.md), "Never before its pictures are
  in").
- **Back to Raids after a raid.** The Raids screen's code loads while the
  server answers the leave (`AccountUI.loadRaids`), and the screen opens in
  place (`openHubPanel({ instant })`), in the same frame as the Lobby:
  never the bare Lobby first, nor the screen sliding in again.
- **Your fighter after any battle.** The Lobby is built again, and its
  live rig takes a moment: the still artwork stays hidden meanwhile (at
  most `ARRIVE_MS`, then it shows, as on Low graphics), and the fighter fades
  in once, already moving, instead of being swapped from still to live in
  front of the player.

`tests/visual/battle-cover.spec.ts` checks the briefing, Solo test mode, the
return to Raids and the fighter frame by frame; `startup-curtain.spec.ts`
checks the log-in and the dropped connection.

## How the startup screens look (27 Nov 2026; the sky, 1 Jan 2027)

One screen in two layers, both in the game's Poster look whatever look the
page wears: `index.html`'s boot screen (its inline `<style>`, drawn before
any code) and the curtain (`server-connection.css`). Ink, gold, Anton
capitals, a square bar with a hard shadow. A first start (no painting yet)
has the dawn sky (below); later starts show the painting chosen the start
before. Both draw the name in the two font
files at `public/assets/fonts/anton-latin-…` and `archivo-latin-…`, the
same files the look itself uses (`themes/poster/fonts.css`), fetched once.
Changing the boot screen's `<style>` or markup needs no new CSP hash (only
the inline scripts are hashed); keep the two layers' boxes in the same
places (`startup-curtain.spec`, "hands over without moving").

**The dawn sky** (owner, 1 Jan 2027: "Chọn A bình minh", in place of the
yellow cover in halftone). It is the sky the front door's airship flies
through (`welcome-deck/`): the same pictures, horizon, sun and drift, so the
curtain lifts from one onto the other.

- **Drawn in one place.** Its markup and styles (`.dawn-sky`) are in
  `index.html` only. The curtain wears a copy (`curtain/dawn-sky.ts`), and
  `offline.html` is built from the same page
  (`build-tools/offline-page.ts`). `tests/unit/dawn-sky.test.ts` holds its
  numbers to the airship's and the harness's page to the game's.
- **Colors first.** `--dawn` and the sun's light are there from the first
  frame; the three pictures, `loading="lazy"` so that they never compete
  with the styles the first paint waits for, fade in once all are in. None
  arriving leaves the colors. `sw.ts` keeps them for offline starts.
- **One clock.** Every layer's drift starts at the page's time 0
  (`keepSkyTime`), whichever copy draws it. Reduce motion and Low graphics
  hold it still, as they hold the airship's.
- **One sky at a time.** A small phone would hold every picture twice, so
  the airship's is not drawn under the curtain (`data-sky-covered`) until
  the curtain fades, and the curtain and its pictures leave the page after.
- **The names never cross.** Lifting off the sky, the curtain's name, bar
  and runner fade first (0.15 s), then the sky (0.45 s). Coming in
  over the sign-in (a log-in), the sky is first and its words follow. A
  painting fades with its words on it, as before.
- **No words at first.** `index.html` knows no language yet, so its English
  line fades in only after 2 s, by CSS; the curtain's own line is translated.
- **Stopped** (a failed load, the server failed or offline, `offline.html`):
  the same sky, still, the name where it was, the words under it in ink and
  a gold button. Red stays for danger.
- **The apps' launch pictures** are `--dawn` alone
  (`node scripts/native-splash.mjs`, after changing it). An iPhone stretches
  the picture over the screen, Android 11 and older too; Android 12 and later
  show the app's icon on one color (`#F3D4CF`). The browser's and the
  status bar's color follow the sky (`app/page-tint.ts`).

`tests/visual/dawn-sky.spec.ts` checks all of it in the browser.

**The runner** (`startup-runner.ts`, the owner's idea): the fighter this
device showed last (`arena-featured-fighter`; Voltkit on a first start), in
the skin it last wore here (`lastWornSkins` reads this device's copy of the
profile, before the account is known) until the profile names another,
in the game's own side view facing right (`creatureSvg(id, "right")`, the
battle rig's profile art, so nothing is downloaded), with its floor shadow
and a hard drop shadow (owner, 17 Dec: they look good and stay). It stands
on the bar at the end of the fill, and its legs keep pace with its glide
(owner, 17 Dec: `curtain/runner-gait.ts`, moved frame by frame by
`curtain/runner-motion.ts`): it makes its way to the bar's value at a run
(ten steps a second, each two of its own leg lengths, so the same in its
own heights on every screen), its legs step once per stride covered, so a
slow glide walks and a fast one runs, and the fill is drawn from where it
is, so it never runs ahead of the fill. The game never waits for it: it is
never more than a second behind the bar's value (further back it dashes,
longer strides at the same ten steps a second), and when the curtain is
released it reaches the end within the beat at full, so the curtain lifts
when it always did. The fade is on a timer and the runner moves on the
frames the page draws, so where the page drew none in the beat (the Lobby
being built on a slow phone) the fade itself puts the runner at the end
first (`runnerArrive`; the issue #1539, 22 Dec: the curtain faded with it
at 94%). While a waking server
only creeps the bar, it stands and breathes and takes a step once the bar
is half a stride ahead, never running on the spot; it always runs to the
bar's end. The swing fades in and out with its speed. It is drawn by the
game's code, so the boot screen has none: it steps onto the bar when the
curtain arrives. Reduced motion: it stands where the bar is, no glide. Low
graphics (`data-ui-effects="light"`): it glides with its legs still. A
stopped start (failed, offline) shows no runner.
`loading-preview.html?p=0.6&f=pyranda&art=rest-hoi-an` shows the curtain
to look at (the runner runs to `p`, then stands).

## Adding to the first screen

Anything new the Lobby shows on entry and that comes from the server should
be part of the profile load (`AccountUI.loadSession`, before `checked`), not
loaded after the hub appears, or it will pop in after the curtain. If it
should show from the saved copy too, add it to `ProfileCopy` (and bump
`PROFILE_COPY_VERSION` when the stored shape changes). New
pictures on the first screen are decoded by `sceneSettled` automatically if
they are `<img>` elements (not `loading="lazy"`). Keep the whole wait short:
the curtain is a cover for loading, not a reason to load more.

A new Lobby panel that asks the server for something asks through
`AccountUI.fetchCopy`, opens on the copy it has (never blank while a fresh
one loads), and is added to `warmLobby`; a panel whose code loads on demand
keeps its module once loaded (like `loadShop`), and `warmLobby` loads it.
Add it to `PANELS` in `tests/visual/lobby-ready.spec.ts`.
