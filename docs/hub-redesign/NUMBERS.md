# Hub redesign: tuning numbers

_Written by the prototype's `numbers.js` from its source. The Farm's numbers, and the script that read the Farm's code, were removed with the Farm (Nov 2026; git history has them): what is left is kept by hand._

## Player account level (Lobby · Journey)

Lv 1→50 is exactly the live game today (`packages/shared/src/journey.ts`: step = 100 + 25·(L−1)). Lv 50→100 is new. From Lv 60 on, each step is the prototype's times 1.25, rounded to 50 (2.0, owner, 1 Jan 2027: "Tăng 25% từ cấp 60"; migration `20270101090000_levels_60_to_100.sql`). The steps before Lv 60 and what each level pays are unchanged.

| Level | XP to next level | Total XP to reach | Coins on reaching |
| ----- | ---------------- | ----------------- | ----------------- |
| 1     | 100              | 0                 | -                 |
| 10    | 325              | 1,800             | 30                |
| 20    | 575              | 6,175             | 30                |
| 30    | 825              | 13,050            | 30                |
| 40    | 1,075            | 22,425            | 30                |
| 49    | 1,300            | 33,000            | 30                |
| 50    | 1,450            | 34,300            | 100               |
| 55    | 2,800            | 44,000            | 100               |
| 60    | 5,750            | 61,550            | 100               |
| 65    | 8,400            | 95,450            | 100               |
| 69    | 10,700           | 132,350           | 100               |
| 70    | 11,350           | 143,050           | 100               |
| 80    | 12,300           | 260,750           | 100               |
| 90    | 13,200           | 387,850           | 100               |
| 99    | 14,050           | 510,200           | 100               |

Total XP to Lv 100: **524,250** (431,625 before 2.0). Level rewards (cosmetics/titles): Lv 15 Comet arrival · Lv 20 Trailblazer aura · Lv 25 500 coins · Lv 30 Title: Arena Vanguard · Lv 35 Meteor finale · Lv 40 Champion laurel · Lv 45 Astral aura · Lv 50 Title: Elemental Legend · Lv 55 Prism frame · Lv 60 Title: Arena Veteran · Lv 65 Nova entrance · Lv 70 1,500 coins · Lv 75 Title: Mythic Champion · Lv 80 Solar aura · Lv 85 Eclipse finale · Lv 90 Title: Ascendant · Lv 95 Prismatic laurel · Lv 100 Title: Element Master + prismatic frame.

## Missions, Daily Spark, season

| Mission | Coins | XP  |
| ------- | ----- | --- |
| easy    | 40    | 50  |
| med     | 70    | 50  |
| hard    | 120   | 50  |

- 6 missions a day (2 easy, 2 medium, 2 hard), 5 free changes a day, all six done: +50 coins; 7-day streak: +300 coins. Renew at local midnight (server midnight in the real game).
- Daily Spark: the first 500 XP each day count double.
- Season: 30 tiers × 1,200 season XP (one calendar month), 50 coins per tier, cosmetics at tiers 5, 12, 20, 30; 4 weekly goals × 250 season XP, renew Monday 00:00.

## Real-time schedule

- Plaza Orb Shower: first minute of every :00 :15 :30 :45; day/night follows the local clock.
