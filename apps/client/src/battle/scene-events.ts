/*
 * What a battle event shows (moved from arena-scene.ts): the cast and hit
 * effects, hazards, combo and pet-power words, the ultimate's moment and
 * callout, a court's surface kicking up, and a hit's feel. Each is one of
 * ArenaScene's methods, called as before (scene.effect(event) and so on),
 * and draws on that scene (`this`).
 */
import {
  $,
  abilityColor,
  audio,
  battlePerf,
  battleQuality,
  castDuration,
  castPredictor,
  comboWords,
  impacts,
  isTeams,
  netMeter,
  renderScale,
  teamOf,
} from "./scene-deps";
import {
  CHARACTERS,
  COMBOS,
  type Fighter,
  PET_POWERS,
  RULES,
  type Snapshot,
  ULT_SLOT,
  inHazard,
  layoutOf,
} from "../../../../packages/shared/src/index";
import { type CastAction } from "../cast-prediction";
import { KO_FEEL, hitFeel, hitStrength, rumble } from "../game-feel";
import { Ph } from "./arena-scene";
import { UltCallout } from "./ult-callout";
import { battleNumber } from "../battle-numbers";
import { canvasBody } from "../canvas-fonts";
import { fighterDepth, skillColorOf } from "./scene-draw";
import { fighterPack } from "../animation/pack-config";
import { roundOutcome } from "./round-outcome";
import { fightMoment } from "../perf/fight-moments";
import { kit } from "../phaser-runtime";
import { legendBlow, legendCast } from "./legend-fx";
import { eventMove } from "./owned-moves";
import { pushCamera } from "./camera-push";
import {
  flyingTo,
  onceThere,
  rideSlide,
  strikes,
  struckBody,
} from "./ride-slide";
import { myId, reducedMotion, state } from "../app/app-state";
import { hiddenFrom, showsHidden, whereSeen } from "./stealth";
import { thisScreen } from "./this-screen";
import { skillName } from "../skill-words";
import { t, translated } from "../i18n";
import { ultimateFeel, ultimateRole } from "../ultimate-moment";
import type { ArenaScene } from "./arena-scene";

/** Is this server event the echo of a cast or dash already shown? */
export function predictedEcho(
  this: ArenaScene,
  event: Snapshot["events"][number],
) {
  const now = performance.now();
  if (event.kind === "dash") {
    const shown = castPredictor.confirm("dash", now);
    this.noteLateEcho(false);
    return shown;
  }
  if (event.kind !== "cast" || !event.abilityId) return false;
  const me = state?.players.find((p) => p.id === myId);
  if (!me) return false;
  const c = CHARACTERS[me.character];
  const slot = c.skills.findIndex((a) => a.id === event.abilityId);
  if (slot < 0 && event.abilityId !== c.basic.id) return false;
  const shown = castPredictor.confirm(
    slot >= 0 ? (`skill${slot}` as CastAction) : "basic",
    now,
  );
  // How long a skill press waited for the server (basics aside).
  if (shown && slot >= 0 && castPredictor.lastWait !== undefined)
    netMeter.confirmed(castPredictor.lastWait);
  this.noteLateEcho(slot >= 0);
  return shown;
}

