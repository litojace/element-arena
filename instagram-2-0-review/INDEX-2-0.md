# The 2.0 launch set: index for the owner's approval

Every picture is on this branch (`claude/instagram-2-0-pictures`) in `instagram-2-0-review/`.
- Nothing is posted, scheduled or merged.
- Nothing goes out before 2.0 is live.
- Once you approve: the pictures go to `apps/site/social/` and the posts into `scripts/instagram/plan.json`, in a normal PR, after 2.0 is out.
- Made from `claude/game-2-0` at `0aaad77ed` (account 1's final default looks; #320).
- Checks on every picture:
  - no font fallback;
  - champions clear of every label and move row;
  - headline lines clear of each other;
  - nothing cut by a champion's frame (all 18 in three views);
  - small marks whole at 3–4x.

**Open question for you:** the update's public name. The captions say "the big update"; tell us if players will see "2.0" or another name.

**Proposed order:** one picture a day at 5:40 PM PT, starting the day 2.0 is live, each also as a story the next morning at 11:40 AM PT. This keeps your Reels-first rule: the Reel A "Glow-up" (filmed when the new moves are joined, sent to you separately) takes the first launch slot whenever it is ready, and these stills fill the days between.

| # | Picture | Files (feed / story / square) | Caption | When |
|---|---|---|---|---|
| 1 | Roster: all 18, new look | 03-roster-feed.jpg / -story.jpg / -square.jpg | A below | Launch day |
| 2 | 7 raid bosses, new looks | 31-raid-bosses-feed.jpg / -story / -square | B below | Day 2 |
| 3 | Pyranda spotlight | 06-pyranda-feed.jpg / -story / -square | C below | Day 3 |
| 4 | The Plaza | 12-plaza-feed.jpg / -story / -square | D below | Day 4 |
| 5 | Terradon spotlight | 14-terradon-feed.jpg / -story / -square | E below | Day 5 |
| 6 | Sunbara spotlight | 15-sunbara-feed.jpg / -story / -square | F below | Day 6 |

Waiting for account 1's second word, not in this set: skins (TikTok cover 3), whole screens (results, Lobby, Shop, fights), Reel A and Reel B.

---

### A. Roster
```
Same squad. New glow-up. ✨

All 18 champions just got a new look: Fire, Water, Electric, Nature, Earth, Light, Shadow, Psychic and Aura, two each, every one with its own kit.

Who are you picking first? 👇

Free on the App Store and in your browser, link in bio.

#TussleTails #indiegame #mobilegame #characterdesign #pvp
```

### B. Raid bosses
(captions-2-0.md, "31 Raid bosses")

### C. Pyranda
(captions-2-0.md, "06 Pyranda spotlight")

### D. The Plaza
```
Hang out between fights. 🌳

The Plaza holds up to 50 players: bounce pads, a ball pitch, a dash track, a photo spot, and an Orb Shower every 15 minutes. Bring your pet, flex your title, catch some orbs.

Free on the App Store and in your browser, link in bio.

#TussleTails #indiegame #mobilegame #cozygames #multiplayer
```

### E. Terradon
(captions-2-0.md, "14 Terradon spotlight")

### F. Sunbara
(captions-2-0.md, "15 Sunbara spotlight")

Facts in the captions:
- 18 champions, 9 elements, two each: CHARACTERS.
- Up to 50 players and an Orb Shower every 15 minutes: PLAZA.capacity, ORB_SHOWER.
- Plaza features: plaza.ts.
- Boss names and lines: raid-roster.ts.
- Skill names and lines: the skills texts.
- Up to 3 friends: MODE_SIZE.raid.

All checked on `0aaad77ed`, and checked again against main on the day each goes out.
