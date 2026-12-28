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
    "This browser can't go fullscreen. Add the game to your Home Screen to play it full size.",
  "battle.touch.fullscreenFailed":
    "Fullscreen isn't available here, but touch controls still work in the browser.",
  "battle.touch.ultReady": "{name} · ultimate ready",
  "battle.touch.charging": "{name} · charging {meter}",
  "battle.touch.chargingEx": "{name} · charging {meter} · tap to arm EX",
  "battle.touch.cooling": "{name} · {seconds} seconds",

  "battle.dock.label": "Battle options",

  "battle.picker.last": "{name}, played last",
  "battle.picker.rematch": "Rematch with {name}",
  "battle.picker.note": "Pick one to run it back with.",

  "battle.prism.turn": "Turn mirror",
  "battle.prism.turn.title":
    "Turn the nearby mirror 45°. Attacks don't move it.",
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
  // A countdown in a sentence ("Next round in {seconds}").
  "battle.seconds.one": "{n} second",
  "battle.seconds.other": "{n} seconds",
  // Over your own fighter in a match (player-nameplate.ts).
  "battle.nameplate.you": "{name} · YOU",
  // Solo test's target, by its id (battle/fighter-name.ts).
  "battle.target": "Training target",
};
