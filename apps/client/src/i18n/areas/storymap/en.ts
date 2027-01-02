/**
 * The story mode's world map and World Notebook (story/world/): the
 * screen's masthead, the eight regions and their notes, the chapter's
 * card, its trail of stages and the Notebook's pages. The stage words the
 * results already have (story.stage.*, story.goal.*, story.result.*) are
 * not here: the map reads those. docs/localization.md: the voice.
 */
export const storymap = {
  "storymap.kicker": "Story",
  "storymap.title": "The Eighth Note",
  "storymap.tab.map": "Map",
  "storymap.tab.notebook": "Notebook",
  "storymap.tabs": "Map or Notebook",
  "storymap.toMap": "Back to the map",
  // The story's film again, a button in the masthead; then the wait for it.
  "storymap.film": "Intro",
  "storymap.film.again": "Watch the intro again",
  "storymap.film.opening": "Hold on, the film's starting…",

  // The eight regions (docs/story/02-chapters.md, "Region names").
  "storymap.region.1": "Stonewool Vale",
  "storymap.region.2": "Pearlwater Shallows",
  "storymap.region.3": "Inkwell Gardens",
  "storymap.region.4": "Dozy Heights",
  "storymap.region.5": "Prism Promenade",
  "storymap.region.6": "Candlewax Peaks",
  "storymap.region.7": "Coilworks",
  // Each Keeper's note: the second sign beside its colour.
  "storymap.note.1": "DO",
  "storymap.note.2": "RE",
  "storymap.note.3": "MI",
  "storymap.note.4": "FA",
  "storymap.note.5": "SOL",
  "storymap.note.6": "LA",
  "storymap.note.7": "TI",

  "storymap.chapter": "Chapter {n} · {element}",
  "storymap.leads": "With {names}",
  "storymap.stars": "Stars",
  "storymap.allStars": "All stars",
  "storymap.next": "Next up",
  "storymap.start": "Start",
  "storymap.continue": "Continue",
  "storymap.stages": "Stages",
  "storymap.done": "Chapter cleared. Go hunt the stars you missed.",
  "storymap.doneAll":
    "Chapter cleared, every star yours. Somebody should write a song.",
  "storymap.locked.after": "Clear chapter {n} to open it",
  "storymap.locked.soon": "Coming soon",
  // A comic's last page: the chapter that comes next.
  "storymap.nextChapter": "Next: Chapter {n} · {title}",
  "storymap.nextChapter.soon": "Chapter {n} · {title} · Coming soon",
  "storymap.nextFinale": "Next: the finale · The Eighth Note",
  "storymap.nextFinale.soon": "Finale · The Eighth Note · Coming soon",
  "storymap.locked.date": "Out {date}",
  "storymap.locked.update": "This chapter needs the new version",
  "storymap.closed": "Story Mode is taking a nap. Your stars are safe.",
  "storymap.offline":
    "Couldn't load your stars. Here's the map without them for now.",

  // A chapter's trail: its comic and its stages, in order.
  "storymap.comic": "Comic",
  "storymap.comic.line": "How it all starts. Grab a snack.",
  "storymap.comic.next": "What happened next. No fighting, just reading.",
  "storymap.comic.read": "Read",
  "storymap.comic.opening": "Hold on, your comic's opening…",
  "storymap.coming": "Hold on, almost there…",
  "storymap.kind.duel": "Duel",
  "storymap.kind.teams": "Team fight",
  "storymap.kind.ffa": "Free-for-all",
  "storymap.kind.waves": "Waves",
  "storymap.kind.elite": "Elite",
  "storymap.kind.keeper": "Keeper",
  "storymap.kind.medley": "Seven notes",
  "storymap.kind.first-tussle": "First tussle",
  "storymap.play": "Play",
  "storymap.locked.stage": "Clear the stage before it first",
  "storymap.goals": "Three stars",
  // The Encore: the same stage again, harder, once its three stars are won.
  "storymap.encore": "Encore",
  // Its button: half a small phone's card wide, so a short word.
  "storymap.encore.play": "Encore",
  "storymap.encore.opens": "3 stars open the Encore",
  "storymap.encore.won": "Encore · cleared",
  "storymap.encore.line": "Same stage, way harder. No coins, just glory.",
  "storymap.reward": "First clear",
  "storymap.reward.paid": "First clear · paid",

  // The World Notebook: one spread a region.
  "storymap.book.sofar": "So far",
  "storymap.book.stamp": "Chapter stamp",
  "storymap.book.stamp.earned": "Yours! Get every star to turn it gold.",
  "storymap.book.stamp.gold": "Yours. Shiny.",
  "storymap.book.stamp.todo": "Beat the Keeper to stamp this page",
  // The stamps on a player's card (story/chapter-stamp.ts), read aloud.
  "storymap.stamp.list": "Story stamps",
  "storymap.stamp.earned": "{region}: Keeper beaten",
  "storymap.stamp.gold": "{region}: every star",
  // The finale has no Keeper to beat.
  "storymap.book.stamp.todoFinale": "Finish the story to stamp this page",
  "storymap.book.chests": "Star chests",
  "storymap.book.chest": "{n} stars",
  "storymap.book.chest.got": "Opened",
  "storymap.book.comics": "Comics",
  // Friendship: the Notebook's block and the results sheet's card.
  "storymap.friend.title": "Friendship",
  "storymap.friend.pays": "3 hearts: Void Shards for them",
  "storymap.friend.hearts": "{name}: {n} of 3 hearts",
  "storymap.friend.stage": "Clear {stage}",
  "storymap.friend.stageIn": "Clear {stage} in chapter {n}",
  "storymap.friend.keeper": "Beat the Keeper",
  "storymap.friend.keeperIn": "Beat the Keeper of chapter {n}",
  "storymap.friend.as": "Beat any Keeper as {name}",
  "storymap.friend.later": "More in a later chapter",
  "storymap.friend.done": "Best friends. It's official.",
  "storymap.friend.up": "Friendship up",
  "storymap.friend.avatarRule":
    "{all} hearts from a champion in Story and it's yours.",
  "storymap.friend.avatarLocked":
    "{name} saves this one for friends: {n} of {all} hearts so far.",
  "storymap.book.empty":
    "Nothing here yet. Open this chapter to fill its pages.",

  "storymap.chest.label": "Star chest at {n} stars",
  "storymap.chest.opened": "Star chest at {n} stars, opened",
  "storymap.chest.ready": "Star chest at {n} stars, ready to open",
  "storymap.chest.count": "{n}/{of}",
  "storymap.chest.title": "{n}-star chest",
  "storymap.chest.toGo": "Stars to go: {n}",
  "storymap.chest.next":
    "It's yours! Clear any stage here to pop it open. Encores don't count.",
  "storymap.chest.got": "Opened. It's all yours.",
  "storymap.chest.holds": "Inside",
  "storymap.chest.opening": "Chest opened\n{n}\u00a0stars",
  "storymap.prize.see": "See {name}",
  "storymap.prize.how": "How to get it",
  "storymap.prize.howStage": "Clear {stage} for the first time",
  "storymap.prize.howChest": "Win {n} stars in this chapter",
  "storymap.prize.yours": "Yours",
  "storymap.prize.notYet": "Not yours yet",
  "storymap.prize.only": "Where else",
  "storymap.prize.onlyLine": "Nowhere. Story mode only, so wear it loud.",
  "storymap.prize.what": "What it is",
};