/** Shows an event. `landed`: its thrown fighter is there already. */
export function effect(
  this: ArenaScene,
  event: Snapshot["events"][number],
  landed = false,
) {
  // A hurled fighter's landing waits for the body to get there.
  const flying = landed
    ? undefined
    : flyingTo(this, event, state?.events ?? []);
  if (flying !== undefined) {
    onceThere(this, flying, event, () => this.effect(event, true));
    return;
  }
  // Effects pose only fighters whose art has loaded (readyRig); sounds,
  // impacts and the other fighters' poses play as usual meanwhile.
  // Somnara's correct steps and Nightmare are drawn with its arena's pieces.
  const deck = kit.noteCloudDeckEvent(event, state);
  if (
    event.kind === "raid-impact" &&
    this.courtRaid &&
    this.pillarRig &&
    event.raidRadius === kit.IMPACT_RADIUS &&
    event.color === 0xffd65b
  )
    // A pillar breaking: its ring is drawn with the pillars.
    this.pillarRig.impact(event.x, event.y, this.time.now, reducedMotion);
  else if (
    event.kind === "raid-impact" &&
    !deck &&
    // A mirror turning rings its own chime (raid-prismatail-atrium.ts).
    !kit.isMirrorTurnImpact(state?.raid, event)
  ) {
    const ring = this.add
      .circle(event.x, event.y, event.raidRadius ?? 90, event.color, 0.12)
      .setStrokeStyle(4, event.color, 0.9);
    this.tweens.add({
      targets: ring,
      alpha: 0,
      scale: reducedMotion ? 1 : 1.25,
      duration: 400,
      onComplete: () => ring.destroy(),
    });
  }

  // Your own cast or dash that was already shown on the key press (a
  // predicted cast) is not played a second time when the server confirms.
  const echo = event.owner === myId && this.predictedEcho(event);
  // Which frames were near a skill of yours or a hit on you (battle-perf).
  if (!echo) battlePerf.moment(fightMoment(event, myId));
  // Which sound, how loud and where: battle-sounds.ts.
  const listener = state?.players.find((p) => p.id === myId);
  audio.event(event, {
    me: myId,
    x: listener?.x,
    y: listener?.y,
    echo,
    raid: !!state?.raid,
    round: event.kind === "round" ? roundOutcome(state, myId) : undefined,
  });
  if (
    this.animationLive &&
    event.kind === "cast" &&
    event.owner &&
    event.abilityId &&
    !echo
  ) {
    const p = state?.players.find((p) => p.id === event.owner);
    if (p) {
      const c = CHARACTERS[p.character];
      const slot = c.skills.findIndex((a) => a.id === event.abilityId);
      // A Legendary's cast (skins/legend-touch.ts).
      if (slot >= 0 && slot < ULT_SLOT)
        legendCast(kit.fxFor(this), p, skillColorOf(p));
      if (slot >= 0 || event.abilityId === c.basic.id)
        this.readyRig(p)?.trigger(
          slot >= 0
            ? (`skill${slot}` as "skill0" | "skill1" | "skill2" | "skill3")
            : "basic",
          this.feelClock,
          castDuration(c, slot),
          event.id,
        );
    }
  }
  if (
    this.animationLive &&
    event.owner &&
    (event.kind === "dash" || event.kind === "jump" || event.kind === "land")
  ) {
    const p = state?.players.find((p) => p.id === event.owner);
    if (p)
      this.readyRig(p)?.trigger(
        event.kind,
        this.feelClock,
        event.kind === "dash"
          ? RULES.dashDuration * 1000
          : event.kind === "jump"
            ? RULES.jumpDuration * 1000
            : 130,
        event.id,
      );
  }
  const owner = state?.players.find((p) => p.id === event.owner);
  if (showsHidden(thisScreen(), event, owner)) return;
  const ability = event.abilityId
    ? eventMove(owner, event.abilityId)
    : undefined;
  const skinColor = owner ? skillColorOf(owner) : undefined;
  if (skinColor !== undefined) event = { ...event, color: skinColor };
  if (
    event.kind === "beam" &&
    ability &&
    event.tx !== undefined &&
    event.ty !== undefined
  )
    kit.playBeam(
      this,
      ability,
      event.x,
      event.y,
      event.tx,
      event.ty,
      event.color,
      reducedMotion,
    );
  // A blink's landing, a rush's contact, a tunnel surfacing, a storm bursting, a
  // seedling going off and a swap's landing play the move's impact effect.
  if (
    ability &&
    event.kind === "burst" &&
    [
      "blink",
      "rush",
      "tunnel",
      "cyclone",
      "seedling",
      "swap",
      "rewind",
      "pound",
      "clamp",
      "throw",
      "wave",
      "hunt",
      "lure",
      "leap",
      "garden",
      // Shell Up bursting open.
      "rest",
    ].includes(ability.kind)
  ) {
    kit.playImpact(this, ability, event.x, event.y, event.color, reducedMotion);
    // Halcyon Rewind: the dive back from where it left.
    if (
      ability.kind === "rewind" &&
      event.tx !== undefined &&
      event.ty !== undefined &&
      !reducedMotion
    )
      kit.playRewindDive(
        this,
        event.tx,
        event.ty,
        event.x,
        event.y,
        event.color,
      );
  }
  // Novas play on their burst event; every other move plays on cast.
  else if (ability && event.kind === "burst") {
    const combo = owner && COMBOS[owner.character];
    const shown =
      event.combo && combo?.radius
        ? { ...ability, radius: ability.radius * combo.radius }
        : ability;
    kit.playCast(this, shown, event.x, event.y, 0, event.color, reducedMotion);
  }
  if (event.kind === "hazard") this.hazardBurst(event);
  // Pangrove's plates break and grow back.
  if (event.kind === "burst" && !reducedMotion) {
    if (event.abilityId === "plate-break" || event.abilityId === "plate-grow")
      kit.plateFx(this, event.x, event.y, event.abilityId === "plate-grow");
  }
  if (event.combo && (event.kind === "burst" || event.kind === "hit"))
    this.comboText(event);
  // A pet's power went off: its pet hops, and its name pops up.
  if (event.kind === "pet" && event.power && event.owner)
    this.petPowerText(event);
  // An ultimate: the moment every ultimate shares (ultimate-moment.ts),
  // before its own art plays.
  if (
    event.kind === "cast" &&
    owner &&
    event.abilityId &&
    event.abilityId === CHARACTERS[owner.character].skills[ULT_SLOT]?.id
  )
    this.ultimateMoment(owner);
  // The first hit out of stealth, and a charge that drives into a wall.
  if (event.kind === "hit" && event.ambush)
    this.comboText(event, t("battle.float.ambush"));
  // A blinded fighter's basic attack (Ink Jet) misses.
  if (event.kind === "hit" && event.miss)
    this.comboText(event, t("battle.float.miss"));
  // Mochi Pound: which pound of the chain.
  if (event.kind === "burst" && event.step && event.step > 1)
    this.comboText(
      event,
      event.step >= 3 ? t("battle.float.pound") : `×${event.step}`,
    );
  if (event.kind === "burst" && event.slam) {
    this.comboText(event, t("battle.float.wallSlam"));
    if (!reducedMotion) pushCamera(this.cameras.main, 140, 0.004);
  }
  if (
    ability &&
    event.kind === "cast" &&
    ability.kind !== "nova" &&
    !(echo && event.abilityId && this.effectShown(event.abilityId))
  ) {
    const caster = event.owner;
    kit.playCast(
      this,
      ability,
      event.x,
      event.y,
      owner?.angle ?? 0,
      event.color,
      reducedMotion,
      // Where the caster is drawn now (smoothed, and predicted for you).
      caster
        ? whereSeen(
            () => {
              const p = state?.players.find((q) => q.id === caster);
              return !!p && hiddenFrom(thisScreen(), p);
            },
            () => this.positions.get(caster),
          )
        : undefined,
    );
  }
  // Your shot's blast may already have played when the drawn shot reached
  // its target (ImpactPrediction): the server's impact is the same one.
  if (
    ability &&
    event.kind === "impact" &&
    !(
      event.owner === myId &&
      impacts.confirm(event.abilityId, event.x, event.y, performance.now())
    )
  )
    kit.playImpact(this, ability, event.x, event.y, event.color, reducedMotion);
  if (event.kind === "hit" && event.target) this.feelHit(event);
  this.surfaceEffect(event);
  if (event.kind === "hit") {
    const body = strikes(event) ? struckBody(this, event) : undefined,
      { x, y } = body?.() ?? event;
    kit.playHit(
      this,
      ability?.element ?? "",
      x,
      y,
      skinColor ?? (ability && abilityColor.get(ability.id)) ?? event.color,
      reducedMotion,
      body,
    );
    // A Legendary's own pieces (skins/legend-touch.ts), where the body is.
    legendBlow(kit.fxFor(this), { ...event, x, y }, state?.players);
  }
  if (
    !reducedMotion &&
    (event.kind === "dash" || event.kind === "jump" || event.kind === "land")
  ) {
    const ring = this.add
      .circle(event.x, event.y, 22, event.color, 0.15)
      .setStrokeStyle(2, event.color, 0.7);
    this.tweens.add({
      targets: ring,
      scale: 2.2,
      alpha: 0,
      duration: 300,
      onComplete: () => ring.destroy(),
    });
  }
  // Damage, healing, ultimate charge and banked gems only: other events'
  // values are not numbers to show (battle-numbers.ts).
  const number = battleNumber(event);
  if (number) {
    const bank = number.kind === "bank",
      heal = number.kind !== "damage",
      energy = number.kind === "ult";
    const strength = hitStrength(event.value ?? 0, event.ko);
    const label = kit
      .addBattleText(
        this,
        event.x,
        event.y - 45,
        number.text,
        {
          fontFamily: canvasBody(),
          fontStyle: "bold",
          fontSize: heal
            ? "26px"
            : strength === "critical"
              ? "38px"
              : strength === "strong"
                ? "32px"
                : "26px",
          color: bank
            ? "#d8b4ff"
            : energy
              ? "#ffd166"
              : heal
                ? "#7dffb0"
                : strength === "critical"
                  ? "#ffd65b"
                  : "#eef2ff",
          stroke: "#0b1020",
          strokeThickness: 5,
        },
        renderScale(),
      )
      .setOrigin(0.5)
      .setDepth(45);
    if (strikes(event)) rideSlide(this, event, label);
    this.tweens.add({
      targets: label,
      y: reducedMotion ? event.y - 45 : event.y - 95,
      alpha: 0,
      duration: 650,
      onComplete: () => label.destroy(),
    });
  }
}

