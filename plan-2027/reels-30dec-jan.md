# Reels from 30 Dec 2026 through January 2027

The owner approved the days and ideas (25 Dec: "Duyệt lịch Reel"), with the lead session's pace changes. No film is approved: each Reel, with its cover, caption and story, goes to the lead session and the owner, and enters plan.json only after their yes to that film. Work about ten days ahead (New Year, then 30 Dec, then 2, 5 and 7 Jan).

Every post is a Reel (owner, 25 Dec). Each one is made for someone who has never seen the game:
- the first second shows the best moment, already moving;
- within 3 s it's clear what the game is;
- it reads without sound;
- it ends on "Play free".

Its still is the cover and the story.

Pace and motion (lead session, 25 Dec):
- No shot shorter than 2.5 s: the owner has twice called cuts too fast.
- Any footage played by bots goes through the turn counter (`scripts/instagram/reels-2-0/turns.ts` on `claude/instagram-2-0-reels`): under 1.5 turns a second, no facing held under 0.25 s, read at 30 frames a second. A boss's face never switches faster than about 0.3 s.
- Two Reels of the same shape in a row each get their own first second.

Rules for this plan:
- Nothing from 2.0.
- No prices, coin packs or coin amounts.
- Facts checked against main on 25 Dec: 18 fighters in 9 elements, 8 duel courts, 7 raid bosses, a 70-floor Spire, Quick Match, 2v2, free-for-all, Roulette, the Plaza with Orb Ball, and three pets (Sproutling, Quillpup, Shellkin).

Songs take turns: pvp → pvp-alt → lobby. Christmas used lobby, so New Year opens with pvp.

Posting days: Tue, Thu and Sat at 5:40 PM PT, plus a few Sundays. Each story goes out an hour later in the same run, or at 11:40 AM PT the next day.

| Day (PT) | Reel | Footage | s | Song |
|---|---|---|---|---|
| Wed 30 Dec | **Pets** (moved up from 10 Jan, LEAD 25 Dec): 4-5 tiny gags, each a cause, a surprise, the champion's reaction and a payoff, ~2.5-3.2 s; a different champion each, the pets' real moves only | pets-reel film pipeline (the game's pet rig, Plaza painted art) | 15 | lobby |
| Thu 31 Dec | **Happy New Year** (assigned): Cindrake lights the rocket with its tail, fireworks over the Plaza's fountain, live rigs, firework sounds | the holiday film pipeline | 12.3 | pvp |
| Sat 2 Jan | **Four friends vs Cragmuff**: read the marks, dodge, the last hit | raid filmed from the whole arena (pvp-video cast-match) | 15 | lobby |
| Tue 5 Jan | **Pyranda, skill by skill**: each skill's name, then the cast and what it does; ends on the third skill and a knockout (no old ultimate) | battles.spec, one skill per 4–6 s (owner, 21 Dec, slow pace) | 25 | pvp |
| Thu 7 Jan | **Orb Ball in the Plaza**: two bots against two, someone jumps in and scores | screens.spec SCREEN=plaza | 12 | pvp-alt |
| Sat 9 Jan | **From 1–2 to 3–2**: a whole duel's last two rounds, as a spectator | pvp-video, Hard bots, Neon Rooftop | 20 | lobby |
| Sun 10 Jan | **Gone fishing** (LEAD 25 Dec): a champion fishes at the Plaza's dock: the cast, a bite, the catch, a friend's pet watching | Plaza film pipeline | 12 | pvp |
| Tue 12 Jan | **Floor 50 of the Spire**: Prismell's mirror beams and the dodge (no old ultimates) | Spire run, Sun Atrium | 15 | pvp-alt |
| Thu 14 Jan | **Glacelle, skill by skill** | as 5 Jan, ending on the third skill and a knockout | 25 | lobby |
| Sat 16 Jan | **Roulette**: a new random fighter for everyone, every round | Roulette FFA, three rounds cut tight | 15 | pvp |
| Tue 19 Jan | **5 of our 8 courts**: each court's own trick, about 3 s each (the lily pond surges, the ring closes...) | battles.spec per court | 15 | pvp-alt |
| Thu 21 Jan | **Walk in a legend**: Mythical entrances and victories (only scenes live by then) | skins.spec + make-reel.py | 15 | lobby |
| Sat 23 Jan | **Stick together**: 2v2, partners close hit harder, a comeback | pvp-video 2v2 | 15 | pvp |
| Tue 26 Jan | **Voltkit, skill by skill** | as 5 Jan, ending on the third skill and a knockout | 25 | pvp-alt |
| Thu 28 Jan | **The Storm Twins**: two bosses at once, four players | raid film | 15 | lobby |
| Sat 30 Jan | **Which element are you?** Five elements, one fighter and one skill each (no ultimates), about 3 s each | ult-video / battles | 15 | pvp |

Notes:
- Old ultimates (main's drawing) are never a Reel's peak until 2.0 redraws them (LEAD 25 Dec): basics, dashes, jumps, knockouts and chases carry the shots. The ultimates Reel waits for 2.0's day (staging branch: claude/instagram-ultimates-reel).
- Fight Reels: a wide camera, real action, new heroes each time (owner 25 Dec, docs/instagram.md).
- Fifteen Reels in about four and a half weeks: three or four a week, as asked.
- Reel 29 (Mon 28 Dec) and its hold stay as they are.
- Lunar New Year (Sat 6 Feb) falls after this plan; I'll bring it ten days ahead as you asked.
- Any line can swap for a 2.0 Reel once 2.0 is live and the owner says so. This plan has none.
- Each Reel goes to the lead session and the owner before anything enters plan.json.
