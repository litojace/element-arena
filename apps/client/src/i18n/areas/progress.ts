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
import { strings } from "../define";

export const progress = strings(
  {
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
      "Finish the match or raid to save progress. Solo test mode does not count.",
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
      "Coins today: raid clears {raids}/{raidCap} paid, matches against players {pvp}/{pvpCap} paid. Matches against bots count for missions; they pay coins only as Quick Match's stand-in (+{win} a win).",
    "progress.missions.pay":
      "Coins and XP are added the moment a mission is done. Finish all {total} every day: the {days}th day pays +{bonus}.",
    "progress.missions.payAllDone":
      "All done for today. Coins and XP are added the moment a mission is done. Finish all {total} every day: the {days}th day pays +{bonus}.",
    "progress.missions.changes.one":
      "{n} free mission change per day; changing a mission resets its progress.",
    "progress.missions.changes.other":
      "{n} free mission changes per day; changing a mission resets its progress.",
    "progress.missions.together":
      "A mission marked With others needs friends: swap it for one you can do alone.",
    "progress.missions.tapHint": "Tap a mission to see how to complete it.",
    "progress.missions.empty.title": "No missions yet",
    "progress.missions.empty.text":
      "Today's missions arrive with your first answer from the server.",
    "progress.missions.loading.title": "Loading missions",
    "progress.missions.loading.text": "One moment…",
    "progress.missions.problem.title": "Missions aren't available",
    "progress.missions.guest.title": "Log in for missions",
    "progress.missions.guest.text":
      "Log in to get {n} daily missions that pay coins.",
    "progress.missions.ready": "New mission ready.",
    "progress.missions.failed": "That didn't work. Try again.",

    // The daily gift, on top of Missions.
    "progress.gift.label": "Daily gift",
    "progress.gift.kicker": "Daily gift · Day {day} of {days}",
    "progress.gift.taken": "Taken: {gift}",
    "progress.gift.tomorrow": "Tomorrow: {gift}",
    "progress.gift.today": "Today: {gift}",
    "progress.gift.comeBack": "Come back every day for a bigger one.",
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
      "Finish matches against bots or other players. Wins and losses count. Completed bot matches have no minimum duration; matches against players must last at least 20 seconds. Raids do not count for this mission.",
    "progress.missionHelp.wins":
      "Win a full match against a bot or other players. Completed bot matches have no minimum duration; matches against players must last at least 20 seconds. Raid clears do not count as match wins.",
    "progress.missionHelp.pvp-wins":
      "Win full matches against other players in a room with no bots. Matches must last at least 20 seconds; bot wins and raid clears do not count.",
    "progress.missionHelp.skill-uses":
      "Activate skills 1–4 in matches or raids. Successful casts, including ultimates, count across multiple games. Basic attacks do not count.",
    "progress.missionHelp.ults":
      "Fill your ultimate meter, then activate skill 4 in a match or raid. Repeat across matches or raids until you reach the target. EX skills do not count as ultimates.",
    "progress.missionHelp.raid-clear":
      "Choose Boss Raid and defeat a boss. Solo and party clears count. Defeats do not count.",
    "progress.missionHelp.raid-clear.as":
      "Choose Boss Raid as {champions} and defeat a boss. Solo and party clears count. Defeats do not count.",
    "progress.missionHelp.revives":
      "Play a raid with allies. Stand close to a downed ally to fill their revive bar. Each completed revive you helped with counts, even if another ally also helped. Solo self-revives do not count.",
    "progress.missionHelp.raid-peril3":
      "Choose Boss Raid and defeat the boss. Solo or party clears count.",
    "progress.missionHelp.raid-flawless":
      "Defeat a raid boss without anyone in the party being downed during the entire run. You can do this solo. Taking damage is allowed; being revived does not restore a flawless run.",
    "progress.missionHelp.feat":
      "Win a raid while completing that boss's special feat. The challenges below must be completed within one run.",
    "progress.missionHelp.hard-bot-win":
      "Choose Hard under bot difficulty on the home screen, then select Battle an AI bot and win the full match. Completed matches count at any duration. Easy and Normal bots do not count.",
    "progress.missionHelp.wins-with":
      "Choose {champions}, then win a match against a bot or other players. Completed bot matches have no minimum duration; matches against players must last at least 20 seconds. Raid clears do not count.",
    "progress.missionHelp.teams-unharmed":
      "Win a full 2v2 Teams match without your fighter being knocked out in any round. Your teammate may be knocked out. Completed bot matches have no minimum duration; matches against players must last at least 20 seconds.",
    "progress.missionHelp.bot-wins":
      "Select Battle an AI bot and win full matches on any difficulty. Completed matches count at any duration. Wins against players do not count for this mission.",
    "progress.missionHelp.minutes":
      "Finish matches or raids. Combat time adds together across finished games, including leftover seconds from short games; progress shows whole minutes. Time in menus does not count. You do not need to reach the target in one game.",
    "progress.missionHelp.raid-play":
      "Finish a raid by defeating the boss or reaching a defeat result. A defeat must last at least 20 seconds to count. Leaving early does not count.",
    "progress.missionHelp.raid-solo":
      "Start a Boss Raid with only yourself in the party and defeat the boss. Clearing a raid with another player does not count as solo.",
    "progress.missionHelp.raid-solo-p2":
      "Start a Boss Raid with only yourself in the party and defeat the boss.",
    "progress.missionHelp.raid-party":
      "Create a Boss Raid room, invite someone from your Friends list, and defeat the boss together.",
    "progress.missionHelp.ffa-wins":
      "Choose Free-for-all, play against other players with no bots, and win the full match. The match must last at least 20 seconds. Duel and 2v2 wins do not count.",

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
    "progress.journey.nextMilestone":
      "Next milestone · Level {level} · {names}",
    "progress.journey.allMilestones":
      "Every milestone earned. Seasons keep bringing new rewards.",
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
    "progress.journey.allLevelRewards": "Every level reward is yours.",
    "progress.journey.seasonRoad": "Season road",
    "progress.journey.seasonRoadNote":
      "{tiers} tiers · {cosmetics} cosmetics · every tier pays {coins} coins",
    "progress.journey.seasonRoadLabel": "Season road, tier {tier} of {tiers}",
    "progress.journey.weeklyGoals": "Weekly goals",
    "progress.journey.goalXpEach": "+{xp} XP each",
    "progress.journey.resetsIn": "Resets in {time}",
    "progress.journey.seasonNote":
      "All earned account XP also advances this season. Rewards are added automatically; earned cosmetics stay yours. Repeated cosmetics from a returning theme pay 100 extra coins.",
    "progress.journey.prize.earned": "✓ Earned",
    "progress.journey.prize.title": "Title",
    "progress.journey.prize.reward": "Reward",
    "progress.journey.milestonesTo": "{n} milestones to level {max}",
    "progress.journey.levelRewards": "Level rewards",
    "progress.journey.howToEarn": "How to earn XP",
    "progress.journey.earn.xp":
      "Finish a PvP match: 50 XP, plus 25 for a win. AI matches: 25 XP. Raid clears: 100 / 150 / 200 XP by Peril. Raid attempts earn 20 XP per phase reached. Daily missions add 50 XP. Daily Spark: the first {spark} XP you earn each day count double.",
    "progress.journey.earn.rules":
      "Results need at least 20 seconds of play and participation. Practice and abandoned matches do not award XP. Rewards are added automatically.",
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
    "progress.journey.foot.keepLevelling": "Keep levelling up",
    "progress.journey.foot.seasonXp": "{source} · {xp} season XP",
    "progress.journey.wardrobe": "Wardrobe",
    "progress.journey.equip": "Equip",
    "progress.journey.equipped": "Equipped",
    "progress.journey.equipping": "Equipping…",
    "progress.journey.problem": "Problem",
    "progress.journey.equipFailed": "Could not equip that reward.",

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
      "Powers work against bots, bosses and the Spire. Against people your pet is company only. Your pet stays yours after its power sleeps; skins are yours for good.",
    "progress.pets.power.mend": "Mend",
    "progress.pets.power.mend.text":
      "When you're hit: 10% chance to heal 5% of your health.",
    "progress.pets.power.thorns": "Thorns",
    "progress.pets.power.thorns.text":
      "When you're hit: 6% chance to block the hit and send 30% of it back.",
    "progress.pets.power.guard": "Guard",
    "progress.pets.power.guard.text":
      "A heavy blow (10%+ of your health): 30% chance to halve it.",
    "progress.pets.loading": "Loading your pets…",
    "progress.pets.unavailable.title": "Pets aren't available",
    "progress.pets.unavailable.text":
      "Pets need the latest database update. Try again soon.",
    "progress.pets.retry": "Try again",
    "progress.pets.group": "Pets",
    "progress.pets.skins": "{pet} skins",
    "progress.pets.ownedCount": "{have}/{total} owned",
    "progress.pets.foot.title": "Pets",
    "progress.pets.foot.note": "A companion at your side in battle.",
    "progress.pets.buy": "Buy",
    "progress.pets.needMore": "You need {n} more coins",
    "progress.pets.testing": "Testing: purchases don't spend coins",
    "progress.pets.skinForGood": "{pet} skin · yours for good",
    "progress.pets.earnCoins": "Earn coins",
    "progress.pets.wakePlan": "Wake {pet} with a plan above to take it along",
    "progress.pets.wakeFree": "Wake {pet} free above to take it along",
    "progress.pets.following": "{pet} is following you",
    "progress.pets.takeInto": "Take {pet} into battle in it",
    "progress.pets.putAway": "Put away",
    "progress.pets.takeAlong": "Take along",
  },
  {
    vi: {
      "progress.time.dh": "{d} ngày {h}h",
      "progress.time.hm": "{h}h {m}p",
      "progress.time.m": "{m} phút",
      "progress.pets.time.dh": "{d} ngày {h}h",
      "progress.pets.time.hm": "{h}h {m}p",
      "progress.pets.time.m": "{m}p",

      "progress.coinChip.unlimited": "Không giới hạn",
      "progress.coinChip.coins": "xu",
      "progress.coinChip.title": "Xu không giới hạn · Mua đồ không tốn xu",

      "progress.missions.title": "Nhiệm vụ",
      "progress.missions.kicker": "Mỗi ngày · làm mới sau {time}",
      "progress.missions.tier.easy": "Dễ",
      "progress.missions.tier.medium": "Vừa",
      "progress.missions.tier.hard": "Khó",
      "progress.missions.paid": "Đã nhận",
      "progress.missions.swap": "Đổi sang nhiệm vụ solo: {mission}",
      "progress.missions.change": "Đổi nhiệm vụ này: {mission}",
      "progress.missions.howTo": "Cách hoàn thành: {mission}",
      "progress.missions.saveNote":
        "Đánh xong trận hoặc raid thì tiến độ mới được lưu nha. Chế độ thử solo không tính.",
      "progress.missions.rowLabel":
        "{mission}: {n} trên {target}. Xem cách hoàn thành",
      "progress.missions.progress": "Tiến độ: {mission}",
      "progress.missions.withOthers": "Cần bạn bè",
      "progress.missions.streak": "Chuỗi",
      "progress.missions.streakDays.one": "{n} ngày",
      "progress.missions.streakDays.other": "{n} ngày",
      "progress.missions.streakLabel":
        "{lit} trên {days} ngày để nhận thưởng chuỗi +{bonus}",
      "progress.missions.sum": "Xong {count} · đủ {total}: {price}",
      "progress.missions.sumAll": "Xong {count} · đã nhận đủ {total} {price}",
      "progress.missions.changesLeft.one": "Còn {n} lượt đổi",
      "progress.missions.changesLeft.other": "Còn {n} lượt đổi",
      "progress.missions.caps":
        "Xu hôm nay: phá đảo raid {raids}/{raidCap} lượt có xu, trận với người chơi {pvp}/{pvpCap} lượt có xu. Trận với bot vẫn tính nhiệm vụ; chỉ có xu khi bot vào thay trong Ghép trận nhanh (+{win} mỗi trận thắng).",
      "progress.missions.pay":
        "Xu và XP về túi ngay khi xong nhiệm vụ. Làm đủ {total} nhiệm vụ mỗi ngày: ngày thứ {days} được thêm +{bonus}.",
      "progress.missions.payAllDone":
        "Hôm nay xong hết rồi, đỉnh nha! Xu và XP về túi ngay khi xong nhiệm vụ. Làm đủ {total} nhiệm vụ mỗi ngày: ngày thứ {days} được thêm +{bonus}.",
      "progress.missions.changes.one":
        "Mỗi ngày được đổi miễn phí {n} nhiệm vụ; đổi rồi thì tiến độ về 0.",
      "progress.missions.changes.other":
        "Mỗi ngày được đổi miễn phí {n} nhiệm vụ; đổi rồi thì tiến độ về 0.",
      "progress.missions.together":
        "Nhiệm vụ có nhãn Cần bạn bè thì phải rủ thêm người: đổi sang nhiệm vụ làm một mình được nha.",
      "progress.missions.tapHint": "Chạm vào nhiệm vụ để xem cách làm nè.",
      "progress.missions.empty.title": "Chưa có nhiệm vụ",
      "progress.missions.empty.text":
        "Nhiệm vụ hôm nay sẽ tới ngay khi máy chủ trả lời lần đầu.",
      "progress.missions.loading.title": "Đang tải nhiệm vụ",
      "progress.missions.loading.text": "Chờ xíu nha…",
      "progress.missions.problem.title": "Chưa mở được nhiệm vụ",
      "progress.missions.guest.title": "Đăng nhập để nhận nhiệm vụ",
      "progress.missions.guest.text":
        "Đăng nhập để nhận {n} nhiệm vụ mỗi ngày, có xu thưởng luôn.",
      "progress.missions.ready": "Có nhiệm vụ mới rồi nè!",
      "progress.missions.failed": "Hổng được rồi. Thử lại nha.",

      "progress.gift.label": "Quà mỗi ngày",
      "progress.gift.kicker": "Quà mỗi ngày · Ngày {day}/{days}",
      "progress.gift.taken": "Đã nhận: {gift}",
      "progress.gift.tomorrow": "Mai: {gift}",
      "progress.gift.today": "Hôm nay: {gift}",
      "progress.gift.comeBack": "Ghé mỗi ngày, quà càng lúc càng xịn.",
      "progress.gift.calendar": "Lịch quà",
      "progress.gift.claim": "Nhận",

      "progress.mission.play-2": "Chơi 2 trận",
      "progress.mission.raid-1": "Phá đảo 1 raid bất kỳ",
      "progress.mission.skills-30": "Dùng 30 chiêu",
      "progress.mission.ults-3": "Tung tuyệt chiêu 3 lần",
      "progress.mission.win-1": "Thắng 1 trận",
      "progress.mission.raid-play-1": "Đánh xong 1 raid, thắng thua đều được",
      "progress.mission.minutes-10": "Chơi 10 phút",
      "progress.mission.pvp-wins-2": "Thắng 2 trận với người chơi",
      "progress.mission.daily-1": "Phá đảo 1 raid với Voltkit hoặc Auralynx",
      "progress.mission.revives-3": "Hồi sinh giúp 3 đồng đội trong raid",
      "progress.mission.earth-water": "Thắng 1 trận với Terradon hoặc Tidefin",
      "progress.mission.fire-light": "Thắng 1 trận với Cindrake hoặc Lumoth",
      "progress.mission.electric-aura":
        "Thắng 1 trận với Voltkit hoặc Auralynx",
      "progress.mission.psychic-shadow":
        "Thắng 1 trận với Mystowl hoặc Duskveil",
      "progress.mission.hard-bot": "Hạ 1 bot Khó",
      "progress.mission.bot-wins-3": "Thắng 3 trận với bot",
      "progress.mission.raids-2": "Phá đảo 2 raid",
      "progress.mission.raid-solo-1": "Solo phá đảo 1 raid",
      "progress.mission.ults-8": "Tung tuyệt chiêu 8 lần",
      "progress.mission.raid-party": "Phá đảo 1 raid cùng bạn bè",
      "progress.mission.raid-p3": "Solo phá đảo 2 raid",
      "progress.mission.raid-flawless": "Phá đảo 1 raid không ai bị hạ",
      "progress.mission.teams-unharmed": "Thắng 1 trận 2v2 mà không bị hạ gục",
      "progress.mission.feat-1": "Hoàn thành 1 thử thách boss",
      "progress.mission.pvp-wins-5": "Thắng 5 trận với người chơi",
      "progress.mission.hard-bots-3": "Hạ 3 bot Khó",
      "progress.mission.raids-3": "Phá đảo 3 raid",
      "progress.mission.raid-solo-p2": "Phá đảo 2 raid không ai bị hạ",
      "progress.mission.minutes-30": "Chơi 30 phút",
      "progress.mission.ffa-win": "Thắng 1 trận Hỗn chiến",

      "progress.missionHelp.or": "{a} hoặc {b}",
      "progress.missionHelp.unknown":
        "Hoàn thành mục tiêu ghi trên thẻ này trong một trận hoặc raid đánh xong.",
      "progress.missionHelp.play":
        "Đánh xong các trận với bot hoặc người chơi khác. Thắng hay thua đều tính. Trận với bot không cần thời lượng tối thiểu; trận với người chơi phải kéo dài ít nhất 20 giây. Raid không tính cho nhiệm vụ này.",
      "progress.missionHelp.wins":
        "Thắng trọn 1 trận với bot hoặc người chơi khác. Trận với bot không cần thời lượng tối thiểu; trận với người chơi phải kéo dài ít nhất 20 giây. Phá đảo raid không tính là thắng trận.",
      "progress.missionHelp.pvp-wins":
        "Thắng trọn các trận với người chơi khác trong phòng không có bot. Trận phải kéo dài ít nhất 20 giây; thắng bot hay phá đảo raid đều không tính.",
      "progress.missionHelp.skill-uses":
        "Dùng chiêu 1–4 trong trận hoặc raid. Mỗi lần tung chiêu thành công, kể cả tuyệt chiêu, đều được cộng dồn qua nhiều trận. Đánh thường không tính.",
      "progress.missionHelp.ults":
        "Nạp đầy thanh tuyệt chiêu, rồi dùng chiêu 4 trong trận hoặc raid. Cứ lặp lại qua nhiều trận hoặc raid tới khi đủ mục tiêu. Chiêu EX không tính là tuyệt chiêu.",
      "progress.missionHelp.raid-clear":
        "Chọn Raid Boss và hạ một boss. Solo hay đi nhóm đều tính. Thua thì không tính.",
      "progress.missionHelp.raid-clear.as":
        "Chọn Raid Boss, dùng {champions} và hạ một boss. Solo hay đi nhóm đều tính. Thua thì không tính.",
      "progress.missionHelp.revives":
        "Chơi raid cùng đồng đội. Đứng sát đồng đội bị hạ để nạp đầy thanh hồi sinh. Mỗi lần hồi sinh xong mà bạn có góp sức đều tính, kể cả khi có người khác phụ. Tự hồi sinh khi solo không tính.",
      "progress.missionHelp.raid-peril3":
        "Chọn Raid Boss và hạ boss. Solo hay đi nhóm đều tính.",
      "progress.missionHelp.raid-flawless":
        "Hạ boss raid mà không ai trong nhóm bị hạ suốt cả lượt. Solo cũng được. Mất máu thì không sao; nhưng đã bị hạ thì hồi sinh lại cũng không tính là hoàn hảo.",
      "progress.missionHelp.feat":
        "Thắng raid và hoàn thành luôn thử thách đặc biệt của boss đó. Các thử thách bên dưới phải xong trong cùng một lượt.",
      "progress.missionHelp.hard-bot-win":
        "Ở màn hình chính, chọn độ khó bot là Khó, rồi chọn đấu với bot AI và thắng trọn trận. Trận đánh xong thì dài bao lâu cũng tính. Bot Dễ và Thường không tính.",
      "progress.missionHelp.wins-with":
        "Chọn {champions}, rồi thắng 1 trận với bot hoặc người chơi khác. Trận với bot không cần thời lượng tối thiểu; trận với người chơi phải kéo dài ít nhất 20 giây. Phá đảo raid không tính.",
      "progress.missionHelp.teams-unharmed":
        "Thắng trọn 1 trận 2v2 Đồng đội mà tướng của bạn không bị hạ gục ở hiệp nào. Đồng đội bị hạ thì không sao. Trận với bot không cần thời lượng tối thiểu; trận với người chơi phải kéo dài ít nhất 20 giây.",
      "progress.missionHelp.bot-wins":
        "Chọn đấu với bot AI và thắng trọn trận ở độ khó bất kỳ. Trận đánh xong thì dài bao lâu cũng tính. Thắng người chơi không tính cho nhiệm vụ này.",
      "progress.missionHelp.minutes":
        "Đánh xong các trận hoặc raid. Thời gian chiến đấu được cộng dồn qua các trận đã xong, kể cả số giây lẻ của trận ngắn; tiến độ hiện theo phút tròn. Thời gian ở menu không tính. Không cần đạt mục tiêu trong một trận.",
      "progress.missionHelp.raid-play":
        "Đánh xong 1 raid: hạ boss hoặc đánh tới khi có kết quả thua. Trận thua phải kéo dài ít nhất 20 giây mới tính. Rời sớm thì không tính.",
      "progress.missionHelp.raid-solo":
        "Vào Raid Boss khi nhóm chỉ có mình bạn và hạ boss. Phá đảo cùng người khác không tính là solo.",
      "progress.missionHelp.raid-solo-p2":
        "Vào Raid Boss khi nhóm chỉ có mình bạn và hạ boss.",
      "progress.missionHelp.raid-party":
        "Tạo phòng Raid Boss, mời một người trong danh sách Bạn bè, rồi cùng nhau hạ boss.",
      "progress.missionHelp.ffa-wins":
        "Chọn Hỗn chiến, đấu với người chơi khác không có bot, và thắng trọn trận. Trận phải kéo dài ít nhất 20 giây. Thắng 1v1 hay 2v2 không tính.",

      "progress.journey.title": "Hành trình",
      "progress.journey.kicker": "Mùa · {season}",
      "progress.journey.sections": "Các mục Hành trình",
      "progress.journey.tab.season": "Mùa",
      "progress.journey.tab.levels": "Cấp độ",
      "progress.journey.tab.arcade": "Arcade tuần",
      "progress.journey.spark": "Tia lửa mỗi ngày",
      "progress.journey.spark.usedUp": "Hết rồi",
      "progress.journey.spark.left": "còn hôm nay, ×2 · làm mới sau {time}",
      "progress.journey.spark.spent": "hôm nay · làm mới sau {time}",
      "progress.journey.ring.level": "Cấp",
      "progress.journey.ring.label": "Cấp {level}, {percent}% tới cấp sau",
      "progress.journey.tierCount": "Bậc {tier} / {tiers}",
      "progress.journey.tierProgress": "Tiến độ bậc mùa",
      "progress.journey.allTiers": "Đã đạt đủ {tiers} bậc",
      "progress.journey.toTier": "{into} / {need} XP tới bậc {next}",
      "progress.journey.endsIn": "Còn {time}",
      "progress.journey.nextAdventure": "Chặng kế tiếp",
      "progress.journey.maxLevel": "Cấp tối đa",
      "progress.journey.playerLevelProgress": "Tiến độ cấp {level}",
      "progress.journey.nextMilestone": "Mốc kế · Cấp {level} · {names}",
      "progress.journey.allMilestones":
        "Đã đạt mọi mốc rồi. Mùa mới vẫn còn quà mới nha.",
      "progress.journey.tier.earned": "đã đạt",
      "progress.journey.tier.next": "kế tiếp",
      "progress.journey.tier.coinsLabel": "Bậc {tier}: {coins} xu, {state}",
      "progress.journey.tier.coins": "{coins} xu",
      "progress.journey.tier.itemLabel": "Bậc {tier}: {name}, {state}",
      "progress.journey.slot.frame": "Khung",
      "progress.journey.slot.aura": "Hào quang",
      "progress.journey.slot.skin": "Bộ màu",
      "progress.journey.slot.victory": "Kết màn",
      "progress.journey.slot.entrance": "Ra sân",
      "progress.journey.goal.paid": "Đã nhận · +{xp} XP mùa",
      "progress.journey.goal.xp": "+{xp} XP mùa",
      "progress.journey.goal.play": "Đánh xong 5 trận hoặc lượt raid",
      "progress.journey.goal.skills": "Dùng 50 chiêu",
      "progress.journey.goal.raids": "Phá đảo 2 raid",
      "progress.journey.goal.arcade": "Đánh xong 3 trận arcade tuần",
      "progress.journey.titleName": "Danh hiệu: {title}",
      "progress.journey.level": "Cấp {level}",
      "progress.journey.levelRoad": "Đường cấp độ",
      "progress.journey.coinsEveryLevel": "+{coins} xu mỗi cấp",
      "progress.journey.levelStep": "Cấp {level} → {next}",
      "progress.journey.max": "Tối đa",
      "progress.journey.levelProgress": "Tiến độ cấp {level}",
      "progress.journey.allLevelRewards": "Quà mọi cấp đều là của bạn rồi.",
      "progress.journey.seasonRoad": "Đường mùa",
      "progress.journey.seasonRoadNote":
        "{tiers} bậc · {cosmetics} món trang trí · bậc nào cũng có {coins} xu",
      "progress.journey.seasonRoadLabel": "Đường mùa, bậc {tier} trên {tiers}",
      "progress.journey.weeklyGoals": "Mục tiêu tuần",
      "progress.journey.goalXpEach": "+{xp} XP mỗi cái",
      "progress.journey.resetsIn": "Làm mới sau {time}",
      "progress.journey.seasonNote":
        "Mọi XP tài khoản bạn kiếm được cũng đẩy mùa này lên. Quà tự vào túi; đồ trang trí đã nhận là của bạn luôn. Đồ trùng từ chủ đề quay lại sẽ đổi thành 100 xu.",
      "progress.journey.prize.earned": "✓ Đã đạt",
      "progress.journey.prize.title": "Danh hiệu",
      "progress.journey.prize.reward": "Phần quà",
      "progress.journey.milestonesTo": "{n} mốc tới cấp {max}",
      "progress.journey.levelRewards": "Quà theo cấp",
      "progress.journey.howToEarn": "Cách kiếm XP",
      "progress.journey.earn.xp":
        "Đánh xong 1 trận PvP: 50 XP, thắng thêm 25. Trận với AI: 25 XP. Phá đảo raid: 100 / 150 / 200 XP tùy độ Hiểm. Mỗi lượt raid được 20 XP cho mỗi giai đoạn tới được. Nhiệm vụ mỗi ngày thêm 50 XP. Tia lửa mỗi ngày: {spark} XP đầu tiên mỗi ngày được nhân đôi.",
      "progress.journey.earn.rules":
        "Kết quả cần ít nhất 20 giây chơi và có tham gia thật. Trận luyện tập hay bỏ giữa chừng không có XP. Quà tự vào túi.",
      "progress.journey.levelsNote":
        "Mỗi cấp được 30 xu, và 100 xu từ cấp 50 tới {max}. Các mốc tặng đồ trang trí và danh hiệu. Cấp độ không bao giờ đổi chỉ số chiến đấu.",
      "progress.journey.arcade.kicker": "Arcade tuần này",
      "progress.journey.arcade.motto.crown-chase": "Săn vương miện",
      "progress.journey.arcade.motto.meteor-mayhem": "Ngó lên trời nha",
      "progress.journey.arcade.motto.ultimate-overload": "Xả tuyệt chiêu",
      "progress.journey.arcade.crown-chase.text":
        "Đuổi theo vùng đồi di chuyển. Giữ nó 18 giây không ai tranh, hoặc hạ gục phe bên kia.",
      "progress.journey.arcade.crown-chase.tip":
        "Vòng vàng đổi chỗ mỗi 15 giây. Tới trước rồi giữ chặt chỗ của mình.",
      "progress.journey.arcade.meteor-mayhem.text":
        "Đánh nhau dưới mưa sao băng. Vòng đánh dấu báo trước mỗi cú rơi.",
      "progress.journey.arcade.meteor-mayhem.tip":
        "Né khỏi vòng đỏ. Thiên thạch trúng ai cũng đau, nên tận dụng để ép đối thủ.",
      "progress.journey.arcade.ultimate-overload.text":
        "Tuyệt chiêu nạp nhanh gấp bốn. Quả cầu năng lượng và hiệp ngắn giữ nhịp luôn căng.",
      "progress.journey.arcade.ultimate-overload.tip":
        "Hai bên đều xả tuyệt chiêu liên tục. Giữ lướt để né mấy đòn lớn.",
      "progress.journey.arcade.move": "Tới lượt bạn",
      "progress.journey.arcade.way": "Chơi kiểu của bạn",
      "progress.journey.arcade.wayText":
        "Đấu với AI, chia sẻ mã 1v1 riêng, hoặc rủ ba người bạn đánh 2v2. Arcade cho XP và tiến độ mục tiêu tuần. Điểm xếp hạng PvP tính riêng.",
      "progress.journey.arcade.footNote": "Có XP và tiến độ mục tiêu tuần",
      "progress.journey.arcade.duel": "1v1 riêng",
      "progress.journey.arcade.teams": "2v2 riêng",
      "progress.journey.arcade.bot": "Đấu với AI",
      "progress.journey.source.season": "Bậc mùa {tier}",
      "progress.journey.source.earlier": "Một mùa trước",
      "progress.journey.preview.yourLevel": "Cấp của bạn",
      "progress.journey.preview.seasonXp": "XP mùa",
      "progress.journey.preview.howLevel":
        "Lên cấp {level}. Trận, raid hay nhiệm vụ mỗi ngày đều cho XP.",
      "progress.journey.preview.howSeason":
        "Đạt bậc {tier} của mùa {season} ({xp} XP mùa).",
      "progress.journey.preview.howEarlier": "Quà từ một mùa trước.",
      "progress.journey.preview.levelKicker": "Quà cấp độ · {source}",
      "progress.journey.preview.seasonKicker": "Quà mùa · Bậc {tier}",
      "progress.journey.preview.seasonKickerOld": "Quà mùa · {source}",
      "progress.journey.preview.whatItIs": "Là gì",
      "progress.journey.preview.howToEarn": "Cách nhận",
      "progress.journey.preview.titleWhat": "Danh hiệu hiện dưới tên bạn",
      "progress.journey.preview.titleWhere": "Đeo ở đâu",
      "progress.journey.preview.titleWhereText": "Trong Hồ sơ, khi đã đạt",
      "progress.journey.state.wearing": "Đang dùng",
      "progress.journey.state.owned": "Trong bộ sưu tập",
      "progress.journey.state.claimable": "Đã đạt · sắp về",
      "progress.journey.state.earned": "Đã đạt",
      "progress.journey.state.locked": "Chưa mở",
      "progress.journey.foot.pick": "Chọn một phần quà để xem nè.",
      "progress.journey.foot.line": "{source} · {state}",
      "progress.journey.foot.arriving": "Sắp về",
      "progress.journey.foot.keepLevelling": "Lên cấp tiếp nha",
      "progress.journey.foot.seasonXp": "{source} · {xp} XP mùa",
      "progress.journey.wardrobe": "Tủ đồ",
      "progress.journey.equip": "Trang bị",
      "progress.journey.equipped": "Đã trang bị",
      "progress.journey.equipping": "Đang trang bị…",
      "progress.journey.problem": "Trục trặc",
      "progress.journey.equipFailed": "Chưa trang bị được món này.",

      "progress.pets.stageLabel": "Sân khấu thú cưng",
      "progress.pets.inSkin": "{pet} mặc {skin}",
      "progress.pets.state.following": "Đang theo bạn",
      "progress.pets.state.itsLook": "Đang mặc",
      "progress.pets.state.owned": "Đã có",
      "progress.pets.state.preview": "Xem thử",
      "progress.pets.awake": "Đang thức · {time}",
      "progress.pets.asleep": "Đang ngủ",
      "progress.pets.notAdoptedYet": "Chưa nhận nuôi",
      "progress.pets.powerAsleep": "Năng lực đang ngủ",
      "progress.pets.freeDay": "1 ngày free",
      "progress.pets.notAdopted": "Chưa nhận nuôi",
      "progress.pets.out": "Đang theo",
      "progress.pets.card.label": "{pet}: {power}. {status}",
      "progress.pets.card.labelOut": "{pet}: {power}. {status}. Đang theo bạn",
      "progress.pets.card.awake": "Năng lực đang thức, còn {time}",
      "progress.pets.free": "Free",
      "progress.pets.trialHours": "{hours} giờ",
      "progress.pets.trialLabel":
        "Đánh thức năng lực của {pet} miễn phí {hours} giờ",
      "progress.pets.plan.one": "{n} ngày",
      "progress.pets.plan.other": "{n} ngày",
      "progress.pets.planLabel": "{plan} {power} giá {price} xu",
      "progress.pets.planTooLong": "Tối đa {days} ngày năng lực trả trước",
      "progress.pets.awakeLeft": "Đang thức · còn {time}",
      "progress.pets.asleepPlan": "Đang ngủ: chọn gói để đánh thức",
      "progress.pets.adoptAny": "Nhận nuôi {pet}: gói nào cũng được",
      "progress.pets.adoptFree": "Nhận nuôi {pet}: ngày free hoặc một gói",
      "progress.pets.powerLabel": "Năng lực của {pet}",
      "progress.pets.wakeGroup": "Đánh thức năng lực",
      "progress.pets.fair":
        "Năng lực có tác dụng khi đánh bot, boss và Tháp. Đấu với người thì bé chỉ đi chơi cùng thôi. Năng lực ngủ thì bé vẫn là của bạn; skin là của bạn mãi mãi.",
      "progress.pets.power.mend": "Hồi phục",
      "progress.pets.power.mend.text":
        "Khi bạn trúng đòn: 10% cơ hội hồi 5% máu.",
      "progress.pets.power.thorns": "Gai nhọn",
      "progress.pets.power.thorns.text":
        "Khi bạn trúng đòn: 6% cơ hội chặn đòn và dội lại 30%.",
      "progress.pets.power.guard": "Hộ thân",
      "progress.pets.power.guard.text":
        "Đòn nặng (từ 10% máu trở lên): 30% cơ hội giảm một nửa.",
      "progress.pets.loading": "Đang gọi thú cưng của bạn…",
      "progress.pets.unavailable.title": "Chưa mở được Thú cưng",
      "progress.pets.unavailable.text":
        "Thú cưng cần bản cập nhật dữ liệu mới nhất. Lát nữa thử lại nha.",
      "progress.pets.retry": "Thử lại",
      "progress.pets.group": "Thú cưng",
      "progress.pets.skins": "Skin {pet}",
      "progress.pets.ownedCount": "Có {have}/{total}",
      "progress.pets.foot.title": "Thú cưng",
      "progress.pets.foot.note": "Bạn đồng hành kề vai trong mọi trận.",
      "progress.pets.buy": "Mua",
      "progress.pets.needMore": "Bạn cần thêm {n} xu",
      "progress.pets.testing": "Thử nghiệm: mua không tốn xu",
      "progress.pets.skinForGood": "Skin {pet} · của bạn mãi mãi",
      "progress.pets.earnCoins": "Kiếm xu",
      "progress.pets.wakePlan":
        "Chọn gói ở trên để đánh thức {pet} và dẫn theo",
      "progress.pets.wakeFree": "Đánh thức {pet} miễn phí ở trên để dẫn theo",
      "progress.pets.following": "{pet} đang theo bạn",
      "progress.pets.takeInto": "Dẫn {pet} vào trận với skin này",
      "progress.pets.putAway": "Cất đi",
      "progress.pets.takeAlong": "Dẫn theo",
    },
    es: {
      "progress.time.dh": "{d} d {h} h",
      "progress.time.hm": "{h} h {m} min",
      "progress.time.m": "{m} min",
      "progress.pets.time.dh": "{d}d {h}h",
      "progress.pets.time.hm": "{h}h {m}m",
      "progress.pets.time.m": "{m}m",

      "progress.coinChip.unlimited": "Ilimitadas",
      "progress.coinChip.coins": "monedas",
      "progress.coinChip.title":
        "Monedas ilimitadas · Las compras no gastan monedas",

      "progress.missions.title": "Misiones",
      "progress.missions.kicker": "Diarias · nuevas en {time}",
      "progress.missions.tier.easy": "Fácil",
      "progress.missions.tier.medium": "Media",
      "progress.missions.tier.hard": "Difícil",
      "progress.missions.paid": "Pagada",
      "progress.missions.swap":
        "Cambiar por una misión en solitario: {mission}",
      "progress.missions.change": "Cambiar esta misión: {mission}",
      "progress.missions.howTo": "Cómo completarla: {mission}",
      "progress.missions.saveNote":
        "Termina la partida o el raid para guardar tu progreso. El modo de prueba en solitario no cuenta.",
      "progress.missions.rowLabel":
        "{mission}: {n} de {target}. Cómo completarla",
      "progress.missions.progress": "Progreso: {mission}",
      "progress.missions.withOthers": "En equipo",
      "progress.missions.streak": "Racha",
      "progress.missions.streakDays.one": "{n} día",
      "progress.missions.streakDays.other": "{n} días",
      "progress.missions.streakLabel":
        "{lit} de {days} días para el bono de racha de +{bonus}",
      "progress.missions.sum": "{count} hechas · las {total}: {price}",
      "progress.missions.sumAll":
        "{count} hechas · las {total} pagadas {price}",
      "progress.missions.changesLeft.one": "Te queda {n} cambio",
      "progress.missions.changesLeft.other": "Te quedan {n} cambios",
      "progress.missions.caps":
        "Monedas de hoy: raids superados {raids}/{raidCap} pagados, partidas contra jugadores {pvp}/{pvpCap} pagadas. Las partidas contra bots cuentan para misiones; solo pagan monedas cuando el bot sustituye a un rival en Partida rápida (+{win} por victoria).",
      "progress.missions.pay":
        "Las monedas y la XP llegan en cuanto completas una misión. Completa las {total} cada día: el día {days} paga +{bonus}.",
      "progress.missions.payAllDone":
        "¡Todo listo por hoy, qué crack! Las monedas y la XP llegan en cuanto completas una misión. Completa las {total} cada día: el día {days} paga +{bonus}.",
      "progress.missions.changes.one":
        "{n} cambio de misión gratis al día; cambiar una misión reinicia su progreso.",
      "progress.missions.changes.other":
        "{n} cambios de misión gratis al día; cambiar una misión reinicia su progreso.",
      "progress.missions.together":
        "Una misión marcada En equipo necesita amigos: cámbiala por una que puedas hacer solito.",
      "progress.missions.tapHint": "Toca una misión para ver cómo completarla.",
      "progress.missions.empty.title": "Aún no hay misiones",
      "progress.missions.empty.text":
        "Las misiones de hoy llegan con la primera respuesta del servidor.",
      "progress.missions.loading.title": "Cargando misiones",
      "progress.missions.loading.text": "Un momentito…",
      "progress.missions.problem.title": "Las misiones no están disponibles",
      "progress.missions.guest.title": "Inicia sesión para tener misiones",
      "progress.missions.guest.text":
        "Inicia sesión y recibe {n} misiones diarias que pagan monedas.",
      "progress.missions.ready": "¡Nueva misión lista!",
      "progress.missions.failed": "Ups, no funcionó. Inténtalo otra vez.",

      "progress.gift.label": "Regalo diario",
      "progress.gift.kicker": "Regalo diario · Día {day} de {days}",
      "progress.gift.taken": "Recibido: {gift}",
      "progress.gift.tomorrow": "Mañana: {gift}",
      "progress.gift.today": "Hoy: {gift}",
      "progress.gift.comeBack": "Vuelve cada día por uno más grande.",
      "progress.gift.calendar": "Calendario",
      "progress.gift.claim": "Reclamar",

      "progress.mission.play-2": "Juega 2 partidas",
      "progress.mission.raid-1": "Supera cualquier raid",
      "progress.mission.skills-30": "Usa 30 habilidades",
      "progress.mission.ults-3": "Usa tu definitiva 3 veces",
      "progress.mission.win-1": "Gana una partida",
      "progress.mission.raid-play-1": "Termina un raid, ganes o pierdas",
      "progress.mission.minutes-10": "Juega 10 minutos",
      "progress.mission.pvp-wins-2": "Gana 2 partidas contra jugadores",
      "progress.mission.daily-1": "Supera un raid con Voltkit o Auralynx",
      "progress.mission.revives-3": "Ayuda a revivir a 3 aliados en raids",
      "progress.mission.earth-water": "Gana una partida con Terradon o Tidefin",
      "progress.mission.fire-light": "Gana una partida con Cindrake o Lumoth",
      "progress.mission.electric-aura":
        "Gana una partida con Voltkit o Auralynx",
      "progress.mission.psychic-shadow":
        "Gana una partida con Mystowl o Duskveil",
      "progress.mission.hard-bot": "Vence a un bot en Difícil",
      "progress.mission.bot-wins-3": "Gana 3 partidas contra bots",
      "progress.mission.raids-2": "Supera 2 raids",
      "progress.mission.raid-solo-1": "Supera un raid tú solito",
      "progress.mission.ults-8": "Usa tu definitiva 8 veces",
      "progress.mission.raid-party": "Supera un raid con un amigo",
      "progress.mission.raid-p3": "Supera 2 raids tú solito",
      "progress.mission.raid-flawless": "Supera un raid sin que nadie caiga",
      "progress.mission.teams-unharmed": "Gana un 2v2 sin que te noqueen",
      "progress.mission.feat-1": "Completa una hazaña de jefe",
      "progress.mission.pvp-wins-5": "Gana 5 partidas contra jugadores",
      "progress.mission.hard-bots-3": "Vence a 3 bots en Difícil",
      "progress.mission.raids-3": "Supera 3 raids",
      "progress.mission.raid-solo-p2": "Supera 2 raids sin que nadie caiga",
      "progress.mission.minutes-30": "Juega 30 minutos",
      "progress.mission.ffa-win": "Gana un todos contra todos",

      "progress.missionHelp.or": "{a} o {b}",
      "progress.missionHelp.unknown":
        "Cumple el objetivo de esta tarjeta en una partida o un raid terminado.",
      "progress.missionHelp.play":
        "Termina partidas contra bots u otros jugadores. Cuentan victorias y derrotas. Las partidas contra bots no tienen duración mínima; las de jugadores deben durar al menos 20 segundos. Los raids no cuentan para esta misión.",
      "progress.missionHelp.wins":
        "Gana una partida completa contra un bot u otros jugadores. Las partidas contra bots no tienen duración mínima; las de jugadores deben durar al menos 20 segundos. Superar un raid no cuenta como victoria.",
      "progress.missionHelp.pvp-wins":
        "Gana partidas completas contra otros jugadores en una sala sin bots. Deben durar al menos 20 segundos; las victorias contra bots y los raids superados no cuentan.",
      "progress.missionHelp.skill-uses":
        "Activa las habilidades 1–4 en partidas o raids. Cada lanzamiento exitoso, definitivas incluidas, se suma entre varias partidas. Los ataques básicos no cuentan.",
      "progress.missionHelp.ults":
        "Llena tu medidor de definitiva y activa la habilidad 4 en una partida o raid. Repite en varias partidas o raids hasta llegar a la meta. Las habilidades EX no cuentan como definitivas.",
      "progress.missionHelp.raid-clear":
        "Elige Raid de jefe y derrota a un jefe. Cuentan los raids en solitario y en grupo. Las derrotas no cuentan.",
      "progress.missionHelp.raid-clear.as":
        "Elige Raid de jefe con {champions} y derrota a un jefe. Cuentan los raids en solitario y en grupo. Las derrotas no cuentan.",
      "progress.missionHelp.revives":
        "Juega un raid con aliados. Quédate cerca de un aliado caído para llenar su barra de reanimación. Cada reanimación completada en la que ayudaste cuenta, aunque otro aliado también ayude. Revivirte tú solo en solitario no cuenta.",
      "progress.missionHelp.raid-peril3":
        "Elige Raid de jefe y derrota al jefe. Cuentan los raids en solitario o en grupo.",
      "progress.missionHelp.raid-flawless":
        "Derrota a un jefe de raid sin que nadie del grupo caiga en toda la partida. Puedes hacerlo en solitario. Recibir daño está bien; que te revivan no recupera la partida perfecta.",
      "progress.missionHelp.feat":
        "Gana un raid cumpliendo la hazaña especial de ese jefe. Los retos de abajo se completan en una sola partida.",
      "progress.missionHelp.hard-bot-win":
        "En la pantalla principal elige Difícil como dificultad del bot, luego elige pelear contra un bot de IA y gana la partida completa. Las partidas terminadas cuentan sin importar su duración. Los bots en Fácil y Normal no cuentan.",
      "progress.missionHelp.wins-with":
        "Elige a {champions} y gana una partida contra un bot u otros jugadores. Las partidas contra bots no tienen duración mínima; las de jugadores deben durar al menos 20 segundos. Los raids superados no cuentan.",
      "progress.missionHelp.teams-unharmed":
        "Gana una partida completa de 2v2 por equipos sin que noqueen a tu luchador en ninguna ronda. Tu compañero sí puede caer. Las partidas contra bots no tienen duración mínima; las de jugadores deben durar al menos 20 segundos.",
      "progress.missionHelp.bot-wins":
        "Elige pelear contra un bot de IA y gana partidas completas en cualquier dificultad. Las partidas terminadas cuentan sin importar su duración. Las victorias contra jugadores no cuentan para esta misión.",
      "progress.missionHelp.minutes":
        "Termina partidas o raids. El tiempo de combate se suma entre partidas terminadas, incluidos los segundos sueltos de partidas cortas; el progreso muestra minutos completos. El tiempo en menús no cuenta. No necesitas llegar a la meta en una sola partida.",
      "progress.missionHelp.raid-play":
        "Termina un raid derrotando al jefe o llegando a una derrota. Una derrota debe durar al menos 20 segundos para contar. Salirte antes no cuenta.",
      "progress.missionHelp.raid-solo":
        "Empieza un Raid de jefe con solo tú en el grupo y derrota al jefe. Superar un raid con otro jugador no cuenta como en solitario.",
      "progress.missionHelp.raid-solo-p2":
        "Empieza un Raid de jefe con solo tú en el grupo y derrota al jefe.",
      "progress.missionHelp.raid-party":
        "Crea una sala de Raid de jefe, invita a alguien de tu lista de Amigos y derroten juntos al jefe.",
      "progress.missionHelp.ffa-wins":
        "Elige Todos contra todos, juega contra otros jugadores sin bots y gana la partida completa. Debe durar al menos 20 segundos. Las victorias en duelo y 2v2 no cuentan.",

      "progress.journey.title": "Travesía",
      "progress.journey.kicker": "Temporada · {season}",
      "progress.journey.sections": "Secciones de la Travesía",
      "progress.journey.tab.season": "Temporada",
      "progress.journey.tab.levels": "Niveles",
      "progress.journey.tab.arcade": "Arcade semanal",
      "progress.journey.spark": "Chispa diaria",
      "progress.journey.spark.usedUp": "Agotada",
      "progress.journey.spark.left": "quedan hoy a ×2 · se renueva en {time}",
      "progress.journey.spark.spent": "por hoy · se renueva en {time}",
      "progress.journey.ring.level": "Nivel",
      "progress.journey.ring.label":
        "Nivel {level}, {percent}% para el siguiente",
      "progress.journey.tierCount": "Escalón {tier} / {tiers}",
      "progress.journey.tierProgress": "Progreso de escalón de temporada",
      "progress.journey.allTiers": "Los {tiers} escalones conseguidos",
      "progress.journey.toTier": "{into} / {need} XP al {next}",
      "progress.journey.endsIn": "Acaba en {time}",
      "progress.journey.nextAdventure": "Lo que sigue",
      "progress.journey.maxLevel": "Nivel máximo",
      "progress.journey.playerLevelProgress": "Progreso del nivel {level}",
      "progress.journey.nextMilestone":
        "Siguiente hito · Nivel {level} · {names}",
      "progress.journey.allMilestones":
        "Todos los hitos conseguidos. Las temporadas siguen trayendo premios.",
      "progress.journey.tier.earned": "conseguido",
      "progress.journey.tier.next": "siguiente",
      "progress.journey.tier.coinsLabel":
        "Escalón {tier}: {coins} monedas, {state}",
      "progress.journey.tier.coins": "+{coins}",
      "progress.journey.tier.itemLabel": "Escalón {tier}: {name}, {state}",
      "progress.journey.slot.frame": "Marco",
      "progress.journey.slot.aura": "Aura",
      "progress.journey.slot.skin": "Colores",
      "progress.journey.slot.victory": "Final",
      "progress.journey.slot.entrance": "Entrada",
      "progress.journey.goal.paid": "Pagado · +{xp} XP de temporada",
      "progress.journey.goal.xp": "+{xp} XP de temporada",
      "progress.journey.goal.play": "Termina 5 partidas o intentos de raid",
      "progress.journey.goal.skills": "Usa 50 habilidades",
      "progress.journey.goal.raids": "Supera 2 raids",
      "progress.journey.goal.arcade": "Termina 3 partidas del arcade semanal",
      "progress.journey.titleName": "Título: {title}",
      "progress.journey.level": "Nivel {level}",
      "progress.journey.levelRoad": "Camino de niveles",
      "progress.journey.coinsEveryLevel": "+{coins} monedas por nivel",
      "progress.journey.levelStep": "Nivel {level} → {next}",
      "progress.journey.max": "Máx.",
      "progress.journey.levelProgress": "Progreso del nivel {level}",
      "progress.journey.allLevelRewards":
        "Todos los premios de nivel son tuyos.",
      "progress.journey.seasonRoad": "Camino de temporada",
      "progress.journey.seasonRoadNote":
        "{tiers} escalones · {cosmetics} cosméticos · cada escalón paga {coins} monedas",
      "progress.journey.seasonRoadLabel":
        "Camino de temporada, escalón {tier} de {tiers}",
      "progress.journey.weeklyGoals": "Metas semanales",
      "progress.journey.goalXpEach": "+{xp} XP cada una",
      "progress.journey.resetsIn": "Se reinicia en {time}",
      "progress.journey.seasonNote":
        "Toda la XP que ganas en tu cuenta también avanza esta temporada. Los premios llegan solitos; los cosméticos que ganas son tuyos para siempre. Los repetidos de un tema que regresa pagan 100 monedas extra.",
      "progress.journey.prize.earned": "✓ Conseguido",
      "progress.journey.prize.title": "Título",
      "progress.journey.prize.reward": "Premio",
      "progress.journey.milestonesTo": "{n} hitos hasta el nivel {max}",
      "progress.journey.levelRewards": "Premios de nivel",
      "progress.journey.howToEarn": "Cómo ganar XP",
      "progress.journey.earn.xp":
        "Termina una partida PvP: 50 XP, más 25 si ganas. Partidas contra IA: 25 XP. Raids superados: 100 / 150 / 200 XP según el Peligro. Los intentos de raid dan 20 XP por fase alcanzada. Las misiones diarias suman 50 XP. Chispa diaria: los primeros {spark} XP que ganes cada día cuentan doble.",
      "progress.journey.earn.rules":
        "Los resultados piden al menos 20 segundos de juego y participación. Las prácticas y partidas abandonadas no dan XP. Los premios llegan solitos.",
      "progress.journey.levelsNote":
        "Cada nivel da 30 monedas, y 100 monedas del nivel 50 al {max}. Los hitos traen cosméticos y títulos. Tu nivel nunca cambia tus stats de combate.",
      "progress.journey.arcade.kicker": "El arcade de esta semana",
      "progress.journey.arcade.motto.crown-chase": "Ve por la corona",
      "progress.journey.arcade.motto.meteor-mayhem": "Ojo al cielo",
      "progress.journey.arcade.motto.ultimate-overload": "Suelta tu definitiva",
      "progress.journey.arcade.crown-chase.text":
        "Persigue la colina que se mueve. Mantenla sin rivales 18 segundos o noquea al otro lado.",
      "progress.journey.arcade.crown-chase.tip":
        "El círculo dorado se mueve cada 15 segundos. Llega primero y defiende tu espacio.",
      "progress.journey.arcade.meteor-mayhem.text":
        "Pelea bajo una lluvia de estrellas. Los círculos marcados te avisan antes de cada impacto.",
      "progress.journey.arcade.meteor-mayhem.tip":
        "Sal de los círculos rojos. Los meteoros le pegan a todos, úsalos para presionar a tu rival.",
      "progress.journey.arcade.ultimate-overload.text":
        "Las definitivas cargan cuatro veces más rápido. Orbes de energía y rondas cortas mantienen la presión.",
      "progress.journey.arcade.ultimate-overload.tip":
        "Espera definitivas de ambos lados. Guarda tu dash para los ataques grandes.",
      "progress.journey.arcade.move": "Haz tu jugada",
      "progress.journey.arcade.way": "Juega a tu modo",
      "progress.journey.arcade.wayText":
        "Reta a la IA, comparte un código 1v1 privado o trae a tres amigos para un 2v2. El arcade da XP y progreso de metas semanales. Tu puntuación PvP va aparte.",
      "progress.journey.arcade.footNote": "Suma XP y metas semanales",
      "progress.journey.arcade.duel": "1v1 privado",
      "progress.journey.arcade.teams": "2v2 privado",
      "progress.journey.arcade.bot": "Jugar vs IA",
      "progress.journey.source.season": "Escalón {tier} de temporada",
      "progress.journey.source.earlier": "Una temporada pasada",
      "progress.journey.preview.yourLevel": "Tu nivel",
      "progress.journey.preview.seasonXp": "XP de temporada",
      "progress.journey.preview.howLevel":
        "Llega al nivel {level}. Cada partida, raid y misión diaria da XP.",
      "progress.journey.preview.howSeason":
        "Llega al escalón {tier} de la temporada {season} ({xp} XP de temporada).",
      "progress.journey.preview.howEarlier":
        "Un premio de una temporada pasada.",
      "progress.journey.preview.levelKicker": "Premio de nivel · {source}",
      "progress.journey.preview.seasonKicker":
        "Premio de temporada · Escalón {tier}",
      "progress.journey.preview.seasonKickerOld":
        "Premio de temporada · {source}",
      "progress.journey.preview.whatItIs": "Qué es",
      "progress.journey.preview.howToEarn": "Cómo ganarlo",
      "progress.journey.preview.titleWhat":
        "Un título para lucir bajo tu nombre",
      "progress.journey.preview.titleWhere": "Dónde lucirlo",
      "progress.journey.preview.titleWhereText":
        "En tu Perfil, cuando lo consigas",
      "progress.journey.state.wearing": "Lo llevas puesto",
      "progress.journey.state.owned": "En tu colección",
      "progress.journey.state.claimable": "Conseguido · llega pronto",
      "progress.journey.state.earned": "Conseguido",
      "progress.journey.state.locked": "Bloqueado",
      "progress.journey.foot.pick": "Elige un premio para verlo.",
      "progress.journey.foot.line": "{source} · {state}",
      "progress.journey.foot.arriving": "Llega pronto",
      "progress.journey.foot.keepLevelling": "Sigue subiendo de nivel",
      "progress.journey.foot.seasonXp": "{source} · {xp} XP de temporada",
      "progress.journey.wardrobe": "Clóset",
      "progress.journey.equip": "Equipar",
      "progress.journey.equipped": "Equipado",
      "progress.journey.equipping": "Equipando…",
      "progress.journey.problem": "Problema",
      "progress.journey.equipFailed": "No se pudo equipar ese premio.",

      "progress.pets.stageLabel": "Escenario de mascota",
      "progress.pets.inSkin": "{pet} con {skin}",
      "progress.pets.state.following": "Te sigue",
      "progress.pets.state.itsLook": "Su look",
      "progress.pets.state.owned": "Tuyo",
      "progress.pets.state.preview": "Vista previa",
      "progress.pets.awake": "Despierto · {time}",
      "progress.pets.asleep": "Dormido",
      "progress.pets.notAdoptedYet": "Sin adoptar aún",
      "progress.pets.powerAsleep": "Poder dormido",
      "progress.pets.freeDay": "Día gratis",
      "progress.pets.notAdopted": "Sin adoptar",
      "progress.pets.out": "Contigo",
      "progress.pets.card.label": "{pet}: {power}. {status}",
      "progress.pets.card.labelOut": "{pet}: {power}. {status}. Te sigue",
      "progress.pets.card.awake": "Poder despierto, quedan {time}",
      "progress.pets.free": "Gratis",
      "progress.pets.trialHours": "{hours} horas",
      "progress.pets.trialLabel":
        "Despierta el poder de {pet} gratis por {hours} horas",
      "progress.pets.plan.one": "{n} día",
      "progress.pets.plan.other": "{n} días",
      "progress.pets.planLabel": "{plan} de {power} por {price} monedas",
      "progress.pets.planTooLong": "Hasta {days} días de poder por adelantado",
      "progress.pets.awakeLeft": "Despierto · quedan {time}",
      "progress.pets.asleepPlan": "Dormido: despiértalo con un plan",
      "progress.pets.adoptAny": "Adopta a {pet}: cualquier plan",
      "progress.pets.adoptFree": "Adopta a {pet}: su día gratis o un plan",
      "progress.pets.powerLabel": "Poder de {pet}",
      "progress.pets.wakeGroup": "Despierta su poder",
      "progress.pets.fair":
        "Los poderes funcionan contra bots, jefes y la Torre. Contra personas, tu mascota solo te hace compañía. Tu mascota sigue siendo tuya cuando su poder duerme; los aspectos son tuyos para siempre.",
      "progress.pets.power.mend": "Sanar",
      "progress.pets.power.mend.text":
        "Cuando te golpean: 10% de probabilidad de curar 5% de tu vida.",
      "progress.pets.power.thorns": "Púas",
      "progress.pets.power.thorns.text":
        "Cuando te golpean: 6% de probabilidad de bloquear el golpe y devolver 30%.",
      "progress.pets.power.guard": "Escudo",
      "progress.pets.power.guard.text":
        "Un golpe fuerte (10%+ de tu vida): 30% de probabilidad de reducirlo a la mitad.",
      "progress.pets.loading": "Cargando tus mascotas…",
      "progress.pets.unavailable.title": "Las mascotas no están disponibles",
      "progress.pets.unavailable.text":
        "Las mascotas necesitan la última actualización de la base de datos. Inténtalo pronto.",
      "progress.pets.retry": "Reintentar",
      "progress.pets.group": "Mascotas",
      "progress.pets.skins": "Aspectos de {pet}",
      "progress.pets.ownedCount": "{have}/{total} tuyos",
      "progress.pets.foot.title": "Mascotas",
      "progress.pets.foot.note": "Un compañero a tu lado en batalla.",
      "progress.pets.buy": "Comprar",
      "progress.pets.needMore": "Te faltan {n} monedas",
      "progress.pets.testing": "Prueba: las compras no gastan monedas",
      "progress.pets.skinForGood": "Aspecto de {pet} · tuyo para siempre",
      "progress.pets.earnCoins": "Ganar monedas",
      "progress.pets.wakePlan":
        "Despierta a {pet} con un plan de arriba para llevarlo",
      "progress.pets.wakeFree": "Despierta a {pet} gratis arriba para llevarlo",
      "progress.pets.following": "{pet} te sigue",
      "progress.pets.takeInto": "Lleva a {pet} a la batalla con este aspecto",
      "progress.pets.putAway": "Guardar",
      "progress.pets.takeAlong": "Llevar",
    },
    "zh-Hans": {
      "progress.time.dh": "{d}天{h}小时",
      "progress.time.hm": "{h}小时{m}分",
      "progress.time.m": "{m}分钟",
      "progress.pets.time.dh": "{d}天{h}时",
      "progress.pets.time.hm": "{h}时{m}分",
      "progress.pets.time.m": "{m}分",

      "progress.coinChip.unlimited": "无限",
      "progress.coinChip.coins": "金币",
      "progress.coinChip.title": "无限金币 · 购买不消耗金币",

      "progress.missions.title": "任务",
      "progress.missions.kicker": "每日 · {time}后刷新",
      "progress.missions.tier.easy": "简单",
      "progress.missions.tier.medium": "中等",
      "progress.missions.tier.hard": "困难",
      "progress.missions.paid": "已发放",
      "progress.missions.swap": "换成单人任务：{mission}",
      "progress.missions.change": "更换这个任务：{mission}",
      "progress.missions.howTo": "完成方法：{mission}",
      "progress.missions.saveNote":
        "打完对战或团本才会保存进度哦。单人测试模式不算。",
      "progress.missions.rowLabel": "{mission}：{n}/{target}。查看完成方法",
      "progress.missions.progress": "{mission}进度",
      "progress.missions.withOthers": "需组队",
      "progress.missions.streak": "连续",
      "progress.missions.streakDays.one": "{n}天",
      "progress.missions.streakDays.other": "{n}天",
      "progress.missions.streakLabel":
        "已连续{lit}/{days}天，冲刺+{bonus}连续奖励",
      "progress.missions.sum": "已完成{count} · 全部{total}个：{price}",
      "progress.missions.sumAll": "已完成{count} · {total}个全部已发放{price}",
      "progress.missions.changesLeft.one": "还能换{n}次",
      "progress.missions.changesLeft.other": "还能换{n}次",
      "progress.missions.caps":
        "今日金币：团本通关{raids}/{raidCap}次有奖励，玩家对战{pvp}/{pvpCap}场有奖励。人机对战也计入任务；只有快速匹配里人机替补时才给金币（每胜+{win}）。",
      "progress.missions.pay":
        "任务一完成，金币和XP立刻到账。每天做完全部{total}个：第{days}天额外+{bonus}。",
      "progress.missions.payAllDone":
        "今天全部搞定，太强啦！任务一完成，金币和XP立刻到账。每天做完全部{total}个：第{days}天额外+{bonus}。",
      "progress.missions.changes.one":
        "每天可免费更换{n}个任务；更换后进度清零。",
      "progress.missions.changes.other":
        "每天可免费更换{n}个任务；更换后进度清零。",
      "progress.missions.together":
        "标着需组队的任务要和朋友一起做：可以换成一个人就能完成的。",
      "progress.missions.tapHint": "点一下任务，看看怎么完成～",
      "progress.missions.empty.title": "还没有任务",
      "progress.missions.empty.text":
        "服务器第一次回应时，今天的任务就会到啦。",
      "progress.missions.loading.title": "任务加载中",
      "progress.missions.loading.text": "稍等一下哦…",
      "progress.missions.problem.title": "任务暂时打不开",
      "progress.missions.guest.title": "登录领取任务",
      "progress.missions.guest.text": "登录后每天领{n}个任务，完成就有金币。",
      "progress.missions.ready": "新任务来啦！",
      "progress.missions.failed": "没成功，再试一次吧。",

      "progress.gift.label": "每日礼物",
      "progress.gift.kicker": "每日礼物 · 第{day}/{days}天",
      "progress.gift.taken": "已领取：{gift}",
      "progress.gift.tomorrow": "明天：{gift}",
      "progress.gift.today": "今天：{gift}",
      "progress.gift.comeBack": "每天都来，礼物一天比一天大。",
      "progress.gift.calendar": "日历",
      "progress.gift.claim": "领取",

      "progress.mission.play-2": "进行2场对战",
      "progress.mission.raid-1": "通关任意团本",
      "progress.mission.skills-30": "释放30次技能",
      "progress.mission.ults-3": "释放3次大招",
      "progress.mission.win-1": "赢下1场对战",
      "progress.mission.raid-play-1": "打完1次团本，输赢都算",
      "progress.mission.minutes-10": "游玩10分钟",
      "progress.mission.pvp-wins-2": "在玩家对战中赢2场",
      "progress.mission.daily-1": "用Voltkit或Auralynx通关1次团本",
      "progress.mission.revives-3": "在团本中协助复活3名队友",
      "progress.mission.earth-water": "用Terradon或Tidefin赢1场",
      "progress.mission.fire-light": "用Cindrake或Lumoth赢1场",
      "progress.mission.electric-aura": "用Voltkit或Auralynx赢1场",
      "progress.mission.psychic-shadow": "用Mystowl或Duskveil赢1场",
      "progress.mission.hard-bot": "击败1个困难人机",
      "progress.mission.bot-wins-3": "在人机对战中赢3场",
      "progress.mission.raids-2": "通关2次团本",
      "progress.mission.raid-solo-1": "单人通关1次团本",
      "progress.mission.ults-8": "释放8次大招",
      "progress.mission.raid-party": "和好友一起通关1次团本",
      "progress.mission.raid-p3": "单人通关2次团本",
      "progress.mission.raid-flawless": "无人倒地通关1次团本",
      "progress.mission.teams-unharmed": "2v2获胜且自己不被击倒",
      "progress.mission.feat-1": "完成1个首领挑战",
      "progress.mission.pvp-wins-5": "在玩家对战中赢5场",
      "progress.mission.hard-bots-3": "击败3个困难人机",
      "progress.mission.raids-3": "通关3次团本",
      "progress.mission.raid-solo-p2": "无人倒地通关2次团本",
      "progress.mission.minutes-30": "游玩30分钟",
      "progress.mission.ffa-win": "赢下1场混战",

      "progress.missionHelp.or": "{a}或{b}",
      "progress.missionHelp.unknown":
        "在一场打完的对战或团本中达成这张卡上的目标。",
      "progress.missionHelp.play":
        "打完与人机或其他玩家的对战，输赢都算。人机对战没有最短时长要求；玩家对战至少要持续20秒。团本不计入这个任务。",
      "progress.missionHelp.wins":
        "完整赢下一场与人机或其他玩家的对战。人机对战没有最短时长要求；玩家对战至少要持续20秒。团本通关不算对战胜利。",
      "progress.missionHelp.pvp-wins":
        "在没有人机的房间里，完整赢下与其他玩家的对战。对战至少要持续20秒；赢人机和团本通关都不算。",
      "progress.missionHelp.skill-uses":
        "在对战或团本中释放1–4号技能。成功释放（包括大招）会跨局累计。普通攻击不算。",
      "progress.missionHelp.ults":
        "攒满大招能量，然后在对战或团本中释放4号技能。可以跨多局累计，直到达成目标。EX技能不算大招。",
      "progress.missionHelp.raid-clear":
        "选择首领团本并击败首领。单人和组队通关都算，失败不算。",
      "progress.missionHelp.raid-clear.as":
        "选择首领团本，用{champions}击败首领。单人和组队通关都算，失败不算。",
      "progress.missionHelp.revives":
        "和队友一起打团本。站在倒地队友身边，填满他的复活条。每次你参与完成的复活都算，即使其他队友也帮了忙。单人自我复活不算。",
      "progress.missionHelp.raid-peril3":
        "选择首领团本并击败首领。单人或组队通关都算。",
      "progress.missionHelp.raid-flawless":
        "整场团本中队伍里没有任何人倒地，并击败首领。单人也能完成。受伤没关系，但倒地后被复活不能恢复完美记录。",
      "progress.missionHelp.feat":
        "赢下团本，同时完成该首领的特殊挑战。下面的挑战必须在同一次挑战内完成。",
      "progress.missionHelp.hard-bot-win":
        "在主界面把人机难度选为困难，然后选择与AI人机对战，并完整赢下对战。打完的对战不限时长都算。简单和普通人机不算。",
      "progress.missionHelp.wins-with":
        "选择{champions}，然后赢下一场与人机或其他玩家的对战。人机对战没有最短时长要求；玩家对战至少要持续20秒。团本通关不算。",
      "progress.missionHelp.teams-unharmed":
        "完整赢下一场2v2组队对战，且你的英雄在任何回合都没被击倒。队友被击倒没关系。人机对战没有最短时长要求；玩家对战至少要持续20秒。",
      "progress.missionHelp.bot-wins":
        "选择与AI人机对战，在任意难度下完整赢下对战。打完的对战不限时长都算。赢玩家不计入这个任务。",
      "progress.missionHelp.minutes":
        "打完对战或团本。已完成对局的战斗时间会累计，短局剩下的秒数也算；进度按整分钟显示。菜单里的时间不算。不需要一局内达成目标。",
      "progress.missionHelp.raid-play":
        "打完一次团本：击败首领，或者打到失败结算。失败的话至少要持续20秒才算。中途退出不算。",
      "progress.missionHelp.raid-solo":
        "队伍里只有你自己时开始首领团本，并击败首领。和其他玩家一起通关不算单人。",
      "progress.missionHelp.raid-solo-p2":
        "队伍里只有你自己时开始首领团本，并击败首领。",
      "progress.missionHelp.raid-party":
        "创建首领团本房间，从好友列表里邀请一位好友，一起击败首领。",
      "progress.missionHelp.ffa-wins":
        "选择混战，在没有人机的情况下和其他玩家对战，并完整赢下对战。对战至少要持续20秒。单挑和2v2的胜利不算。",

      "progress.journey.title": "旅程",
      "progress.journey.kicker": "赛季 · {season}",
      "progress.journey.sections": "旅程分区",
      "progress.journey.tab.season": "赛季",
      "progress.journey.tab.levels": "等级",
      "progress.journey.tab.arcade": "每周街机",
      "progress.journey.spark": "每日火花",
      "progress.journey.spark.usedUp": "已用完",
      "progress.journey.spark.left": "今日剩余 ×2 · {time}后刷新",
      "progress.journey.spark.spent": "今日 · {time}后刷新",
      "progress.journey.ring.level": "等级",
      "progress.journey.ring.label": "等级{level}，距下一级{percent}%",
      "progress.journey.tierCount": "第{tier}阶 / {tiers}",
      "progress.journey.tierProgress": "赛季阶数进度",
      "progress.journey.allTiers": "{tiers}阶全部达成",
      "progress.journey.toTier": "{into} / {need} XP 升到第{next}阶",
      "progress.journey.endsIn": "{time}后结束",
      "progress.journey.nextAdventure": "下一段冒险",
      "progress.journey.maxLevel": "满级",
      "progress.journey.playerLevelProgress": "玩家等级{level}进度",
      "progress.journey.nextMilestone": "下个里程碑 · 等级{level} · {names}",
      "progress.journey.allMilestones":
        "里程碑全部达成。新赛季还会带来新奖励。",
      "progress.journey.tier.earned": "已达成",
      "progress.journey.tier.next": "下一阶",
      "progress.journey.tier.coinsLabel": "第{tier}阶：{coins}金币，{state}",
      "progress.journey.tier.coins": "{coins}金币",
      "progress.journey.tier.itemLabel": "第{tier}阶：{name}，{state}",
      "progress.journey.slot.frame": "头像框",
      "progress.journey.slot.aura": "光环",
      "progress.journey.slot.skin": "配色",
      "progress.journey.slot.victory": "终结特效",
      "progress.journey.slot.entrance": "登场",
      "progress.journey.goal.paid": "已发放 · +{xp}赛季XP",
      "progress.journey.goal.xp": "+{xp}赛季XP",
      "progress.journey.goal.play": "打完5场对战或团本挑战",
      "progress.journey.goal.skills": "释放50次技能",
      "progress.journey.goal.raids": "通关2次团本",
      "progress.journey.goal.arcade": "打完3场每周街机",
      "progress.journey.titleName": "称号：{title}",
      "progress.journey.level": "等级{level}",
      "progress.journey.levelRoad": "等级之路",
      "progress.journey.coinsEveryLevel": "每升一级+{coins}金币",
      "progress.journey.levelStep": "等级{level} → {next}",
      "progress.journey.max": "满级",
      "progress.journey.levelProgress": "等级{level}进度",
      "progress.journey.allLevelRewards": "所有等级奖励都到手啦。",
      "progress.journey.seasonRoad": "赛季之路",
      "progress.journey.seasonRoadNote":
        "{tiers}阶 · {cosmetics}件外观 · 每阶{coins}金币",
      "progress.journey.seasonRoadLabel": "赛季之路，第{tier}/{tiers}阶",
      "progress.journey.weeklyGoals": "每周目标",
      "progress.journey.goalXpEach": "每个+{xp} XP",
      "progress.journey.resetsIn": "{time}后重置",
      "progress.journey.seasonNote":
        "账号获得的所有XP也会推进本赛季。奖励自动到账；获得的外观永久归你。回归主题的重复外观会换成100金币。",
      "progress.journey.prize.earned": "✓ 已达成",
      "progress.journey.prize.title": "称号",
      "progress.journey.prize.reward": "奖励",
      "progress.journey.milestonesTo": "{n}个里程碑，直到{max}级",
      "progress.journey.levelRewards": "等级奖励",
      "progress.journey.howToEarn": "怎么获得XP",
      "progress.journey.earn.xp":
        "打完一场PvP对战：50 XP，赢了再+25。AI对战：25 XP。团本通关：按危险等级100 / 150 / 200 XP。团本挑战每打到一个阶段得20 XP。每日任务+50 XP。每日火花：每天最先获得的{spark} XP翻倍。",
      "progress.journey.earn.rules":
        "结算需要至少20秒的游戏时间并实际参与。练习和中途放弃的对战没有XP。奖励自动到账。",
      "progress.journey.levelsNote":
        "每升一级得30金币，50级到{max}级每级100金币。里程碑会送外观和称号。等级永远不会改变战斗属性。",
      "progress.journey.arcade.kicker": "本周街机",
      "progress.journey.arcade.motto.crown-chase": "追上王冠",
      "progress.journey.arcade.motto.meteor-mayhem": "抬头看天",
      "progress.journey.arcade.motto.ultimate-overload": "大招拉满",
      "progress.journey.arcade.crown-chase.text":
        "追逐会移动的山丘。无人争夺地守住18秒，或者击倒对面。",
      "progress.journey.arcade.crown-chase.tip":
        "金圈每15秒移动一次。抢先到位，守好你的地盘。",
      "progress.journey.arcade.meteor-mayhem.text":
        "在流星雨下开打。每次撞击前都有标记圈提醒你。",
      "progress.journey.arcade.meteor-mayhem.tip":
        "离开红圈。陨石谁都砸，利用它给对手施压。",
      "progress.journey.arcade.ultimate-overload.text":
        "大招充能快四倍。能量球和短回合让节奏一直高能。",
      "progress.journey.arcade.ultimate-overload.tip":
        "双方大招都会更多。留着冲刺躲大招。",
      "progress.journey.arcade.move": "轮到你出手",
      "progress.journey.arcade.way": "想怎么玩就怎么玩",
      "progress.journey.arcade.wayText":
        "挑战AI对手、分享私人1v1房间码，或者叫上三个朋友打2v2。街机可获得XP和每周目标进度。PvP积分单独计算。",
      "progress.journey.arcade.footNote": "可获得XP和每周目标进度",
      "progress.journey.arcade.duel": "私人1v1",
      "progress.journey.arcade.teams": "私人2v2",
      "progress.journey.arcade.bot": "对战AI",
      "progress.journey.source.season": "赛季第{tier}阶",
      "progress.journey.source.earlier": "往期赛季",
      "progress.journey.preview.yourLevel": "你的等级",
      "progress.journey.preview.seasonXp": "赛季XP",
      "progress.journey.preview.howLevel":
        "达到{level}级。每场对战、团本和每日任务都能拿XP。",
      "progress.journey.preview.howSeason":
        "达到{season}赛季第{tier}阶（{xp}赛季XP）。",
      "progress.journey.preview.howEarlier": "往期赛季的奖励。",
      "progress.journey.preview.levelKicker": "等级奖励 · {source}",
      "progress.journey.preview.seasonKicker": "赛季奖励 · 第{tier}阶",
      "progress.journey.preview.seasonKickerOld": "赛季奖励 · {source}",
      "progress.journey.preview.whatItIs": "这是什么",
      "progress.journey.preview.howToEarn": "怎么获得",
      "progress.journey.preview.titleWhat": "显示在你名字下方的称号",
      "progress.journey.preview.titleWhere": "在哪佩戴",
      "progress.journey.preview.titleWhereText": "获得后在你的个人资料里",
      "progress.journey.state.wearing": "使用中",
      "progress.journey.state.owned": "已收藏",
      "progress.journey.state.claimable": "已达成 · 即将到账",
      "progress.journey.state.earned": "已获得",
      "progress.journey.state.locked": "未解锁",
      "progress.journey.foot.pick": "选一个奖励看看吧。",
      "progress.journey.foot.line": "{source} · {state}",
      "progress.journey.foot.arriving": "即将到账",
      "progress.journey.foot.keepLevelling": "继续升级吧",
      "progress.journey.foot.seasonXp": "{source} · {xp}赛季XP",
      "progress.journey.wardrobe": "衣橱",
      "progress.journey.equip": "装备",
      "progress.journey.equipped": "已装备",
      "progress.journey.equipping": "装备中…",
      "progress.journey.problem": "出了点问题",
      "progress.journey.equipFailed": "这个奖励没能装备上。",

      "progress.pets.stageLabel": "宠物展台",
      "progress.pets.inSkin": "{pet}·{skin}",
      "progress.pets.state.following": "跟随中",
      "progress.pets.state.itsLook": "当前造型",
      "progress.pets.state.owned": "已拥有",
      "progress.pets.state.preview": "预览",
      "progress.pets.awake": "已唤醒 · {time}",
      "progress.pets.asleep": "睡着了",
      "progress.pets.notAdoptedYet": "还没领养",
      "progress.pets.powerAsleep": "能力沉睡中",
      "progress.pets.freeDay": "免费一天",
      "progress.pets.notAdopted": "未领养",
      "progress.pets.out": "跟随中",
      "progress.pets.card.label": "{pet}：{power}。{status}",
      "progress.pets.card.labelOut": "{pet}：{power}。{status}。跟随中",
      "progress.pets.card.awake": "能力已唤醒，剩余{time}",
      "progress.pets.free": "免费",
      "progress.pets.trialHours": "{hours}小时",
      "progress.pets.trialLabel": "免费唤醒{pet}的能力{hours}小时",
      "progress.pets.plan.one": "{n}天",
      "progress.pets.plan.other": "{n}天",
      "progress.pets.planLabel": "{power}{plan}，{price}金币",
      "progress.pets.planTooLong": "最多可提前购买{days}天能力",
      "progress.pets.awakeLeft": "已唤醒 · 剩余{time}",
      "progress.pets.asleepPlan": "睡着了：选个方案唤醒它",
      "progress.pets.adoptAny": "领养{pet}：任选方案",
      "progress.pets.adoptFree": "领养{pet}：免费一天或任选方案",
      "progress.pets.powerLabel": "{pet}的能力",
      "progress.pets.wakeGroup": "唤醒能力",
      "progress.pets.fair":
        "能力对人机、首领和尖塔有效。和玩家对战时，宠物只负责陪你玩。能力沉睡后宠物依然是你的；皮肤永久归你。",
      "progress.pets.power.mend": "治愈",
      "progress.pets.power.mend.text": "被击中时：10%几率回复5%生命。",
      "progress.pets.power.thorns": "荆棘",
      "progress.pets.power.thorns.text":
        "被击中时：6%几率挡下这一击并反弹30%。",
      "progress.pets.power.guard": "守护",
      "progress.pets.power.guard.text": "重击（生命的10%以上）：30%几率减半。",
      "progress.pets.loading": "正在召唤你的宠物…",
      "progress.pets.unavailable.title": "宠物暂时打不开",
      "progress.pets.unavailable.text":
        "宠物需要最新的数据库更新，稍后再试吧。",
      "progress.pets.retry": "重试",
      "progress.pets.group": "宠物",
      "progress.pets.skins": "{pet} 皮肤",
      "progress.pets.ownedCount": "已拥有{have}/{total}",
      "progress.pets.foot.title": "宠物",
      "progress.pets.foot.note": "战斗中陪在你身边的小伙伴。",
      "progress.pets.buy": "购买",
      "progress.pets.needMore": "还差{n}金币",
      "progress.pets.testing": "测试中：购买不消耗金币",
      "progress.pets.skinForGood": "{pet} 皮肤 · 永久拥有",
      "progress.pets.earnCoins": "赚金币",
      "progress.pets.wakePlan": "在上方选方案唤醒{pet}，就能带它出战",
      "progress.pets.wakeFree": "在上方免费唤醒{pet}，就能带它出战",
      "progress.pets.following": "{pet}正在跟随你",
      "progress.pets.takeInto": "让{pet}穿这套出战",
      "progress.pets.putAway": "收起",
      "progress.pets.takeAlong": "带上",
    },
    ja: {
      "progress.time.dh": "{d}日{h}時間",
      "progress.time.hm": "{h}時間{m}分",
      "progress.time.m": "{m}分",
      "progress.pets.time.dh": "{d}日{h}時間",
      "progress.pets.time.hm": "{h}時間{m}分",
      "progress.pets.time.m": "{m}分",

      "progress.coinChip.unlimited": "無制限",
      "progress.coinChip.coins": "コイン",
      "progress.coinChip.title": "コイン無制限 · 購入でコインは減らないよ",

      "progress.missions.title": "ミッション",
      "progress.missions.kicker": "デイリー · あと{time}で更新",
      "progress.missions.tier.easy": "イージー",
      "progress.missions.tier.medium": "ノーマル",
      "progress.missions.tier.hard": "ハード",
      "progress.missions.paid": "受取済み",
      "progress.missions.swap": "ソロのミッションに変更：{mission}",
      "progress.missions.change": "このミッションを変更：{mission}",
      "progress.missions.howTo": "達成のしかた：{mission}",
      "progress.missions.saveNote":
        "試合かレイドを最後まで終えると進み具合が保存されるよ。ソロテストモードは入らないよ。",
      "progress.missions.rowLabel":
        "{mission}：{n}/{target}。達成のしかたを見る",
      "progress.missions.progress": "{mission}の進み具合",
      "progress.missions.withOthers": "みんなで",
      "progress.missions.streak": "連続",
      "progress.missions.streakDays.one": "{n}日",
      "progress.missions.streakDays.other": "{n}日",
      "progress.missions.streakLabel":
        "{days}日中{lit}日、連続ボーナス+{bonus}まであと少し",
      "progress.missions.sum": "{count}達成 · 全{total}個で{price}",
      "progress.missions.sumAll": "{count}達成 · 全{total}個受取済み{price}",
      "progress.missions.changesLeft.one": "変更あと{n}回",
      "progress.missions.changesLeft.other": "変更あと{n}回",
      "progress.missions.caps":
        "今日のコイン：レイドクリア{raids}/{raidCap}回分、対人戦{pvp}/{pvpCap}試合分が支払い済み。BOT戦もミッションには入るけど、コインが出るのはクイックマッチの代役BOTのときだけ（1勝+{win}）。",
      "progress.missions.pay":
        "ミッションを達成した瞬間にコインとXPが入るよ。毎日{total}個ぜんぶクリアすると、{days}日目に+{bonus}！",
      "progress.missions.payAllDone":
        "今日はぜんぶ達成、えらい！ミッションを達成した瞬間にコインとXPが入るよ。毎日{total}個ぜんぶクリアすると、{days}日目に+{bonus}！",
      "progress.missions.changes.one":
        "ミッションの無料変更は1日{n}回。変更すると進み具合はリセットされるよ。",
      "progress.missions.changes.other":
        "ミッションの無料変更は1日{n}回。変更すると進み具合はリセットされるよ。",
      "progress.missions.together":
        "みんなでマークのミッションはフレンドが必要。ひとりでできるものに変更してね。",
      "progress.missions.tapHint":
        "ミッションをタップすると達成のしかたが見られるよ。",
      "progress.missions.empty.title": "ミッションはまだないよ",
      "progress.missions.empty.text":
        "サーバーから最初の返事が来たら、今日のミッションが届くよ。",
      "progress.missions.loading.title": "ミッションを読み込み中",
      "progress.missions.loading.text": "ちょっと待ってね…",
      "progress.missions.problem.title": "ミッションを開けないよ",
      "progress.missions.guest.title": "ログインでミッション",
      "progress.missions.guest.text":
        "ログインすると、コインがもらえるデイリーミッションが毎日{n}個届くよ。",
      "progress.missions.ready": "新しいミッションが来たよ！",
      "progress.missions.failed":
        "うまくいかなかったみたい。もう一回試してね。",

      "progress.gift.label": "デイリーギフト",
      "progress.gift.kicker": "デイリーギフト · {days}日中{day}日目",
      "progress.gift.taken": "受取済み：{gift}",
      "progress.gift.tomorrow": "明日：{gift}",
      "progress.gift.today": "今日：{gift}",
      "progress.gift.comeBack": "毎日来ると、もっと大きいのがもらえるよ。",
      "progress.gift.calendar": "カレンダー",
      "progress.gift.claim": "受け取る",

      "progress.mission.play-2": "2試合プレイする",
      "progress.mission.raid-1": "どれかのレイドをクリア",
      "progress.mission.skills-30": "スキルを30回使う",
      "progress.mission.ults-3": "必殺技を3回使う",
      "progress.mission.win-1": "1試合勝つ",
      "progress.mission.raid-play-1": "レイドを1回やりきる（勝敗問わず）",
      "progress.mission.minutes-10": "10分プレイする",
      "progress.mission.pvp-wins-2": "対人戦で2勝する",
      "progress.mission.daily-1": "VoltkitかAuralynxでレイドをクリア",
      "progress.mission.revives-3": "レイドで仲間を3回復活させる",
      "progress.mission.earth-water": "TerradonかTidefinで1勝",
      "progress.mission.fire-light": "CindrakeかLumothで1勝",
      "progress.mission.electric-aura": "VoltkitかAuralynxで1勝",
      "progress.mission.psychic-shadow": "MystowlかDuskveilで1勝",
      "progress.mission.hard-bot": "ハードのBOTに勝つ",
      "progress.mission.bot-wins-3": "BOT戦で3勝する",
      "progress.mission.raids-2": "レイドを2回クリア",
      "progress.mission.raid-solo-1": "ソロでレイドをクリア",
      "progress.mission.ults-8": "必殺技を8回使う",
      "progress.mission.raid-party": "フレンドとレイドをクリア",
      "progress.mission.raid-p3": "ソロでレイドを2回クリア",
      "progress.mission.raid-flawless": "誰も倒れずにレイドをクリア",
      "progress.mission.teams-unharmed": "2v2で一度も倒されずに勝つ",
      "progress.mission.feat-1": "ボスの実績を1つ達成",
      "progress.mission.pvp-wins-5": "対人戦で5勝する",
      "progress.mission.hard-bots-3": "ハードのBOTに3回勝つ",
      "progress.mission.raids-3": "レイドを3回クリア",
      "progress.mission.raid-solo-p2": "誰も倒れずにレイドを2回クリア",
      "progress.mission.minutes-30": "30分プレイする",
      "progress.mission.ffa-win": "乱戦で1勝する",

      "progress.missionHelp.or": "{a}か{b}",
      "progress.missionHelp.unknown":
        "最後まで終えた試合かレイドで、このカードの目標を達成してね。",
      "progress.missionHelp.play":
        "BOTかほかのプレイヤーとの試合を最後までプレイしてね。勝ち負けはどっちでもOK。BOT戦は時間の条件なし、対人戦は20秒以上続く必要があるよ。レイドはこのミッションに入らないよ。",
      "progress.missionHelp.wins":
        "BOTかほかのプレイヤーとの試合に最後まで戦って勝ってね。BOT戦は時間の条件なし、対人戦は20秒以上続く必要があるよ。レイドのクリアは試合の勝利に入らないよ。",
      "progress.missionHelp.pvp-wins":
        "BOTがいない部屋で、ほかのプレイヤーとの試合に最後まで戦って勝ってね。試合は20秒以上必要。BOTへの勝利とレイドのクリアは入らないよ。",
      "progress.missionHelp.skill-uses":
        "試合かレイドでスキル1〜4を使ってね。必殺技も含めて、成功した発動は何試合でも合計されるよ。通常攻撃は入らないよ。",
      "progress.missionHelp.ults":
        "必殺技ゲージをためて、試合かレイドでスキル4を使ってね。目標に届くまで何試合でもOK。EXスキルは必殺技に入らないよ。",
      "progress.missionHelp.raid-clear":
        "ボスレイドを選んでボスを倒してね。ソロでもパーティーでもOK。負けは入らないよ。",
      "progress.missionHelp.raid-clear.as":
        "ボスレイドを選んで、{champions}でボスを倒してね。ソロでもパーティーでもOK。負けは入らないよ。",
      "progress.missionHelp.revives":
        "仲間とレイドをプレイしてね。倒れた仲間のそばに立つと復活ゲージがたまるよ。ほかの仲間と一緒に手伝った復活もちゃんと入るよ。ソロでの自己復活は入らないよ。",
      "progress.missionHelp.raid-peril3":
        "ボスレイドを選んでボスを倒してね。ソロでもパーティーでもOK。",
      "progress.missionHelp.raid-flawless":
        "パーティーの誰も一度も倒れずにレイドボスを倒してね。ソロでもOK。ダメージを受けるのは大丈夫。でも倒れたあとに復活しても、ノーダウンには戻らないよ。",
      "progress.missionHelp.feat":
        "そのボスの特別な実績を達成しながらレイドに勝ってね。下のチャレンジは1回のプレイ中に達成する必要があるよ。",
      "progress.missionHelp.hard-bot-win":
        "ホーム画面でBOTの難易度をハードにして、AI BOTとのバトルを選んで最後まで勝ってね。試合の長さは関係なし。イージーとノーマルのBOTは入らないよ。",
      "progress.missionHelp.wins-with":
        "{champions}を選んで、BOTかほかのプレイヤーとの試合に勝ってね。BOT戦は時間の条件なし、対人戦は20秒以上必要だよ。レイドのクリアは入らないよ。",
      "progress.missionHelp.teams-unharmed":
        "2v2チーム戦に最後まで勝ってね。ただし自分のキャラはどのラウンドでも倒されちゃダメ。味方は倒れてもOK。BOT戦は時間の条件なし、対人戦は20秒以上必要だよ。",
      "progress.missionHelp.bot-wins":
        "AI BOTとのバトルを選んで、どの難易度でもいいから最後まで勝ってね。試合の長さは関係なし。対人戦の勝利はこのミッションに入らないよ。",
      "progress.missionHelp.minutes":
        "試合かレイドを最後までプレイしてね。終わった試合の戦闘時間は、短い試合の余った秒数も含めて合計されるよ。進み具合は分単位で表示。メニューにいる時間は入らないよ。1試合で目標に届かなくても大丈夫。",
      "progress.missionHelp.raid-play":
        "ボスを倒すか、負けの結果が出るまでレイドをプレイしてね。負けの場合は20秒以上で入るよ。途中で抜けると入らないよ。",
      "progress.missionHelp.raid-solo":
        "パーティーが自分だけの状態でボスレイドを始めて、ボスを倒してね。ほかのプレイヤーとのクリアはソロに入らないよ。",
      "progress.missionHelp.raid-solo-p2":
        "パーティーが自分だけの状態でボスレイドを始めて、ボスを倒してね。",
      "progress.missionHelp.raid-party":
        "ボスレイドの部屋を作って、フレンドリストから誰かを招待して、一緒にボスを倒してね。",
      "progress.missionHelp.ffa-wins":
        "乱戦を選んで、BOTなしでほかのプレイヤーと戦って最後まで勝ってね。試合は20秒以上必要。1v1と2v2の勝利は入らないよ。",

      "progress.journey.title": "ジャーニー",
      "progress.journey.kicker": "シーズン · {season}",
      "progress.journey.sections": "ジャーニーの項目",
      "progress.journey.tab.season": "シーズン",
      "progress.journey.tab.levels": "レベル",
      "progress.journey.tab.arcade": "週替わりアーケード",
      "progress.journey.spark": "デイリースパーク",
      "progress.journey.spark.usedUp": "使い切り",
      "progress.journey.spark.left": "今日の残り ×2 · あと{time}で更新",
      "progress.journey.spark.spent": "今日の分 · あと{time}で更新",
      "progress.journey.ring.level": "レベル",
      "progress.journey.ring.label": "レベル{level}、次まで{percent}%",
      "progress.journey.tierCount": "ティア {tier} / {tiers}",
      "progress.journey.tierProgress": "シーズンティアの進み具合",
      "progress.journey.allTiers": "全{tiers}ティア達成",
      "progress.journey.toTier": "{next}まで {into} / {need} XP",
      "progress.journey.endsIn": "あと{time}で終了",
      "progress.journey.nextAdventure": "次の冒険へ",
      "progress.journey.maxLevel": "最大レベル",
      "progress.journey.playerLevelProgress":
        "プレイヤーレベル{level}の進み具合",
      "progress.journey.nextMilestone": "次の節目 · レベル{level} · {names}",
      "progress.journey.allMilestones":
        "節目はぜんぶ達成！シーズンごとに新しい報酬が来るよ。",
      "progress.journey.tier.earned": "達成",
      "progress.journey.tier.next": "次",
      "progress.journey.tier.coinsLabel":
        "ティア{tier}：{coins}コイン、{state}",
      "progress.journey.tier.coins": "{coins}コイン",
      "progress.journey.tier.itemLabel": "ティア{tier}：{name}、{state}",
      "progress.journey.slot.frame": "フレーム",
      "progress.journey.slot.aura": "オーラ",
      "progress.journey.slot.skin": "カラー",
      "progress.journey.slot.victory": "フィナーレ",
      "progress.journey.slot.entrance": "登場演出",
      "progress.journey.goal.paid": "受取済み · シーズンXP+{xp}",
      "progress.journey.goal.xp": "シーズンXP+{xp}",
      "progress.journey.goal.play": "試合かレイドを5回やりきる",
      "progress.journey.goal.skills": "スキルを50回使う",
      "progress.journey.goal.raids": "レイドを2回クリア",
      "progress.journey.goal.arcade": "週替わりアーケードを3試合やりきる",
      "progress.journey.titleName": "称号：{title}",
      "progress.journey.level": "レベル{level}",
      "progress.journey.levelRoad": "レベルロード",
      "progress.journey.coinsEveryLevel": "レベルごとに+{coins}コイン",
      "progress.journey.levelStep": "レベル{level} → {next}",
      "progress.journey.max": "最大",
      "progress.journey.levelProgress": "レベル{level}の進み具合",
      "progress.journey.allLevelRewards": "レベル報酬はぜんぶゲット済み！",
      "progress.journey.seasonRoad": "シーズンロード",
      "progress.journey.seasonRoadNote":
        "{tiers}ティア · コスメ{cosmetics}個 · 各ティア{coins}コイン",
      "progress.journey.seasonRoadLabel":
        "シーズンロード、ティア{tier}/{tiers}",
      "progress.journey.weeklyGoals": "ウィークリー目標",
      "progress.journey.goalXpEach": "各+{xp} XP",
      "progress.journey.resetsIn": "あと{time}でリセット",
      "progress.journey.seasonNote":
        "アカウントでもらったXPはぜんぶ、このシーズンも進めるよ。報酬は自動で届いて、手に入れたコスメはずっとあなたのもの。復刻テーマでかぶったコスメは100コインになるよ。",
      "progress.journey.prize.earned": "✓ 達成",
      "progress.journey.prize.title": "称号",
      "progress.journey.prize.reward": "報酬",
      "progress.journey.milestonesTo": "レベル{max}までの節目{n}個",
      "progress.journey.levelRewards": "レベル報酬",
      "progress.journey.howToEarn": "XPのもらい方",
      "progress.journey.earn.xp":
        "対人戦を最後までプレイ：50 XP、勝てば+25。AI戦：25 XP。レイドクリア：危険度に応じて100 / 150 / 200 XP。レイド挑戦は到達したフェーズごとに20 XP。デイリーミッションで+50 XP。デイリースパーク：毎日最初の{spark} XPは2倍！",
      "progress.journey.earn.rules":
        "結果には20秒以上のプレイと参加が必要だよ。練習と途中で抜けた試合ではXPはもらえないよ。報酬は自動で届くよ。",
      "progress.journey.levelsNote":
        "レベルごとに30コイン、レベル50から{max}までは100コイン。節目ではコスメと称号がもらえるよ。レベルで戦闘ステータスが変わることはないよ。",
      "progress.journey.arcade.kicker": "今週のアーケード",
      "progress.journey.arcade.motto.crown-chase": "王冠を追いかけろ",
      "progress.journey.arcade.motto.meteor-mayhem": "空に注意！",
      "progress.journey.arcade.motto.ultimate-overload": "必殺技を解き放て",
      "progress.journey.arcade.crown-chase.text":
        "動く丘を追いかけよう。誰にも邪魔されずに18秒キープするか、相手チームを倒してね。",
      "progress.journey.arcade.crown-chase.tip":
        "金色の円は15秒ごとに動くよ。先に着いて、自分の場所を守ろう。",
      "progress.journey.arcade.meteor-mayhem.text":
        "流れ星の下でバトル。落ちる前に、印のついた円が教えてくれるよ。",
      "progress.journey.arcade.meteor-mayhem.tip":
        "赤い円から逃げてね。隕石はみんなに当たるから、相手を追い込むのに使っちゃおう。",
      "progress.journey.arcade.ultimate-overload.text":
        "必殺技のチャージが4倍速。エネルギーオーブと短いラウンドで、ずっと全開だよ。",
      "progress.journey.arcade.ultimate-overload.tip":
        "お互い必殺技がいっぱい飛んでくるよ。大技にはダッシュを取っておこう。",
      "progress.journey.arcade.move": "さあ、きみの番",
      "progress.journey.arcade.way": "好きなスタイルで",
      "progress.journey.arcade.wayText":
        "AIに挑戦、プライベート1v1のコードを共有、またはフレンド3人と2v2。アーケードでXPとウィークリー目標が進むよ。対人戦のレートには影響しないよ。",
      "progress.journey.arcade.footNote": "XPとウィークリー目標が進むよ",
      "progress.journey.arcade.duel": "プライベート1v1",
      "progress.journey.arcade.teams": "プライベート2v2",
      "progress.journey.arcade.bot": "AIと対戦",
      "progress.journey.source.season": "シーズンティア{tier}",
      "progress.journey.source.earlier": "過去のシーズン",
      "progress.journey.preview.yourLevel": "あなたのレベル",
      "progress.journey.preview.seasonXp": "シーズンXP",
      "progress.journey.preview.howLevel":
        "レベル{level}になろう。試合、レイド、デイリーミッションでXPがもらえるよ。",
      "progress.journey.preview.howSeason":
        "{season}シーズンのティア{tier}に到達（シーズンXP {xp}）。",
      "progress.journey.preview.howEarlier": "過去のシーズンの報酬だよ。",
      "progress.journey.preview.levelKicker": "レベル報酬 · {source}",
      "progress.journey.preview.seasonKicker": "シーズン報酬 · ティア{tier}",
      "progress.journey.preview.seasonKickerOld": "シーズン報酬 · {source}",
      "progress.journey.preview.whatItIs": "これは何？",
      "progress.journey.preview.howToEarn": "もらい方",
      "progress.journey.preview.titleWhat": "名前の下につけられる称号",
      "progress.journey.preview.titleWhere": "つける場所",
      "progress.journey.preview.titleWhereText": "手に入れたらプロフィールで",
      "progress.journey.state.wearing": "装備中",
      "progress.journey.state.owned": "コレクションにあるよ",
      "progress.journey.state.claimable": "達成 · もうすぐ届くよ",
      "progress.journey.state.earned": "達成",
      "progress.journey.state.locked": "ロック中",
      "progress.journey.foot.pick": "報酬を選ぶと見られるよ。",
      "progress.journey.foot.line": "{source} · {state}",
      "progress.journey.foot.arriving": "もうすぐ届くよ",
      "progress.journey.foot.keepLevelling": "レベル上げを続けよう",
      "progress.journey.foot.seasonXp": "{source} · シーズンXP {xp}",
      "progress.journey.wardrobe": "衣装",
      "progress.journey.equip": "装備",
      "progress.journey.equipped": "装備中",
      "progress.journey.equipping": "装備中…",
      "progress.journey.problem": "問題",
      "progress.journey.equipFailed": "その報酬を装備できなかったよ。",

      "progress.pets.stageLabel": "ペットのステージ",
      "progress.pets.inSkin": "{skin}の{pet}",
      "progress.pets.state.following": "ついてきてるよ",
      "progress.pets.state.itsLook": "今の見た目",
      "progress.pets.state.owned": "所持",
      "progress.pets.state.preview": "プレビュー",
      "progress.pets.awake": "目覚め中 · {time}",
      "progress.pets.asleep": "おやすみ中",
      "progress.pets.notAdoptedYet": "まだお迎えしてないよ",
      "progress.pets.powerAsleep": "パワーおやすみ中",
      "progress.pets.freeDay": "無料1日",
      "progress.pets.notAdopted": "未お迎え",
      "progress.pets.out": "同行中",
      "progress.pets.card.label": "{pet}：{power}。{status}",
      "progress.pets.card.labelOut": "{pet}：{power}。{status}。ついてきてるよ",
      "progress.pets.card.awake": "パワー目覚め中、残り{time}",
      "progress.pets.free": "無料",
      "progress.pets.trialHours": "{hours}時間",
      "progress.pets.trialLabel": "{pet}のパワーを{hours}時間無料で起こす",
      "progress.pets.plan.one": "{n}日",
      "progress.pets.plan.other": "{n}日",
      "progress.pets.planLabel": "{power}を{plan}、{price}コイン",
      "progress.pets.planTooLong": "パワーは最大{days}日先まで",
      "progress.pets.awakeLeft": "目覚め中 · 残り{time}",
      "progress.pets.asleepPlan": "おやすみ中：プランで起こしてね",
      "progress.pets.adoptAny": "{pet}をお迎え：どのプランでもOK",
      "progress.pets.adoptFree": "{pet}をお迎え：無料の1日かプランで",
      "progress.pets.powerLabel": "{pet}のパワー",
      "progress.pets.wakeGroup": "パワーを起こす",
      "progress.pets.fair":
        "パワーはBOT、ボス、スパイアで効くよ。対人戦ではペットはただの癒やし枠。パワーが眠ってもペットはずっとあなたのもの。スキンもずっとあなたのものだよ。",
      "progress.pets.power.mend": "いやし",
      "progress.pets.power.mend.text":
        "攻撃を受けたとき：10%の確率でHPを5%回復。",
      "progress.pets.power.thorns": "トゲ",
      "progress.pets.power.thorns.text":
        "攻撃を受けたとき：6%の確率で攻撃を防いで30%はね返す。",
      "progress.pets.power.guard": "ガード",
      "progress.pets.power.guard.text":
        "重い一撃（HPの10%以上）：30%の確率で半分に。",
      "progress.pets.loading": "ペットを呼んでるよ…",
      "progress.pets.unavailable.title": "ペットを開けないよ",
      "progress.pets.unavailable.text":
        "ペットには最新のデータベース更新が必要だよ。また後で試してね。",
      "progress.pets.retry": "もう一回",
      "progress.pets.group": "ペット",
      "progress.pets.skins": "{pet}のスキン",
      "progress.pets.ownedCount": "{have}/{total}所持",
      "progress.pets.foot.title": "ペット",
      "progress.pets.foot.note": "バトルでそばにいてくれる相棒。",
      "progress.pets.buy": "購入",
      "progress.pets.needMore": "あと{n}コイン必要",
      "progress.pets.testing": "テスト中：購入でコインは減らないよ",
      "progress.pets.skinForGood": "{pet}のスキン · ずっとあなたのもの",
      "progress.pets.earnCoins": "コインを稼ぐ",
      "progress.pets.wakePlan": "上のプランで{pet}を起こすと連れて行けるよ",
      "progress.pets.wakeFree": "上で{pet}を無料で起こすと連れて行けるよ",
      "progress.pets.following": "{pet}がついてきてるよ",
      "progress.pets.takeInto": "この見た目で{pet}をバトルに連れて行こう",
      "progress.pets.putAway": "しまう",
      "progress.pets.takeAlong": "連れて行く",
    },
    ko: {
      "progress.time.dh": "{d}일 {h}시간",
      "progress.time.hm": "{h}시간 {m}분",
      "progress.time.m": "{m}분",
      "progress.pets.time.dh": "{d}일 {h}시간",
      "progress.pets.time.hm": "{h}시간 {m}분",
      "progress.pets.time.m": "{m}분",

      "progress.coinChip.unlimited": "무제한",
      "progress.coinChip.coins": "코인",
      "progress.coinChip.title": "코인 무제한 · 구매해도 코인이 줄지 않아요",

      "progress.missions.title": "미션",
      "progress.missions.kicker": "일일 · {time} 후 새로 고침",
      "progress.missions.tier.easy": "쉬움",
      "progress.missions.tier.medium": "보통",
      "progress.missions.tier.hard": "어려움",
      "progress.missions.paid": "지급 완료",
      "progress.missions.swap": "솔로 미션으로 바꾸기: {mission}",
      "progress.missions.change": "이 미션 바꾸기: {mission}",
      "progress.missions.howTo": "달성 방법: {mission}",
      "progress.missions.saveNote":
        "매치나 레이드를 끝까지 마쳐야 진행도가 저장돼요. 솔로 테스트 모드는 인정되지 않아요.",
      "progress.missions.rowLabel":
        "{mission}: {target} 중 {n}. 달성 방법 보기",
      "progress.missions.progress": "{mission} 진행도",
      "progress.missions.withOthers": "함께하기",
      "progress.missions.streak": "연속",
      "progress.missions.streakDays.one": "{n}일",
      "progress.missions.streakDays.other": "{n}일",
      "progress.missions.streakLabel":
        "연속 보너스 +{bonus}까지 {days}일 중 {lit}일",
      "progress.missions.sum": "{count} 완료 · {total}개 모두: {price}",
      "progress.missions.sumAll": "{count} 완료 · {total}개 모두 지급 {price}",
      "progress.missions.changesLeft.one": "변경 {n}번 남음",
      "progress.missions.changesLeft.other": "변경 {n}번 남음",
      "progress.missions.caps":
        "오늘의 코인: 레이드 클리어 {raids}/{raidCap}번 지급, 플레이어 매치 {pvp}/{pvpCap}판 지급. 봇 매치도 미션에는 인정되지만, 코인은 빠른 매치에서 봇이 대신 들어올 때만 나와요(승리마다 +{win}).",
      "progress.missions.pay":
        "미션을 끝내는 순간 코인과 XP가 들어와요. 매일 {total}개를 모두 끝내면 {days}일째에 +{bonus}!",
      "progress.missions.payAllDone":
        "오늘 미션 올클리어, 최고예요! 미션을 끝내는 순간 코인과 XP가 들어와요. 매일 {total}개를 모두 끝내면 {days}일째에 +{bonus}!",
      "progress.missions.changes.one":
        "미션 무료 변경은 하루 {n}번이에요. 바꾸면 진행도가 초기화돼요.",
      "progress.missions.changes.other":
        "미션 무료 변경은 하루 {n}번이에요. 바꾸면 진행도가 초기화돼요.",
      "progress.missions.together":
        "함께하기 표시가 있는 미션은 친구가 필요해요. 혼자 할 수 있는 미션으로 바꿔 보세요.",
      "progress.missions.tapHint": "미션을 탭하면 달성 방법을 볼 수 있어요.",
      "progress.missions.empty.title": "아직 미션이 없어요",
      "progress.missions.empty.text":
        "서버의 첫 응답과 함께 오늘의 미션이 도착해요.",
      "progress.missions.loading.title": "미션 불러오는 중",
      "progress.missions.loading.text": "잠깐만요…",
      "progress.missions.problem.title": "미션을 열 수 없어요",
      "progress.missions.guest.title": "로그인하고 미션 받기",
      "progress.missions.guest.text":
        "로그인하면 코인을 주는 일일 미션 {n}개를 매일 받아요.",
      "progress.missions.ready": "새 미션 도착!",
      "progress.missions.failed": "잘 안 됐어요. 다시 해 볼까요?",

      "progress.gift.label": "매일 선물",
      "progress.gift.kicker": "매일 선물 · {days}일 중 {day}일째",
      "progress.gift.taken": "받음: {gift}",
      "progress.gift.tomorrow": "내일: {gift}",
      "progress.gift.today": "오늘: {gift}",
      "progress.gift.comeBack": "매일 오면 선물이 점점 커져요.",
      "progress.gift.calendar": "달력",
      "progress.gift.claim": "받기",

      "progress.mission.play-2": "매치 2판 플레이",
      "progress.mission.raid-1": "아무 레이드나 클리어",
      "progress.mission.skills-30": "스킬 30번 사용",
      "progress.mission.ults-3": "궁극기 3번 사용",
      "progress.mission.win-1": "매치 1판 승리",
      "progress.mission.raid-play-1": "레이드 1판 끝까지 하기 (승패 무관)",
      "progress.mission.minutes-10": "10분 플레이",
      "progress.mission.pvp-wins-2": "플레이어 상대로 2승",
      "progress.mission.daily-1": "Voltkit이나 Auralynx로 레이드 클리어",
      "progress.mission.revives-3": "레이드에서 아군 3명 부활 돕기",
      "progress.mission.earth-water": "Terradon이나 Tidefin으로 1승",
      "progress.mission.fire-light": "Cindrake나 Lumoth로 1승",
      "progress.mission.electric-aura": "Voltkit이나 Auralynx로 1승",
      "progress.mission.psychic-shadow": "Mystowl이나 Duskveil로 1승",
      "progress.mission.hard-bot": "어려움 봇 이기기",
      "progress.mission.bot-wins-3": "봇 상대로 3승",
      "progress.mission.raids-2": "레이드 2번 클리어",
      "progress.mission.raid-solo-1": "혼자서 레이드 클리어",
      "progress.mission.ults-8": "궁극기 8번 사용",
      "progress.mission.raid-party": "친구와 레이드 클리어",
      "progress.mission.raid-p3": "혼자서 레이드 2번 클리어",
      "progress.mission.raid-flawless": "아무도 안 쓰러지고 레이드 클리어",
      "progress.mission.teams-unharmed": "2v2에서 한 번도 안 쓰러지고 승리",
      "progress.mission.feat-1": "보스 업적 1개 달성",
      "progress.mission.pvp-wins-5": "플레이어 상대로 5승",
      "progress.mission.hard-bots-3": "어려움 봇 3번 이기기",
      "progress.mission.raids-3": "레이드 3번 클리어",
      "progress.mission.raid-solo-p2": "아무도 안 쓰러지고 레이드 2번 클리어",
      "progress.mission.minutes-30": "30분 플레이",
      "progress.mission.ffa-win": "난투전 1승",

      "progress.missionHelp.or": "{a} 또는 {b}",
      "progress.missionHelp.unknown":
        "끝까지 마친 매치나 레이드에서 이 카드의 목표를 달성하세요.",
      "progress.missionHelp.play":
        "봇이나 다른 플레이어와 매치를 끝까지 플레이하세요. 승패 상관없이 인정돼요. 봇 매치는 최소 시간이 없고, 플레이어 매치는 20초 이상이어야 해요. 레이드는 이 미션에 포함되지 않아요.",
      "progress.missionHelp.wins":
        "봇이나 다른 플레이어와의 매치에서 끝까지 싸워 이기세요. 봇 매치는 최소 시간이 없고, 플레이어 매치는 20초 이상이어야 해요. 레이드 클리어는 매치 승리로 치지 않아요.",
      "progress.missionHelp.pvp-wins":
        "봇이 없는 방에서 다른 플레이어와의 매치를 끝까지 이기세요. 매치는 20초 이상이어야 하고, 봇 상대 승리와 레이드 클리어는 인정되지 않아요.",
      "progress.missionHelp.skill-uses":
        "매치나 레이드에서 스킬 1–4를 사용하세요. 궁극기를 포함해 성공한 시전은 여러 판에 걸쳐 합산돼요. 기본 공격은 인정되지 않아요.",
      "progress.missionHelp.ults":
        "궁극기 게이지를 채운 뒤 매치나 레이드에서 스킬 4를 사용하세요. 목표에 닿을 때까지 여러 판에 걸쳐 반복하면 돼요. EX 스킬은 궁극기로 치지 않아요.",
      "progress.missionHelp.raid-clear":
        "보스 레이드를 골라 보스를 처치하세요. 솔로와 파티 클리어 모두 인정돼요. 패배는 인정되지 않아요.",
      "progress.missionHelp.raid-clear.as":
        "보스 레이드를 골라 {champions} 캐릭터로 보스를 처치하세요. 솔로와 파티 클리어 모두 인정돼요. 패배는 인정되지 않아요.",
      "progress.missionHelp.revives":
        "아군과 함께 레이드를 플레이하세요. 쓰러진 아군 가까이 서 있으면 부활 게이지가 차요. 다른 아군이 같이 도와도 내가 도운 부활은 모두 인정돼요. 솔로 자가 부활은 인정되지 않아요.",
      "progress.missionHelp.raid-peril3":
        "보스 레이드를 골라 보스를 처치하세요. 솔로나 파티 클리어 모두 인정돼요.",
      "progress.missionHelp.raid-flawless":
        "파티원 누구도 한 번도 쓰러지지 않고 레이드 보스를 처치하세요. 솔로로도 할 수 있어요. 피해를 입는 건 괜찮지만, 쓰러졌다가 부활해도 무결점 기록은 돌아오지 않아요.",
      "progress.missionHelp.feat":
        "그 보스의 특별 업적을 달성하면서 레이드에서 승리하세요. 아래 도전은 한 번의 플레이 안에 완료해야 해요.",
      "progress.missionHelp.hard-bot-win":
        "홈 화면에서 봇 난이도를 어려움으로 고른 뒤 AI 봇과 대전을 선택해 끝까지 이기세요. 끝난 매치는 시간과 상관없이 인정돼요. 쉬움과 보통 봇은 인정되지 않아요.",
      "progress.missionHelp.wins-with":
        "{champions} 캐릭터를 고른 뒤 봇이나 다른 플레이어와의 매치에서 이기세요. 봇 매치는 최소 시간이 없고, 플레이어 매치는 20초 이상이어야 해요. 레이드 클리어는 인정되지 않아요.",
      "progress.missionHelp.teams-unharmed":
        "2v2 팀 매치를 끝까지 이기되, 내 캐릭터가 어느 라운드에서도 쓰러지면 안 돼요. 팀원은 쓰러져도 괜찮아요. 봇 매치는 최소 시간이 없고, 플레이어 매치는 20초 이상이어야 해요.",
      "progress.missionHelp.bot-wins":
        "AI 봇과 대전을 선택해 아무 난이도에서나 매치를 끝까지 이기세요. 끝난 매치는 시간과 상관없이 인정돼요. 플레이어 상대 승리는 이 미션에 포함되지 않아요.",
      "progress.missionHelp.minutes":
        "매치나 레이드를 끝까지 플레이하세요. 끝난 판의 전투 시간이 짧은 판의 남은 초까지 합산되고, 진행도는 분 단위로 보여요. 메뉴에 있는 시간은 인정되지 않아요. 한 판에 목표를 채울 필요는 없어요.",
      "progress.missionHelp.raid-play":
        "보스를 처치하거나 패배 결과가 나올 때까지 레이드를 끝내세요. 패배는 20초 이상이어야 인정돼요. 중간에 나가면 인정되지 않아요.",
      "progress.missionHelp.raid-solo":
        "파티에 나 혼자인 상태로 보스 레이드를 시작해 보스를 처치하세요. 다른 플레이어와 함께 클리어하면 솔로로 치지 않아요.",
      "progress.missionHelp.raid-solo-p2":
        "파티에 나 혼자인 상태로 보스 레이드를 시작해 보스를 처치하세요.",
      "progress.missionHelp.raid-party":
        "보스 레이드 방을 만들고 친구 목록에서 한 명을 초대해 함께 보스를 처치하세요.",
      "progress.missionHelp.ffa-wins":
        "난투전을 골라 봇 없이 다른 플레이어와 싸워 끝까지 이기세요. 매치는 20초 이상이어야 해요. 1v1과 2v2 승리는 인정되지 않아요.",

      "progress.journey.title": "여정",
      "progress.journey.kicker": "시즌 · {season}",
      "progress.journey.sections": "여정 메뉴",
      "progress.journey.tab.season": "시즌",
      "progress.journey.tab.levels": "레벨",
      "progress.journey.tab.arcade": "주간 아케이드",
      "progress.journey.spark": "데일리 스파크",
      "progress.journey.spark.usedUp": "다 썼어요",
      "progress.journey.spark.left": "오늘 남은 ×2 · {time} 후 충전",
      "progress.journey.spark.spent": "오늘 몫 · {time} 후 충전",
      "progress.journey.ring.level": "레벨",
      "progress.journey.ring.label": "레벨 {level}, 다음까지 {percent}%",
      "progress.journey.tierCount": "티어 {tier} / {tiers}",
      "progress.journey.tierProgress": "시즌 티어 진행도",
      "progress.journey.allTiers": "{tiers}티어 모두 달성",
      "progress.journey.toTier": "티어 {next}까지 {into} / {need} XP",
      "progress.journey.endsIn": "{time} 후 종료",
      "progress.journey.nextAdventure": "다음 모험",
      "progress.journey.maxLevel": "최고 레벨",
      "progress.journey.playerLevelProgress": "플레이어 레벨 {level} 진행도",
      "progress.journey.nextMilestone": "다음 목표 · 레벨 {level} · {names}",
      "progress.journey.allMilestones":
        "모든 목표 달성! 시즌마다 새 보상이 계속 와요.",
      "progress.journey.tier.earned": "달성",
      "progress.journey.tier.next": "다음",
      "progress.journey.tier.coinsLabel": "티어 {tier}: {coins}코인, {state}",
      "progress.journey.tier.coins": "{coins}코인",
      "progress.journey.tier.itemLabel": "티어 {tier}: {name}, {state}",
      "progress.journey.slot.frame": "프레임",
      "progress.journey.slot.aura": "오라",
      "progress.journey.slot.skin": "컬러",
      "progress.journey.slot.victory": "피날레",
      "progress.journey.slot.entrance": "등장",
      "progress.journey.goal.paid": "지급 완료 · 시즌 XP +{xp}",
      "progress.journey.goal.xp": "시즌 XP +{xp}",
      "progress.journey.goal.play": "매치나 레이드 도전 5번 끝내기",
      "progress.journey.goal.skills": "스킬 50번 사용",
      "progress.journey.goal.raids": "레이드 2번 클리어",
      "progress.journey.goal.arcade": "주간 아케이드 매치 3판 끝내기",
      "progress.journey.titleName": "칭호: {title}",
      "progress.journey.level": "레벨 {level}",
      "progress.journey.levelRoad": "레벨 로드",
      "progress.journey.coinsEveryLevel": "레벨마다 +{coins}코인",
      "progress.journey.levelStep": "레벨 {level} → {next}",
      "progress.journey.max": "최고",
      "progress.journey.levelProgress": "레벨 {level} 진행도",
      "progress.journey.allLevelRewards": "레벨 보상을 모두 받았어요.",
      "progress.journey.seasonRoad": "시즌 로드",
      "progress.journey.seasonRoadNote":
        "{tiers}티어 · 코스튬 {cosmetics}개 · 티어마다 {coins}코인",
      "progress.journey.seasonRoadLabel": "시즌 로드, 티어 {tier}/{tiers}",
      "progress.journey.weeklyGoals": "주간 목표",
      "progress.journey.goalXpEach": "각 +{xp} XP",
      "progress.journey.resetsIn": "{time} 후 초기화",
      "progress.journey.seasonNote":
        "계정에서 얻은 XP는 모두 이번 시즌도 올려 줘요. 보상은 자동으로 들어오고, 얻은 코스튬은 계속 내 거예요. 돌아온 테마에서 겹친 코스튬은 100코인으로 바뀌어요.",
      "progress.journey.prize.earned": "✓ 달성",
      "progress.journey.prize.title": "칭호",
      "progress.journey.prize.reward": "보상",
      "progress.journey.milestonesTo": "레벨 {max}까지 목표 {n}개",
      "progress.journey.levelRewards": "레벨 보상",
      "progress.journey.howToEarn": "XP 얻는 법",
      "progress.journey.earn.xp":
        "PvP 매치 완료: 50 XP, 이기면 +25. AI 매치: 25 XP. 레이드 클리어: 위험도에 따라 100 / 150 / 200 XP. 레이드 도전은 도달한 페이즈마다 20 XP. 일일 미션은 +50 XP. 데일리 스파크: 매일 처음 얻는 {spark} XP는 두 배!",
      "progress.journey.earn.rules":
        "결과에는 20초 이상의 플레이와 참여가 필요해요. 연습과 중간에 나간 매치는 XP가 없어요. 보상은 자동으로 들어와요.",
      "progress.journey.levelsNote":
        "레벨마다 30코인, 레벨 50부터 {max}까지는 100코인. 목표를 달성하면 코스튬과 칭호를 받아요. 레벨은 전투 능력치를 바꾸지 않아요.",
      "progress.journey.arcade.kicker": "이번 주 아케이드",
      "progress.journey.arcade.motto.crown-chase": "왕관을 쫓아라",
      "progress.journey.arcade.motto.meteor-mayhem": "하늘을 조심해",
      "progress.journey.arcade.motto.ultimate-overload": "궁극기 풀파워",
      "progress.journey.arcade.crown-chase.text":
        "움직이는 언덕을 쫓아가세요. 아무도 없이 18초 버티거나, 상대편을 쓰러뜨리면 돼요.",
      "progress.journey.arcade.crown-chase.tip":
        "금색 원은 15초마다 움직여요. 먼저 도착해서 내 자리를 지키세요.",
      "progress.journey.arcade.meteor-mayhem.text":
        "별똥별 아래에서 싸워요. 떨어지기 전에 표시된 원이 알려 줘요.",
      "progress.journey.arcade.meteor-mayhem.tip":
        "빨간 원에서 벗어나세요. 운석은 모두에게 맞으니까 상대를 몰아붙이는 데 써 보세요.",
      "progress.journey.arcade.ultimate-overload.text":
        "궁극기가 네 배 빨리 차요. 에너지 오브와 짧은 라운드로 내내 꿀잼 긴장감!",
      "progress.journey.arcade.ultimate-overload.tip":
        "양쪽 다 궁극기가 쏟아져요. 큰 공격을 피할 대시는 아껴 두세요.",
      "progress.journey.arcade.move": "이제 내 차례",
      "progress.journey.arcade.way": "내 스타일대로",
      "progress.journey.arcade.wayText":
        "AI 상대에게 도전하거나, 비공개 1v1 코드를 공유하거나, 친구 셋과 2v2를 해요. 아케이드로 XP와 주간 목표 진행도를 얻어요. PvP 점수는 따로 계산돼요.",
      "progress.journey.arcade.footNote": "XP와 주간 목표 진행도 획득",
      "progress.journey.arcade.duel": "비공개 1v1",
      "progress.journey.arcade.teams": "비공개 2v2",
      "progress.journey.arcade.bot": "AI와 대전",
      "progress.journey.source.season": "시즌 티어 {tier}",
      "progress.journey.source.earlier": "지난 시즌",
      "progress.journey.preview.yourLevel": "내 레벨",
      "progress.journey.preview.seasonXp": "시즌 XP",
      "progress.journey.preview.howLevel":
        "레벨 {level}에 도달하세요. 매치, 레이드, 일일 미션 모두 XP를 줘요.",
      "progress.journey.preview.howSeason":
        "{season} 시즌 티어 {tier}에 도달하세요(시즌 XP {xp}).",
      "progress.journey.preview.howEarlier": "지난 시즌의 보상이에요.",
      "progress.journey.preview.levelKicker": "레벨 보상 · {source}",
      "progress.journey.preview.seasonKicker": "시즌 보상 · 티어 {tier}",
      "progress.journey.preview.seasonKickerOld": "시즌 보상 · {source}",
      "progress.journey.preview.whatItIs": "이게 뭐예요?",
      "progress.journey.preview.howToEarn": "얻는 법",
      "progress.journey.preview.titleWhat": "이름 아래에 다는 칭호",
      "progress.journey.preview.titleWhere": "다는 곳",
      "progress.journey.preview.titleWhereText": "얻으면 프로필에서",
      "progress.journey.state.wearing": "착용 중",
      "progress.journey.state.owned": "컬렉션에 있어요",
      "progress.journey.state.claimable": "달성 · 곧 도착",
      "progress.journey.state.earned": "획득",
      "progress.journey.state.locked": "잠김",
      "progress.journey.foot.pick": "보상을 골라서 구경해 보세요.",
      "progress.journey.foot.line": "{source} · {state}",
      "progress.journey.foot.arriving": "곧 도착",
      "progress.journey.foot.keepLevelling": "계속 레벨업!",
      "progress.journey.foot.seasonXp": "{source} · 시즌 XP {xp}",
      "progress.journey.wardrobe": "옷장",
      "progress.journey.equip": "장착",
      "progress.journey.equipped": "장착됨",
      "progress.journey.equipping": "장착 중…",
      "progress.journey.problem": "문제",
      "progress.journey.equipFailed": "이 보상을 장착하지 못했어요.",

      "progress.pets.stageLabel": "펫 무대",
      "progress.pets.inSkin": "{skin} {pet}",
      "progress.pets.state.following": "따라다니는 중",
      "progress.pets.state.itsLook": "지금 모습",
      "progress.pets.state.owned": "보유",
      "progress.pets.state.preview": "미리 보기",
      "progress.pets.awake": "깨어 있음 · {time}",
      "progress.pets.asleep": "쿨쿨 자는 중",
      "progress.pets.notAdoptedYet": "아직 입양 전",
      "progress.pets.powerAsleep": "능력 자는 중",
      "progress.pets.freeDay": "무료 1일",
      "progress.pets.notAdopted": "입양 전",
      "progress.pets.out": "동행 중",
      "progress.pets.card.label": "{pet}: {power}. {status}",
      "progress.pets.card.labelOut": "{pet}: {power}. {status}. 따라다니는 중",
      "progress.pets.card.awake": "능력 깨어 있음, {time} 남음",
      "progress.pets.free": "무료",
      "progress.pets.trialHours": "{hours}시간",
      "progress.pets.trialLabel": "{pet}의 능력을 {hours}시간 무료로 깨우기",
      "progress.pets.plan.one": "{n}일",
      "progress.pets.plan.other": "{n}일",
      "progress.pets.planLabel": "{power} {plan}, {price}코인",
      "progress.pets.planTooLong": "능력은 최대 {days}일까지 미리 살 수 있어요",
      "progress.pets.awakeLeft": "깨어 있음 · {time} 남음",
      "progress.pets.asleepPlan": "자는 중: 플랜으로 깨워 주세요",
      "progress.pets.adoptAny": "{pet} 입양: 아무 플랜이나",
      "progress.pets.adoptFree": "{pet} 입양: 무료 1일 또는 플랜",
      "progress.pets.powerLabel": "{pet}의 능력",
      "progress.pets.wakeGroup": "능력 깨우기",
      "progress.pets.fair":
        "능력은 봇, 보스, 스파이어에서 통해요. 사람과 싸울 때 펫은 그냥 귀여운 동행이에요. 능력이 잠들어도 펫은 계속 내 거고, 스킨도 영원히 내 거예요.",
      "progress.pets.power.mend": "치유",
      "progress.pets.power.mend.text": "공격받을 때: 10% 확률로 체력 5% 회복.",
      "progress.pets.power.thorns": "가시",
      "progress.pets.power.thorns.text":
        "공격받을 때: 6% 확률로 공격을 막고 30%를 되돌려줘요.",
      "progress.pets.power.guard": "가드",
      "progress.pets.power.guard.text":
        "강한 공격(체력의 10% 이상): 30% 확률로 절반으로 줄여요.",
      "progress.pets.loading": "펫을 부르는 중…",
      "progress.pets.unavailable.title": "펫을 열 수 없어요",
      "progress.pets.unavailable.text":
        "펫은 최신 데이터베이스 업데이트가 필요해요. 잠시 후 다시 해 보세요.",
      "progress.pets.retry": "다시 시도",
      "progress.pets.group": "펫",
      "progress.pets.skins": "{pet} 스킨",
      "progress.pets.ownedCount": "{have}/{total} 보유",
      "progress.pets.foot.title": "펫",
      "progress.pets.foot.note": "전투에서 곁을 지켜 주는 친구.",
      "progress.pets.buy": "구매",
      "progress.pets.needMore": "{n}코인이 더 필요해요",
      "progress.pets.testing": "테스트: 구매해도 코인이 줄지 않아요",
      "progress.pets.skinForGood": "{pet} 스킨 · 영원히 내 거",
      "progress.pets.earnCoins": "코인 벌기",
      "progress.pets.wakePlan":
        "{pet}: 위에서 플랜으로 깨우면 데려갈 수 있어요",
      "progress.pets.wakeFree": "{pet}: 위에서 무료로 깨우면 데려갈 수 있어요",
      "progress.pets.following": "{pet} 동행 중",
      "progress.pets.takeInto": "이 모습으로 {pet} 데리고 전투 가기",
      "progress.pets.putAway": "넣어 두기",
      "progress.pets.takeAlong": "데려가기",
    },
  },
);
