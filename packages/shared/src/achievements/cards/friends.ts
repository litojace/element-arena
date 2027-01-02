import { small, step, title } from "../steps.js";
import type { AchievementCard } from "../types.js";

export const FRIENDS_CARDS: readonly AchievementCard[] = [
  {
    id: "party-days",
    section: "friends",
    metric: "partyDays",
    steps: [
      step(1, "rare", title("party", "Better Together")),
      step(7, "epic", { by: "party", items: ["besties-frame"] }),
      step(15, "epic", { by: "party", items: ["high-five-finale"] }),
      step(30, "legendary", title("party", "Inseparable")),
    ],
  },
  {
    id: "honors",
    section: "friends",
    metric: "honors",
    // Honors pay their own coins today: 50 at 10, 100 at 25, 150 at 50.
    steps: [
      step(10, "common", { by: "honor", coins: 50 }),
      step(50, "rare", title("honor", "Good Sport", 150)),
    ],
  },
  {
    id: "duo-wins",
    section: "friends",
    metric: "teamWins",
    steps: [
      step(10, "rare", title("achievement", "Dynamic Duo")),
      step(50, "epic"),
    ],
  },
  {
    id: "squad",
    section: "friends",
    metric: "mostFriendsInWin",
    steps: [step(2, "epic", title("party", "Squad Goals"))],
  },
  {
    id: "climb-together",
    section: "friends",
    metric: "partyFloor",
    steps: [step(10, "epic", title("party", "Partners in Climb"))],
  },
  {
    id: "bosses-together",
    section: "friends",
    metric: "partyBosses",
    steps: [
      step(3, "rare"),
      step(7, "legendary", title("party", "Dream Team")),
    ],
  },
  {
    id: "thank-yous",
    section: "friends",
    metric: "honors-given",
    steps: [small(5, "common", "Thank-You Machine"), small(50, "rare")],
  },
  {
    id: "more-friends",
    section: "friends",
    metric: "friends-most",
    steps: [small(5, "rare")],
  },
  {
    id: "fountain-together",
    section: "friends",
    metric: "fountain-scales-together",
    steps: [small(1, "rare", "Duet Partner")],
  },
  {
    id: "same-friend",
    section: "friends",
    metric: "wins-with-one-friend",
    steps: [small(5, "common"), small(25, "epic", "Salt", "Pepper")],
  },
  {
    id: "tour-guide",
    section: "friends",
    metric: "newcomers-helped",
    steps: [small(1, "common"), small(5, "rare", "Tour Guide")],
  },
];
