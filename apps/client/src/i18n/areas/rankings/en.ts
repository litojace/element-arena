/**
 * Ranks: the kinds of ranking, their ranks and the Friends boards
 * (docs/rankings-2-0.md). PvP's own words are in players.ranks. Keys start
 * with "rankings.". docs/localization.md: the voice of each language.
 */
export const rankings = {
  // The kinds of ranking, in the list on the left.
  "rankings.pages": "Kinds of ranking",
  "rankings.page.mine": "My ranks",
  "rankings.page.pvp": "PvP",
  "rankings.page.spire": "The Spire",
  "rankings.page.fishing": "Fishing",
  "rankings.page.together": "Together",
  "rankings.page.kindness": "Kindness",
  // A ranking's two views.
  "rankings.views": "What to show",
  "rankings.view.ladder": "Ranks",
  "rankings.view.friends": "Friends",
  // What a count is.
  "rankings.unit.spire": "Floor {n}",
  "rankings.unit.fishing.one": "{n} kind",
  "rankings.unit.fishing.other": "{n} kinds",
  "rankings.unit.together.one": "{n} day",
  "rankings.unit.together.other": "{n} days",
  "rankings.unit.kindness.one": "{n} person",
  "rankings.unit.kindness.other": "{n} people",
  "rankings.unit.matches.one": "{n} match",
  "rankings.unit.matches.other": "{n} matches",
  "rankings.unit.wins.one": "{n} win",
  "rankings.unit.wins.other": "{n} wins",
  // Where you stand, and the way up.
  "rankings.none": "Not yet",
  "rankings.next": "{n} more for {rank}",
  "rankings.top": "Top rank. Nowhere left to climb!",
  "rankings.progress": "Progress to the next rank",
  "rankings.gives.title": "Badge + title",
  // Ranks that are no title: the game has these two already, as a frame and a victory.
  "rankings.rank.good-egg": "Good Egg",
  "rankings.rank.besties-frame": "Besties",
  "rankings.rank.high-five-finale": "High Five",
  // Together: days won with a friend, and the people who honored you.
  "rankings.together.days": "Wins with friends",
  "rankings.kindness.note":
    "Different people who honored you. Nobody is ranked against anybody here.",
  // A board of friends.
  "rankings.board": "You and your friends",
  "rankings.catch": "{n} more to catch {name}",
  "rankings.board.empty": "No friends on this board yet",
  "rankings.board.empty.note": "Bring one along and race them up it.",
  // Loading.
  "rankings.loading": "Counting your ranks",
  "rankings.problem": "Your ranks are out of reach",
  "rankings.failed": "Couldn't count your ranks. Try again in a moment.",
} as const;