/** A hazard going off: a ring the size of its reach (dust for the wall). */
export function hazardBurst(
  this: ArenaScene,
  event: Snapshot["events"][number],
) {
  const hazard = layoutOf(state ?? {}).hazards.find(
    (h) => Math.hypot(h.x - event.x, h.y - event.y) < 2,
  );
  const radius = hazard?.radius ?? 90;
  // A sand band's gust draws itself (drawWind) and needs no burst.
  if (reducedMotion || hazard?.kind === "wind") return;
  const strip = hazard?.rect;
  if (strip) {
    // A rail zaps: its strip flashes white-hot and spreads a little.
    const flash = this.add
      .rectangle(
        strip.x + strip.w / 2,
        strip.y + strip.h / 2,
        strip.w + 12,
        strip.h + 12,
        0xffffff,
        0.55,
      )
      .setStrokeStyle(4, event.color, 0.95)
      .setDepth(5);
    // Two jagged arcs crackle along it.
    const bolt = this.add.graphics().setDepth(6);
    for (const [width, color, alpha] of [
      [7, event.color, 0.55],
      [2.5, 0xffffff, 0.95],
    ] as const)
      for (let arc = 0; arc < 2; arc++) {
        bolt.lineStyle(width, color, alpha).beginPath();
        const mid = strip.y + strip.h / 2;
        for (let x = strip.x, k = 0; x <= strip.x + strip.w; x += 24, k++) {
          // Fixed per zap (its id), so both strokes share one path.
          const n =
            Math.sin((event.id + arc * 7) * 12.9898 + k * 78.233) * 43758.5;
          const jag = (n - Math.floor(n)) * 2 - 1;
          const y = mid + (jag * strip.h) / 1.6;
          if (k === 0) bolt.moveTo(x, y);
          else bolt.lineTo(x, y);
        }
        bolt.strokePath();
      }
    this.tweens.add({
      targets: flash,
      scaleY: 2.4,
      alpha: 0,
      duration: 360,
      onComplete: () => flash.destroy(),
    });
    this.tweens.add({
      targets: bolt,
      alpha: 0,
      duration: 320,
      onComplete: () => bolt.destroy(),
    });
    const me = state?.players.find((p) => p.id === myId);
    if (me && hazard && inHazard(hazard, me.x, me.y, 60))
      pushCamera(this.cameras.main, 140, 0.004);
    return;
  }
  const ring = this.add
    .circle(event.x, event.y, radius * 0.4, event.color, 0.35)
    .setStrokeStyle(4, event.color, 0.9)
    .setDepth(5);
  this.tweens.add({
    targets: ring,
    scale: 2.6,
    alpha: 0,
    duration: 420,
    onComplete: () => ring.destroy(),
  });
  const me = state?.players.find((p) => p.id === myId);
  if (me && Math.hypot(me.x - event.x, me.y - event.y) < radius + 60)
    pushCamera(this.cameras.main, 140, 0.004);
}

