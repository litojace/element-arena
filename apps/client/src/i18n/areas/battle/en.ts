/**
 * The battle's leftover words: what pops up over the fighters (main.ts's
 * floating combat words, drawn on the canvas once per pop), the touch
 * controls (touch-controls.ts), the battle dock (battle-dock.ts), the
 * result screen's fighter picker (fighter-picker.ts), the raid controls
 * over the court (somnara-controls.ts, storm-twins-controls.ts,
 * prismatail-controls.ts) and How to play's battle pictures
 * (illustrated-help.ts). Keys start with "battle.".
 * docs/localization.md: the voice of each language.
 *
 * Floating words are short and loud, in capitals where the language has
 * them. They are made once when the word pops, never per frame.
 */
export const battle = {
  "battle.float.gems.one": "+{n} GEM BANKED",
  "battle.float.gems.other": "+{n} GEMS BANKED",
  "battle.float.ult": "+{n}% ULT",
  "battle.float.combo": "{name} COMBO!",
  "battle.float.ex": "EX {name}!",
  "battle.float.reaped": "REAPED COMBO!",
  "battle.float.ambush": "AMBUSH!",
  "battle.float.miss": "MISS",
  "battle.float.pound": "POUND!",
  "battle.float.wallSlam": "WALL SLAM!",
  "battle.float.pet": "{power}!",

  "battle.hud.skillTitle": "{name}: {text}",

  "battle.touch.fullscreen.enter": "Enter fullscreen ⛶",
  "battle.touch.fullscreen.exit": "Exit fullscreen ⛶",
  "battle.touch.fullscreen.toggle": "Toggle fullscreen",
  "battle.touch.settings": "Mobile controls ⚙",
  "battle.touch.settings.label": "Mobile controls settings",
  "battle.touch.aimNote": "Aim follows opponent",
  "battle.touch.rotate": "Turn your phone sideways for the full arena",
  "battle.touch.joystick": "Movement joystick",
  "battle.touch.target.none": "Target: no enemy on screen",
  "battle.touch.target.next": "Target: next enemy on screen",
  "battle.touch.on": "Touch controls: ON",
  "battle.touch.off": "Touch controls: OFF",
  "battle.touch.noFullscreen":
    "Use Add to Home Screen for standalone play. This browser does not support fullscreen.",
  "battle.touch.fullscreenFailed":
    "Fullscreen is unavailable here. Touch controls still work in the browser.",
  "battle.touch.ultReady": "{name} · ultimate ready",
  "battle.touch.charging": "{name} · charging {meter}",
  "battle.touch.chargingEx": "{name} · charging {meter} · tap to arm EX",
  "battle.touch.cooling": "{name} · {seconds} seconds",

  "battle.dock.label": "Battle options",

  "battle.picker.last": "{name}, played last",
  "battle.picker.rematch": "Rematch with {name}",
  "battle.picker.note": "Pick one and the rematch starts with it.",

  "battle.prism.turn": "Turn mirror",
  "battle.prism.turn.title": "Attack the nearby mirror to rotate it 45°",
  "battle.prism.away": "Look away",
  "battle.prism.away.title": "Hold to aim away from Prismell during Glare",

  "battle.twins.group": "Choose which twin to aim at",
  "battle.twins.target": "Target {name}",
  "battle.twins.target.title":
    "Aim at {name}. Tap again for automatic targeting.",
  "battle.twins.defeated": "DEFEATED",
  "battle.twins.down": "DOWN",
  "battle.twins.revives": "REVIVES IN {seconds}s",
  "battle.twins.exposed": "CORE EXPOSED",
  "battle.twins.health": "{name} health",
  "battle.twins.stagger": "{name} stagger",

  "battle.dream.tide": "Awake pad: call it",
  "battle.dream.lucid": "Lucid hint",
  "battle.dream.revealed": "Revealed dream",
  "battle.dream.half": "Your half",
  "battle.dream.yours": "Your dream",
  "battle.dream.backwards": "Read right to left: {runes}",
  "battle.dream.backwards.title": "Read right to left",
  "battle.dream.hidden": "hidden",
  "battle.dream.seconds": "{seconds} seconds remaining",
  "battle.dream.call": "call",
  "battle.dream.callGroup": "Call a rune to your team",
  "battle.dream.callRune": "Call {rune} ({n})",
  "battle.dream.rune.circle": "Circle",
  "battle.dream.rune.star": "Star",
  "battle.dream.rune.moon": "Moon",
  "battle.dream.rune.wave": "Wave",

  "battle.guide.ultReady": "ULT READY",
  "battle.guide.meter": "⅓ METER",
  "battle.guide.hp": "+{n}% HP",
  "battle.guide.energy": "+{n} ENERGY",
  "battle.guide.lastMinute": "LAST MINUTE",
  "battle.guide.ranks": "NEWBIE → LEGENDARY",
  // Rite cards: the kind of change, beside the tier.
  "battle.rite.effect.transform": "New move",
  "battle.rite.effect.status": "New effect",
  "battle.rite.effect.damage": "Damage",
  "battle.rite.effect.cooldown": "Cooldown",
  "battle.rite.effect.area": "Area",
  "battle.rite.effect.reach": "Reach & speed",
  "battle.rite.effect.duration": "Lasts longer",
  "battle.rite.effect.count": "More shots",
  "battle.rite.effect.cast": "Faster cast",
  "battle.rite.effect.heal": "Healing",
  "battle.rite.effect.knockback": "Knockback",
  "battle.rite.effect.combo": "Combo bonus",
  // Want fullscreen? (fullscreen-help.ts); the labels are the browser's own.
  "battle.fullscreen.title": "Want fullscreen?",
  "battle.fullscreen.intro":
    "Add TussleTails to your home screen. It then opens like an app, with no address bar or browser buttons taking up space, and starts faster next time.",
  "battle.fullscreen.oneTap": "Your browser can do it in one tap:",
  "battle.fullscreen.iphoneNote":
    "iPhone browsers only hide their bars for home-screen apps, so this is the way to get fullscreen there.",
  "battle.fullscreen.freeNote":
    "It is free and takes no extra setup. Online battles still need an internet connection.",
  "battle.fullscreen.already": "You are already fullscreen",
  "battle.fullscreen.already.phone":
    "TussleTails is running from your home screen, so there are no browser bars in the way. Turn your phone sideways for the best view.",
  "battle.fullscreen.already.ipad":
    "TussleTails is running from your home screen, so there are no browser bars in the way. Turn your iPad sideways for the best view.",
  "battle.fullscreen.ipadNote":
    "The clock and battery along the top belong to iPadOS, which keeps them on screen for home-screen apps; a web game cannot hide them. If the game opens in a window, use its window buttons (top left) to make it full screen.",
  "battle.fullscreen.openIn": "Open this page in {browser}.",
  "battle.fullscreen.apple.share":
    "Tap {share} (the square with an arrow; on newer iOS it may be under the {more} button).",
  "battle.fullscreen.apple.add": "Choose {add}, then {confirm}.",
  "battle.fullscreen.openHome":
    "Open {game} from your home screen and turn your phone sideways.",
  "battle.fullscreen.android.menu": "Tap the {menu} menu in the top corner.",
  "battle.fullscreen.android.install": "Choose {install} (or {add}).",
  "battle.fullscreen.desktop.install":
    "In Chrome or Edge, click the {install} icon at the right end of the address bar.",
  "battle.fullscreen.desktop.f11":
    "Or press {key} ({macKey} on Mac) to make the browser fullscreen.",
  "battle.fullscreen.label.share": "Share",
  "battle.fullscreen.label.addHome": "Add to Home Screen",
  "battle.fullscreen.label.add": "Add",
  "battle.fullscreen.label.installApp": "Install app",
  "battle.fullscreen.label.addHomeAndroid": "Add to Home screen",
  "battle.fullscreen.label.install": "install",
  "battle.fullscreen.button.install": "Add to home screen",
  "battle.fullscreen.button.now": "Fullscreen for now",
  // A countdown in a sentence ("Next round in {seconds}").
  "battle.seconds.one": "{n} second",
  "battle.seconds.other": "{n} seconds",
};
