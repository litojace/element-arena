/**
 * Progress: missions, the journey, pets and the shop's small pieces
 * (screens/missions-view.ts, missions.ts, journey-view.ts, journey.ts,
 * pets-view.ts, shop-ui.ts).
 * Keys start with "progress.". docs/localization.md: the voice of each language.
 *
 * Data from packages/shared is translated here by id, and shown through
 * `translated()` (its English stays the data's own):
 * - `progress.mission.<id>`: each daily mission's title (shop.ts MISSIONS);
 * - `progress.missionHelp.<metric>`: how to complete it (mission-help.ts);
 * - `progress.journey.goal.<id>`: the weekly goals (journey.ts);
 * - `progress.journey.arcade.<id>.*`: the weekly arcade's lines (arcade.ts);
 * - `progress.pets.power.<id>`: the pets' powers (pets.ts).
 * tests/unit/progress-i18n.test.ts holds each English line to its data.
 */
export const progress = {
  // Countdowns ("7 h 24 min", "28 d 6 h") and a pet's time ("6d 23h").
  "progress.time.dh": "{d} d {h} h",
  "progress.time.hm": "{h} h {m} min",
  "progress.time.m": "{m} min",
  "progress.pets.time.dh": "{d}d {h}h",
  "progress.pets.time.hm": "{h}h {m}m",
  "progress.pets.time.m": "{m}m",

  // The coin chip (top bar and Shop).
  "progress.coinChip.unlimited": "Unlimited",
  "progress.coinChip.coins": "coins",
  "progress.coinChip.title": "Unlimited coins · Purchases don’t spend coins",

  // Missions.
  "progress.missions.title": "Missions",
  "progress.missions.kicker": "Daily · new in {time}",
  "progress.missions.tier.easy": "Easy",
  "progress.missions.tier.medium": "Medium",
  "progress.missions.tier.hard": "Hard",
  "progress.missions.paid": "Paid",
  "progress.missions.swap": "Swap for a solo mission: {mission}",
  "progress.missions.change": "Change this mission: {mission}",
  "progress.missions.howTo": "How to complete: {mission}",
  "progress.missions.saveNote":
    "Finish the match or raid to save your progress. Solo test mode doesn't count.",
  "progress.missions.rowLabel":
    "{mission}: {n} of {target}. How to complete it",
  "progress.missions.progress": "{mission} progress",
  "progress.missions.withOthers": "With others",
  "progress.missions.streak": "Streak",
  "progress.missions.streakDays.one": "{n} day",
  "progress.missions.streakDays.other": "{n} days",
  "progress.missions.streakLabel":
    "{lit} of {days} days toward the +{bonus} streak bonus",
  "progress.missions.sum": "{count} done · all {total}: {price}",
  "progress.missions.sumAll": "{count} done · all {total} paid {price}",
  "progress.missions.changesLeft.one": "{n} change left",
  "progress.missions.changesLeft.other": "{n} changes left",
  "progress.missions.caps":
    "Coins today: raid clears {raids}/{raidCap} paid, matches against players {pvp}/{pvpCap} paid. Matches against bots count for missions; they pay coins only as Quick Match's stand-in (+{win} a win, up to {cap} wins a day).",
  "progress.missions.pay":
    "Coins and XP land the moment a mission's done. Finish all {total} every day and the {days}th day pays +{bonus}.",
  "progress.missions.payAllDone":
    "All done for today, nice work! Coins and XP land the moment a mission's done. Finish all {total} every day and the {days}th day pays +{bonus}.",
  "progress.missions.changes.one":
    "{n} free mission change per day; changing a mission resets its progress.",
  "progress.missions.changes.other":
    "{n} free mission changes per day; changing a mission resets its progress.",
  "progress.missions.together":
    "A mission marked With others needs friends. Solo? Swap it for one you can do alone.",
  "progress.missions.tapHint": "Tap a mission to see how to complete it.",
  "progress.missions.empty.title": "No missions yet",
  "progress.missions.empty.text":
    "Today's missions land as soon as the server answers.",
  "progress.missions.loading.title": "Loading missions",
  "progress.missions.loading.text": "Hang tight…",
  "progress.missions.problem.title": "Missions aren't available",
  "progress.missions.guest.title": "Log in for missions",
  "progress.missions.guest.text":
    "Log in to get {n} daily missions that pay coins.",
  "progress.missions.ready": "Fresh mission ready!",
  "progress.missions.failed": "That didn't go through. Try again?",

  // The daily gift, on top of Missions.
  "progress.gift.label": "Daily gift",
  "progress.gift.kicker": "Daily gift · Day {day} of {days}",
  "progress.gift.taken": "Taken: {gift}",
  "progress.gift.tomorrow": "Tomorrow: {gift}",
  "progress.gift.today": "Today: {gift}",
  "progress.gift.comeBack": "See you tomorrow for a bigger one!",
  "progress.gift.calendar": "Calendar",
  "progress.gift.claim": "Claim",

  // Each daily mission, by id (packages/shared/src/shop.ts).
  "progress.mission.play-2": "Play 2 matches",
  "progress.mission.raid-1": "Clear any raid",
  "progress.mission.skills-30": "Use 30 skills",
  "progress.mission.ults-3": "Use your ultimate 3 times",
  "progress.mission.win-1": "Win a match",
  "progress.mission.raid-play-1": "Finish a raid, win or lose",
  "progress.mission.minutes-10": "Play for 10 minutes",
  "progress.mission.pvp-wins-2": "Win 2 matches against players",
  "progress.mission.daily-1": "Clear a raid as Voltkit or Auralynx",
  "progress.mission.revives-3": "Help revive 3 allies in raids",
  "progress.mission.earth-water": "Win a match as Terradon or Tidefin",
  "progress.mission.fire-light": "Win a match as Cindrake or Lumoth",
  "progress.mission.electric-aura": "Win a match as Voltkit or Auralynx",
  "progress.mission.psychic-shadow": "Win a match as Mystowl or Duskveil",
  "progress.mission.hard-bot": "Beat a Hard bot",
  "progress.mission.bot-wins-3": "Win 3 matches against bots",
  "progress.mission.raids-2": "Clear 2 raids",
  "progress.mission.raid-solo-1": "Clear a raid on your own",
  "progress.mission.ults-8": "Use your ultimate 8 times",
  "progress.mission.raid-party": "Clear a raid with a friend",
  "progress.mission.raid-p3": "Clear 2 raids on your own",
  "progress.mission.raid-flawless": "Clear a raid with no downs",
  "progress.mission.teams-unharmed": "Win a 2v2 without being knocked out",
  "progress.mission.feat-1": "Complete a boss feat",
  "progress.mission.pvp-wins-5": "Win 5 matches against players",
  "progress.mission.hard-bots-3": "Beat 3 Hard bots",
  "progress.mission.raids-3": "Clear 3 raids",
  "progress.mission.raid-solo-p2": "Clear 2 raids with no downs",
  "progress.mission.minutes-30": "Play for 30 minutes",
  "progress.mission.ffa-win": "Win a free-for-all",

  // How to complete each kind of mission (apps/client/src/mission-help.ts).
  "progress.missionHelp.or": "{a} or {b}",
  "progress.missionHelp.unknown":
    "Complete the objective shown on this card in a finished match or raid.",
  "progress.missionHelp.play":
    "Finish matches against bots or other players. Wins and losses count. Completed bot matches have no minimum duration; matches against players must last at least 20 seconds. Raids don't count for this mission.",
  "progress.missionHelp.wins":
    "Win a full match against a bot or other players. Completed bot matches have no minimum duration; matches against players must last at least 20 seconds. Raid clears don't count as match wins.",
  "progress.missionHelp.pvp-wins":
    "Win full matches against other players in a room with no bots. Matches must last at least 20 seconds; bot wins and raid clears don't count.",
  "progress.missionHelp.skill-uses":
    "Use skills 1–4 in matches or raids. Every successful cast counts, ultimates included, and it adds up across games. Basic attacks don't count.",
  "progress.missionHelp.ults":
    "Fill your ultimate meter, then fire skill 4 in a match or raid. Keep going across matches or raids until you hit the target. EX skills don't count as ultimates.",
  "progress.missionHelp.raid-clear":
    "Choose Boss Raid and defeat a boss. Solo and party clears count. Defeats don't count.",
  "progress.missionHelp.raid-clear.as":
    "Choose Boss Raid as {champions} and defeat a boss. Solo and party clears count. Defeats don't count.",
  "progress.missionHelp.revives":
    "Play a raid with allies. Stand close to a downed ally to fill their revive bar. Every completed revive you helped with counts, even if another ally helped too. Solo self-revives don't count.",
  "progress.missionHelp.raid-peril3":
    "Choose Boss Raid and defeat the boss. Solo or party clears count.",
  "progress.missionHelp.raid-flawless":
    "Defeat a raid boss without anyone in the party being downed during the entire run. You can do this solo. Taking damage is fine; being revived doesn't restore a flawless run.",
  "progress.missionHelp.feat":
    "Win a raid while pulling off that boss's special feat. The challenges below must be done within one run.",
  "progress.missionHelp.hard-bot-win":
    "Tap PLAY, then on the Solo tab pick Hard on the Vs AI tile and win the full match. Completed matches count at any duration. Easy and Normal bots don't count.",
  "progress.missionHelp.wins-with":
    "Choose {champions}, then win a match against a bot or other players. Completed bot matches have no minimum duration; matches against players must last at least 20 seconds. Raid clears don't count.",
  "progress.missionHelp.teams-unharmed":
    "Win a full 2v2 Teams match without your fighter being knocked out in any round. Your teammate may be knocked out. Completed bot matches have no minimum duration; matches against players must last at least 20 seconds.",
  "progress.missionHelp.bot-wins":
    "Tap PLAY, then on the Solo tab pick Easy, Normal or Hard on the Vs AI tile and win full matches. Completed matches count at any duration. Wins against players don't count for this mission.",
  "progress.missionHelp.minutes":
    "Finish matches or raids. Combat time adds up across finished games, including leftover seconds from short games; progress shows whole minutes. Time in menus doesn't count. You don't need to hit the target in one game.",
  "progress.missionHelp.raid-play":
    "Finish a raid by defeating the boss or reaching a defeat result. A defeat must last at least 20 seconds to count. Leaving early doesn't count.",
  "progress.missionHelp.raid-solo":
    "Start a Boss Raid with only yourself in the party and defeat the boss. Clearing a raid with another player doesn't count as solo.",
  "progress.missionHelp.raid-solo-p2":
    "Start a Boss Raid with only yourself in the party and defeat the boss.",
  "progress.missionHelp.raid-party":
    "Create a Boss Raid room, invite someone from your Friends list, and take the boss down together.",
  "progress.missionHelp.ffa-wins":
    "Choose Free-for-all, play against other players with no bots, and win the full match. The match must last at least 20 seconds. Duel and 2v2 wins don't count.",

  // The Journey.
  "progress.journey.title": "Journey",
  "progress.journey.kicker": "Season · {season}",
  "progress.journey.sections": "Journey sections",
  "progress.journey.tab.season": "Season",
  "progress.journey.tab.levels": "Levels",
  "progress.journey.tab.arcade": "Weekly arcade",
  "progress.journey.spark": "Daily Spark",
  "progress.journey.spark.usedUp": "Used up",
  "progress.journey.spark.left": "left today at ×2 · renews in {time}",
  "progress.journey.spark.spent": "for today · renews in {time}",
  "progress.journey.ring.level": "Level",
  "progress.journey.ring.label": "Level {level}, {percent}% to the next",
  "progress.journey.tierCount": "Tier {tier} / {tiers}",
  "progress.journey.tierProgress": "Season tier progress",
  "progress.journey.allTiers": "All {tiers} tiers earned",
  "progress.journey.toTier": "{into} / {need} XP to tier {next}",
  "progress.journey.endsIn": "Ends in {time}",
  "progress.journey.nextAdventure": "Your next adventure",
  "progress.journey.maxLevel": "Max level",
  "progress.journey.playerLevelProgress": "Player level {level} progress",
  "progress.journey.nextMilestone": "Next milestone · Level {level} · {names}",
  "progress.journey.allMilestones":
    "Every milestone earned, legend. Seasons keep bringing new rewards.",
  "progress.journey.tier.earned": "earned",
  "progress.journey.tier.next": "next",
  "progress.journey.tier.coinsLabel": "Tier {tier}: {coins} coins, {state}",
  "progress.journey.tier.coins": "{coins} coins",
  "progress.journey.tier.itemLabel": "Tier {tier}: {name}, {state}",
  "progress.journey.slot.frame": "Season frame",
  "progress.journey.slot.aura": "Season aura",
  "progress.journey.slot.skin": "Season colors",
  "progress.journey.slot.victory": "Season finale",
  "progress.journey.slot.entrance": "Season entrance",
  "progress.journey.goal.paid": "Paid · +{xp} season XP",
  "progress.journey.goal.xp": "+{xp} season XP",
  "progress.journey.goal.play": "Finish 5 matches or raid attempts",
  "progress.journey.goal.skills": "Use 50 skills",
  "progress.journey.goal.raids": "Clear 2 raids",
  "progress.journey.goal.arcade": "Finish 3 weekly arcade matches",
  "progress.journey.titleName": "Title: {title}",
  "progress.journey.level": "Level {level}",
  "progress.journey.levelRoad": "Level road",
  "progress.journey.coinsEveryLevel": "+{coins} coins every level",
  "progress.journey.levelStep": "Level {level} → {next}",
  "progress.journey.max": "Max",
  "progress.journey.levelProgress": "Level {level} progress",
  "progress.journey.allLevelRewards": "Every level reward is yours!",
  "progress.journey.seasonRoad": "Season road",
  "progress.journey.seasonRoadNote":
    "{tiers} tiers · {cosmetics} cosmetics · every tier pays {coins} coins",
  "progress.journey.seasonRoadLabel": "Season road, tier {tier} of {tiers}",
  "progress.journey.weeklyGoals": "Weekly goals",
  "progress.journey.goalXpEach": "+{xp} XP each",
  "progress.journey.resetsIn": "Resets in {time}",
  "progress.journey.seasonNote":
    "All the account XP you earn also moves this season along. Rewards land on their own; earned cosmetics stay yours. Repeated cosmetics from a returning theme pay 100 extra coins.",
  "progress.journey.prize.earned": "✓ Earned",
  "progress.journey.prize.title": "Title",
  "progress.journey.prize.reward": "Reward",
  "progress.journey.milestonesTo": "{n} milestones to level {max}",
  "progress.journey.levelRewards": "Level rewards",
  "progress.journey.howToEarn": "How to earn XP",
  "progress.journey.earn.xp":
    "Match against players: {win} XP for a win, {loss} for a loss ({ffa} for a free-for-all loss that took a round). AI matches: {bot} XP. Raid clears: {one} / {two} / {three} XP by the boss's stars, half after your first {full} clears each day. Raid attempts earn {phase} XP per phase reached. Daily missions add 50 XP. Daily Spark: the first {spark} XP you earn each day count double.",
  "progress.journey.earn.rules":
    "Results need at least 20 seconds of play and participation. Practice and abandoned matches don't award XP. Rewards land on their own.",
  "progress.journey.levelsNote":
    "Every level earns 30 coins, and 100 coins from level 50 to {max}. Milestones bring cosmetics and titles. Your level never changes combat stats.",
  "progress.journey.arcade.kicker": "This week's arcade",
  "progress.journey.arcade.motto.crown-chase": "Chase the crown",
  "progress.journey.arcade.motto.meteor-mayhem": "Watch the sky",
  "progress.journey.arcade.motto.ultimate-overload": "Unleash your ultimate",
  "progress.journey.arcade.crown-chase.text":
    "Chase the moving hill. Hold it uncontested for 18 seconds, or knock out the other side.",
  "progress.journey.arcade.crown-chase.tip":
    "The gold circle moves every 15 seconds. Get there first and protect your space.",
  "progress.journey.arcade.meteor-mayhem.text":
    "Fight beneath falling stars. Marked circles warn you before every impact.",
  "progress.journey.arcade.meteor-mayhem.tip":
    "Move out of the red circles. Meteors hit everyone, so use them to pressure your rival.",
  "progress.journey.arcade.ultimate-overload.text":
    "Ultimates charge four times faster. Energy orbs and quick rounds keep the pressure on.",
  "progress.journey.arcade.ultimate-overload.tip":
    "Expect more ultimates from both sides. Save your dash for the big attacks.",
  "progress.journey.arcade.move": "Make your move",
  "progress.journey.arcade.way": "Play your way",
  "progress.journey.arcade.wayText":
    "Challenge an AI opponent, share a private 1v1 code, or bring three friends for 2v2. Arcade earns XP and weekly-goal progress. PvP rating stays separate.",
  "progress.journey.arcade.footNote": "Earns XP and weekly-goal progress",
  "progress.journey.arcade.duel": "Private 1v1",
  "progress.journey.arcade.teams": "Private 2v2",
  "progress.journey.arcade.bot": "Play vs AI",
  "progress.journey.source.season": "Season tier {tier}",
  "progress.journey.source.earlier": "An earlier season",
  "progress.journey.preview.yourLevel": "Your level",
  "progress.journey.preview.seasonXp": "Season XP",
  "progress.journey.preview.howLevel":
    "Reach level {level}. Every match, raid and daily mission earns XP.",
  "progress.journey.preview.howSeason":
    "Reach tier {tier} of the {season} season ({xp} season XP).",
  "progress.journey.preview.howEarlier": "A reward from an earlier season.",
  "progress.journey.preview.levelKicker": "Level reward · {source}",
  "progress.journey.preview.seasonKicker": "Season reward · Tier {tier}",
  "progress.journey.preview.seasonKickerOld": "Season reward · {source}",
  "progress.journey.preview.whatItIs": "What it is",
  "progress.journey.preview.howToEarn": "How to earn",
  "progress.journey.preview.titleWhat": "A title to wear under your name",
  "progress.journey.preview.titleWhere": "Where to wear it",
  "progress.journey.preview.titleWhereText": "Your Profile, once earned",
  "progress.journey.state.wearing": "Wearing it",
  "progress.journey.state.owned": "In your collection",
  "progress.journey.state.claimable": "Earned · arriving soon",
  "progress.journey.state.earned": "Earned",
  "progress.journey.state.locked": "Locked",
  "progress.journey.foot.pick": "Pick a reward to see it.",
  "progress.journey.foot.line": "{source} · {state}",
  "progress.journey.foot.arriving": "Arriving soon",
  "progress.journey.foot.keepLevelling": "Keep leveling up",
  "progress.journey.foot.seasonXp": "{source} · {xp} season XP",
  "progress.journey.wardrobe": "Wardrobe",
  "progress.journey.equip": "Equip",
  "progress.journey.equipped": "Equipped",
  "progress.journey.equipping": "Equipping…",
  "progress.journey.problem": "Problem",
  "progress.journey.equipFailed": "Couldn't equip it. Try again?",

  // Pets (the Shop's Pets tab).
  "progress.pets.stageLabel": "Pet stage",
  "progress.pets.inSkin": "{pet} in {skin}",
  "progress.pets.state.following": "Following you",
  "progress.pets.state.itsLook": "Its look",
  "progress.pets.state.owned": "Owned",
  "progress.pets.state.preview": "Preview",
  "progress.pets.awake": "Awake · {time}",
  "progress.pets.asleep": "Asleep",
  "progress.pets.notAdoptedYet": "Not adopted yet",
  "progress.pets.powerAsleep": "Power asleep",
  "progress.pets.freeDay": "Free day",
  "progress.pets.notAdopted": "Not adopted",
  "progress.pets.out": "Out",
  "progress.pets.card.label": "{pet}: {power}. {status}",
  "progress.pets.card.labelOut": "{pet}: {power}. {status}. Following you",
  "progress.pets.card.awake": "Power awake, {time} left",
  "progress.pets.free": "Free",
  "progress.pets.trialHours": "{hours} hours",
  "progress.pets.trialLabel": "Wake {pet}'s power free for {hours} hours",
  "progress.pets.plan.one": "{n} day",
  "progress.pets.plan.other": "{n} days",
  "progress.pets.planLabel": "{plan} of {power} for {price} coins",
  "progress.pets.planTooLong": "Up to {days} days of power ahead",
  "progress.pets.awakeLeft": "Awake · {time} left",
  "progress.pets.asleepPlan": "Asleep: wake it with a plan",
  "progress.pets.adoptAny": "Adopt {pet}: any plan",
  "progress.pets.adoptFree": "Adopt {pet}: its free day or a plan",
  "progress.pets.powerLabel": "{pet}'s power",
  "progress.pets.wakeGroup": "Wake its power",
  "progress.pets.fair":
    "Powers work against bots, bosses and the Spire, and bots bring a pet of the same kind. Against people your pet is company only. Your pet stays yours even when its power naps; skins are yours for good.",
  "progress.pets.power.mend": "Mend",
  "progress.pets.power.mend.text":
    "When you're hit: 10% chance to heal 5% of your health.",
  "progress.pets.power.thorns": "Thorns",
  "progress.pets.power.thorns.text":
    "When you're hit: 6% chance to block the hit and send 30% of it back.",
  "progress.pets.power.guard": "Guard",
  "progress.pets.power.guard.text":
    "A heavy blow (10%+ of your health): 30% chance to halve it.",
  "progress.pets.loading": "Rounding up your pets…",
  "progress.pets.unavailable.title": "Pets aren't available",
  "progress.pets.unavailable.text":
    "Pets need the latest database update. Try again soon.",
  "progress.pets.retry": "Try again",
  "progress.pets.group": "Pets",
  "progress.pets.skins": "{pet} skins",
  "progress.pets.ownedCount": "{have}/{total} owned",
  "progress.pets.foot.title": "Pets",
  "progress.pets.foot.note": "Your cozy sidekick in battle.",
  "progress.pets.buy": "Buy",
  "progress.pets.needMore": "You need {n} more coins",
  "progress.pets.testing": "Testing: purchases don't spend coins",
  "progress.pets.skinForGood": "{pet} skin · yours for good",
  "progress.pets.earnCoins": "Earn coins",
  "progress.pets.wakePlan": "Wake {pet} with a plan above to take it along",
  "progress.pets.wakeFree": "Wake {pet} free above to take it along",
  "progress.pets.following": "{pet} is tagging along",
  "progress.pets.takeInto": "Take {pet} into battle in it",
  "progress.pets.putAway": "Put away",
  "progress.pets.takeAlong": "Take along",
  "progress.pets.mine": "Your pets",
  "progress.pets.yoursAlready": "{pet} is yours! Renew it in My Pets.",
  "progress.pets.renewGroup": "Renew its power",
  "progress.pets.none.title": "No pets yet",
  "progress.pets.none.text":
    "Adopt one in the Shop. Every pet's first day is on the house.",
  "progress.pets.findOne": "Find a pet",
  "progress.pets.morePets": "Adopt more",
  "progress.pets.morePetsSub": "{n} more in the Shop",
  "progress.pets.moreSkins": "{n} more to collect",
  "progress.pets.wear": "Wear",
  "progress.pets.wearNote": "{pet} switches into it right away",
  "progress.pets.dressIn": "Yours! Dress {pet} up in it in My Pets",
};