/** "SOAKED!" over a combo payoff, at most once per fighter per moment. */
export function comboText(
  this: ArenaScene,
  event: Snapshot["events"][number],
  text?: string,
) {
  const key = `${event.source ?? event.owner}:${text ?? event.combo}`;
  const now = performance.now();
  if ((this.comboShown.get(key) ?? 0) > now) return;
  this.comboShown.set(key, now + 600);
  const label = kit
    .addBattleText(
      this,
      event.x,
      event.y - 75,
      text ?? comboWords(event.abilityId, event.combo!),
      {
        fontFamily: canvasBody(),
        fontStyle: "900",
        fontSize: "24px",
        color: "#ffe27a",
        stroke: "#3a1f00",
        strokeThickness: 5,
      },
      renderScale(),
    )
    .setOrigin(0.5)
    .setDepth(40);
  if (strikes(event)) rideSlide(this, event, label);
  if (reducedMotion) {
    this.time.delayedCall(800, () => label.destroy());
    return;
  }
  label.setScale(0.6);
  this.tweens.add({
    targets: label,
    scale: 1,
    duration: 140,
    ease: "Back.Out",
  });
  this.tweens.add({
    targets: label,
    y: event.y - 120,
    alpha: 0,
    delay: 450,
    duration: 500,
    onComplete: () => label.destroy(),
  });
}

