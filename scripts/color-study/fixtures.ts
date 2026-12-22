/** What the study's screens show: a day half played, friends about. */
const today = new Date().toISOString().slice(0, 10);

/** Today's six missions, some done (the shape /api/economy sends). */
export const MISSIONS = [
  ["play-2", "easy", "Play 2 matches", 2, 2, 40, true],
  ["skills-30", "easy", "Use 30 skills", 18, 30, 40, false],
  ["win-1", "medium", "Win a match", 1, 1, 70, true],
  ["pvp-wins-2", "medium", "Win 2 matches against players", 1, 2, 70, false],
  ["hard-bots-3", "hard", "Beat 3 Hard bots", 1, 3, 120, false],
  ["raid-flawless", "hard", "Clear a raid with no downs", 0, 1, 120, false],
].map(([id, tier, text, progress, target, coins, done], slot) => ({
  day: today,
  slot,
  id,
  tier,
  text,
  progress,
  target,
  coins,
  done,
}));

export const FRIENDS = {
  code: "A1B2C3D4",
  incoming: [{ id: "33333333-3333-4333-8333-333333333333", name: "Mina" }],
  outgoing: [],
  friends: [
    {
      id: "55555555-5555-4555-8555-555555555555",
      name: "Bo",
      online: true,
      activity: "lobby",
      room: "ROOM12",
      joinable: true,
    },
    {
      id: "22222222-2222-4222-8222-222222222222",
      name: "Kai",
      online: true,
      activity: "town",
    },
    {
      id: "66666666-6666-4666-8666-666666666666",
      name: "Juno",
      online: false,
    },
  ],
};

/** The journey once `ref` was paid: 250 XP, a level up, a season tier. */
export const journeyAfter = (ref: string) => {
  const at = new Date().toISOString();
  return {
    xp: 260,
    recent: [
      { ref, amount: 175, source: "match", at },
      { ref: `match:${ref}`, amount: 75, source: "spark", at },
    ],
    season: {
      id: "2026-11",
      xp: 900,
      week: "2026-W48",
      goals: {},
      completed: [],
      tiers: 30,
      tierXp: 800,
      itemTiers: [5, 12, 20, 30],
    },
    spark: { day: today, used: 125, limit: 500 },
    unlocked: [],
  };
};

/** The winner's and the loser's numbers in the recap. */
export const STATS = [
  { dealt: 1842, received: 1203, kos: 3, combos: 5 },
  { dealt: 1203, received: 1842, kos: 1, combos: 2 },
];

/** The System tab's mail: a gift to claim, a notice, a gift claimed. */
export const MAIL = () => {
  const at = (hours: number) =>
    new Date(Date.now() + hours * 3_600_000).toISOString();
  const mail = (id: number, title: string, body: string, rest: object) => ({
    id,
    title,
    body,
    gift: null,
    createdAt: at(-id * 20),
    expiresAt: at(200),
    ended: false,
    read: false,
    claimedAt: null,
    given: null,
    ...rest,
  });
  return {
    now: at(0),
    mail: [
      mail(1, "A little thank-you", "Thanks for playing!", {
        gift: { coins: 500 },
      }),
      mail(2, "Season 3 starts Friday", "New courts, new titles.", {}),
      mail(3, "Welcome gift", "Thanks for playing!", {
        gift: { coins: 200 },
        read: true,
        claimedAt: at(-40),
      }),
    ],
  };
};
