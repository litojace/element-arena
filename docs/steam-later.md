# Steam: a plan kept for later

**On hold. Don't build, register or pay for anything here** until the owner
says so after the mobile launch. Owner, 8 Dec 2026, about 1:55 PM PT: "Thôi
giữ kế hoạch đó đi chừng nào làm xong mobile t tính tiếp" (keep that plan;
once mobile is done I'll think about it again).

This page only records the plan so a later session can pick it up.

## Why later

Real-time PvP needs enough players online to fill matches quickly. A Steam
launch with thin queues invites early "can't find a match" reviews, and
early Steam reviews are hard to undo. So the order is: a stable mobile
audience first (App Store and Google Play), then Steam into the same
player pool.

## What the game already has for PC and Steam Deck

Checked against `main` on 8 Dec 2026:

- **Controller support.** `apps/client/src/gamepad.ts` reads pads through
  the browser Gamepad API (standard mapping: Xbox, PlayStation and most
  Switch-style pads). `PAD_LAYOUT` maps every battle action (basic, three
  skills, ultimate, dash, jump, menu), with sticks to move and aim. The
  controls screen (`apps/client/src/controls-screen.ts`) shows the pad map
  and whether a pad is connected.
- **Keyboard and mouse.** `apps/client/src/controls.ts`: rebindable keys
  (two per action, by physical key code), casting style and aim assist.
  The player guide has the keyboard and controller table.
- **One player pool.** The game server has no platform split: web, the
  iPhone app and a future Steam build would all join the same queues and
  rooms (no platform check in `apps/server/src/server.ts`).
- **Bots fill empty seats** at Hard (`FILL_BOT_LEVEL` in
  `apps/server/src/bot.ts`): Quick Match's 1v1 stand-in, seats a 2v2 or
  Free-for-all search leaves, and empty seats of listed or Roulette rooms.
  This softens thin queues, but a Steam player who meets only bots is still
  the review risk above.

## What's missing

- **A desktop build.** Nothing wraps the game as a desktop app today (no
  Electron or Tauri in the repo).
- **Steamworks integration:** Steam login linked to existing accounts (so
  a player keeps their champions and coins across phone, web and Steam),
  the Steam overlay, and anything Steam expects of a shipped game
  (achievements are optional).
- **A Steam Deck layout at 1280×800.** Some Plaza visual tests already use
  1280×800, but the whole game (Lobby, battle HUD, raids, Shop, panels) has
  not been checked at that size as a target, nor with the Deck's own
  controls (for example its on-screen keyboard for text fields).

## Owner-only items

These need the owner (CLAUDE.md: money, accounts, store listings and legal
text):

- The Steamworks partner account and the per-app fee.
- Steam's own payment system, if real money is sold on Steam (Steam's rules
  for in-game purchases).
- The age rating, privacy text and the store page.

Steam's fee and rules: **not checked now**. Re-check them on Steamworks'
own pages when this starts, rather than trusting any figure from memory.

## First step when it resumes

Put up a **"Coming Soon" store page** to collect wishlists before building
the PC version. Wishlists show whether there is demand, and the page can
go up while the desktop build is made.