/**
 * A pet's power went off (packages/shared/src/pets.ts): its pet hops and
 * glows, and the power's name pops over it in its colour, so the player
 * sees what saved them. Once per pet per 400 ms.
 */
export function petPowerText(
  this: ArenaScene,
  event: Snapshot["events"][number],
) {
  const power = event.power!,
    owner = event.owner!;
  const rule = PET_POWERS[power];
  if (!rule) return;
  const now = performance.now();
  const key = `pet:${owner}`;
  if ((this.comboShown.get(key) ?? 0) > now) return;
  this.comboShown.set(key, now + 400);
  const pet = this.pets.get(owner);
  pet?.proc(power, this.feelClock);
  const at = pet?.where() ?? { x: event.x, y: event.y };
  // Over the pet, leaning away from its champion, so the word never
  // covers the champion it saved.
  const champ = this.positions.get(owner);
  const lean = champ ? Math.sign(at.x - champ.x || -1) * 18 : 0;
  const color = kit.PET_POWER_COLORS[power];
  const css = `#${color.toString(16).padStart(6, "0")}`;
  const label = kit
    .addBattleText(
      this,
      at.x + lean,
      at.y - 58,
      t("battle.float.pet", {
        power: translated(
          `progress.pets.power.${power}`,
          rule.word,
        ).toUpperCase(),
      }),
      {
        fontFamily: canvasBody(),
        fontStyle: "900",
        fontSize: "22px",
        color: css,
        stroke: "#10142a",
        strokeThickness: 6,
      },
      renderScale(),
    )
    .setOrigin(0.5)
    .setDepth(46);
  if (reducedMotion) {
    this.time.delayedCall(900, () => label.destroy());
    return;
  }
  // A ring of its colour where the pet stands.
  const ring = this.add
    .circle(at.x, at.y - 12, 12, color, 0.18)
    .setStrokeStyle(3, color, 0.9)
    .setDepth(45);
  this.tweens.add({
    targets: ring,
    scale: 2.4,
    alpha: 0,
    duration: 420,
    ease: "Cubic.Out",
    onComplete: () => ring.destroy(),
  });
  label.setScale(0.3).setAngle(-8);
  this.tweens.add({
    targets: label,
    scale: 1,
    angle: 0,
    duration: 260,
    ease: "Back.Out",
  });
  this.tweens.add({
    targets: label,
    y: at.y - 92,
    alpha: 0,
    delay: 620,
    duration: 420,
    ease: "Cubic.In",
    onComplete: () => label.destroy(),
  });
}

