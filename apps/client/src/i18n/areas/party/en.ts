/**
 * Winning with friends (docs/party-wins.md): the results' line and the
 * Missions card. Keys start with "party.". docs/localization.md: the voice
 * of each language.
 */
export const party = {
  // The results of a raid or a climb with friends (results/end/party-win.ts).
  "party.note.paid": "Your first win with a friend today!",
  "party.note.already":
    "Another win with a friend! Today's {n} coins are already yours, and more wait tomorrow.",
  "party.note.guest":
    "You're playing as a guest. Save your account, and your first win with a friend each day pays {n} coins.",
  "party.note.no-friend":
    "Add each other as friends to earn {n} coins next time.",
  "party.note.sat-out":
    "You didn't get much of a turn this time. Hit the boss or revive teammates next time to earn {n} coins.",
  "party.note.friend-guest":
    "Your friend is playing as a guest. Once they save their account, winning together pays {n} coins.",
  "party.note.friend-sat-out":
    "Your friend didn't get much of a turn. Fight side by side next time to earn {n} coins.",
  // The card on Missions (party/party-card.ts).
  "party.card.label": "Winning with friends",
  "party.card.kicker": "With friends",
  "party.card.today": "First win with a friend today",
  "party.card.how": "Clear a raid or a Spire floor together.",
  "party.card.done": "Won with a friend today!",
  "party.card.tomorrow": "{n} more coins tomorrow.",
  "party.card.play": "Raids",
  "party.card.rewards": "See everything you can win with friends",
  "party.card.next": "Next: {reward}",
  "party.card.all": "You've earned every reward!",
  "party.card.earned": "Earned",
  "party.card.rule":
    "It counts when you're on each other's friends list and you both take part.",
  // What earns each reward (PARTY_WIN_REWARDS).
  "party.goal.days.one": "Win with a friend",
  "party.goal.days.other": "Win with a friend on {n} different days",
  "party.goal.friends": "Win with {n} friends at once",
  "party.goal.floor": "Clear Spire floor {n} with a friend",
  "party.goal.bosses": "Beat all {n} raid bosses with a friend",
} as const;
