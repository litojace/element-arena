/**
 * Fawnfare drawn in a comic: the fight's pieces and poses (story/fawnfare/),
 * posed by the comic's data. `changed` is its coat, newborn to tuned.
 */
import type { AnimationState } from "../../../animation/controller";
import { addAtlas, paintStage } from "../../fawnfare/atlas";
import type { Expression } from "../../fawnfare/face";
import { ART_UNIT, paintFawnfare } from "../../fawnfare/fawnfare-rig";
import { GoingLine } from "../../fawnfare/going";
import { HEADBUTT_SECONDS, type FawnMove } from "../../fawnfare/poses";
import { everydayMood, type EverydayMood } from "./everyday-mood";
import { EasedMoves } from "./fawnfare-moves";
import { shutToTurn, type ComicRig, type RigMaker } from "./guest";
import { LastingNote } from "./lasting-note";
import { TriggeredMove } from "./triggered-move";

/** Px an art unit is painted at: it stands large in its panels. */
const PAINT = 2;
/** A champion's move as Fawnfare has it; any other, it stands. */
const MOVES: Partial<Record<AnimationState, FawnMove>> = {
  walk: "walk",
  run: "walk",
  sit: "rest",
  basic: "headbutt",
  hurt: "hide",
  // Its head up again, to see.
  wave: "peek",
  // Its nose held out to whoever sits with it.
  victory: "sniff",
  // Its own note: its head up, its throat full.
  skill0: "hum",
};
const FACES: Record<EverydayMood, Expression> = {
  normal: "calm",
  happy: "happy",
  hurt: "scared",
  dizzy: "curious",
  focus: "determined",
};

/** Paint its two coats, then make rigs of them. */
export async function prepareFawnfare(): Promise<RigMaker> {
  const coats = await Promise.all([
    paintStage("newborn", PAINT),
    paintStage("tuned", PAINT),
  ]);
  return (scene, depth): ComicRig => {
    for (const coat of coats) addAtlas(scene, coat);
    const layer = scene.add.graphics().setDepth(depth);
    /** Behind everybody in the panel. */
    const behind = scene.add.graphics().setDepth(-1);
    const move = new TriggeredMove();
    const moves = new EasedMoves();
    const goes = new GoingLine();
    const note = new LastingNote();
    return {
      trigger: (state, now, ms) => move.play(state, now, ms),
      render(
        { order, held, mood, asleep, changed, lids },
        x,
        y,
        now,
        scale,
        alpha,
      ) {
        const doing = move.at(now, held);
        // A headbutt it holds is one that landed: it stays leaning in.
        const landed = held === "basic" && !doing.k;
        // A blink shuts its eyes over whatever it holds.
        const blinks = doing.move === "blink";
        const own = landed
          ? "bump"
          : (MOVES[blinks ? held : doing.move] ?? "stand");
        const time = now / 1000;
        const from = moves.at(own, now);
        const unit = scale * ART_UNIT;
        const going = goes.step("newborn", x / unit, y / unit, time);
        for (const g of [layer, behind])
          g.setPosition(x, y).setScale(scale).setAlpha(alpha);
        const at = paintFawnfare(layer, {
          x: 0,
          y: 0,
          q: PAINT,
          stage: "newborn",
          turning: { to: "tuned", mix: changed },
          move: own,
          from: from && { ...from, t: time },
          t: own === "headbutt" ? doing.k * HEADBUTT_SECONDS : time,
          time,
          going,
          eyesShut: blinks || asleep || shutToTurn({ lids }),
          facing: order.facing,
          noShadow: true,
          // (Humming has its own face: nobody sings with its mouth shut.)
          ...(mood &&
            own !== "hum" && { expression: FACES[everydayMood(mood)] }),
        });
        layer.clear();
        behind.clear();
        if (landed && !from && at) note.draw(layer, behind, now, at);
      },
      destroy() {
        layer.destroy();
        behind.destroy();
      },
    };
  };
}