/**
 * The moment every ultimate shares (ultimate-moment.ts): its name over
 * the caster, a colour flash, a harder shake, and for your own a punch of
 * the camera and a buzz. Nothing waits for it: the fight runs on.
 */
export function ultimateMoment(this: ArenaScene, owner: Fighter) {
  const ult = CHARACTERS[owner.character].skills[ULT_SLOT];
  const key = `ult:${owner.id}`;
  const now = performance.now();
  // The same cast seen twice (your prediction, then the server's).
  if (!ult || (this.comboShown.get(key) ?? 0) > now) return;
  this.comboShown.set(key, now + 1500);
  const me = state?.players.find((p) => p.id === myId);
  const role = ultimateRole(
    owner.id,
    myId,
    !!me && (isTeams() || !!state?.raid) && teamOf(me) === teamOf(owner),
  );
  const feel = ultimateFeel(
    role,
    reducedMotion,
    battleQuality.knobs().ultimateFlash,
  );
  const color = skillColorOf(owner) ?? CHARACTERS[owner.character].color;
  this.ultimateCallout(owner, skillName(ult), color);
  // Its own art's shake comes after and doesn't cut this one short.
  if (feel.shakeMs)
    pushCamera(this.cameras.main, feel.shakeMs, feel.shake, { strong: true });
  kit.fxFor(this).flash(color, feel.flashMs, feel.flash);
  rumble(feel.rumbleMs, feel.rumble);
  if (feel.zoom > 1) this.ultPunch = { at: now, feel };
}

/**
 * An ultimate's name over its caster, in the champion's colour: it
 * sweeps in, holds a beat and rises away in about a second. HTML over
 * the canvas, above the name plates (battle/ult-callout.ts), never over
 * the controls or the middle of the screen, and nothing waits for it.
 */
export function ultimateCallout(
  this: ArenaScene,
  owner: Fighter,
  name: string,
  color: number,
) {
  const pos = this.positions.get(owner.id) ?? { x: owner.x, y: owner.y };
  // Above the name plate and its health row, which it must not cover:
  // the plate's foot (as the plates are placed) plus the plate itself,
  // about 46 CSS px at any zoom, and half the word.
  const zoom = (this.aimView?.zoomY ?? 1) * (this.scale.zoom || 1);
  const plate = fighterPack(owner.character)?.kind === "layered" ? 68 : 90;
  const x = pos.x,
    y = pos.y - plate - 46 / Math.max(0.2, zoom) - 16;
  const callout = new UltCallout(
    $("game").parentElement!,
    name,
    color,
    Ph.Display.Color.IntegerToColor(color).darken(55).color,
    reducedMotion,
  );
  // Kept over the caster's spot and inside the view every frame: over a
  // caster at the court's edge it would be cut in half, the more as your
  // ultimate's punch narrows the view while it shows. It goes after its
  // time on the real clock (battle/ult-callout-board.ts).
  this.callouts.show(owner.id, {
    lifeMs: callout.lifeMs,
    place: () => {
      if (this.aimView) callout.place(x, y, this.aimView, this.scale);
    },
    remove: () => callout.remove(),
  });
}

/** On a painted court, hits, landings and dashes kick up its ground. */
export function surfaceEffect(
  this: ArenaScene,
  event: Snapshot["events"][number],
) {
  if (!this.activeCourt) return;
  let x = event.x,
    y = event.y;
  let kind: "hit" | "ko" | "land" | "dash";
  if (event.kind === "hit" && event.target) {
    const target = state?.players.find((p) => p.id === event.target);
    // Bosses are big; their hits don't need a puff at their feet.
    if (!target || target.raidBoss) return;
    // The puff is at its feet as drawn: a knockback is drawn as a shove
    // (shove.ts), so the server's spot, already pushed, would kick dust up
    // ahead of it.
    ({ x, y } = this.positions.get(target.id) ?? target);
    kind = event.ko ? "ko" : "hit";
  } else if (event.kind === "land") kind = "land";
  else if (event.kind === "dash") kind = "dash";
  else return;
  kit.surfaceBurst(
    this,
    this.activeCourt,
    x,
    y + 6,
    kind,
    fighterDepth(y) - 0.0001,
    reducedMotion,
    layoutOf(state ?? {}).hazards,
  );
}

/** Freeze, shake, flash and rumble for one hit, scaled by its size. */
export function feelHit(this: ArenaScene, event: Snapshot["events"][number]) {
  const role =
    event.target === myId
      ? "victim"
      : event.source === myId
        ? "attacker"
        : "spectator";
  const strength = hitStrength(event.value ?? 0, event.ko);
  const feel = hitFeel(
    event.combo && strength === "weak" ? "strong" : strength,
    role,
    reducedMotion,
    state?.phase === "playing",
  );
  const now = performance.now();
  // Burn ticks and other chip damage don't flash, or burning fighters strobe.
  if ((event.value ?? 0) >= 4)
    this.flashUntil.set(event.target!, now + feel.flashMs);
  if (feel.stopMs) this.stopUntil = Math.max(this.stopUntil, now + feel.stopMs);
  if (feel.shakeMs) {
    // The way the blow went: from whoever dealt it to whoever it hit.
    const from = state?.players.find((p) => p.id === event.source);
    pushCamera(this.cameras.main, feel.shakeMs, feel.shake, {
      strong: state?.phase !== "playing",
      ...(from ? { x: event.x - from.x, y: event.y - from.y } : {}),
    });
  }
  rumble(feel.rumbleMs, feel.rumble);
  if (event.ko && !reducedMotion && state?.phase !== "playing") {
    // Knockout: hold the moment and push the camera in, then ease back.
    this.koUntil = now + KO_FEEL.holdMs;
    if (!this.cameras.main.flashEffect.isRunning) {
      // Phaser captures the initial alpha when the effect starts.
      this.cameras.main.flashEffect.alpha = 0.12;
      this.cameras.main.flash(KO_FEEL.holdMs, 255, 214, 91);
    }
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: KO_FEEL.zoomMs,
      onUpdate: (tween) => {
        this.koZoom =
          1 + (KO_FEEL.zoom - 1) * Math.sin(tween.getValue()! * Math.PI);
      },
      onComplete: () => (this.koZoom = 1),
    });
  }
}
