/** In the page: the poses that need what they are done to, a lid, a pole or a
 *  box, as the film's own places draw them, on plain paper. For
 *  pose-page.ts. */
import type { CharacterId } from "@arena/shared";
import type { Arms } from "./props/arms";
import { drawFigure } from "./engine/figure";
import { heightAt } from "./engine/set-treehouse";
import type { Placed } from "./engine/stage";
import type { Studio } from "./engine/studio";
import type { FigurePose } from "./engine/figures";
import { wakingCast } from "./episodes/ep1/nine-stage";
import { dozes } from "./episodes/ep1/voltkit-asleep";
import type { Shown } from "./pose-page";
import { drawBoxOnHead } from "./props/box-on-head";
import { onCrown } from "./props/on-crown";
import { CLINGS, paintCling } from "./props/cling";
import { BOX_AT, paintFurniture, POLE } from "./props/furniture";
import { HUSHES, LISTENS } from "./props/lid-poses";
import { overTheLid, type OverTheLid } from "./props/over-the-lid";

export type PoseScene =
  "offers" | "earOnLid" | "hush" | "clings" | "boxOnHead" | "raps";
/** The room's units, as in places/treehouse.ts. */
const FEET = 578;
const WHERE: Record<Exclude<PoseScene, "offers">, { x: number; y: number }> = {
  earOnLid: { x: 600, y: FEET },
  hush: { x: 600, y: FEET },
  clings: { x: 712, y: POLE.y },
  boxOnHead: { x: 600, y: FEET },
  raps: { x: 508.6, y: 563 },
};
/** As in the shot (nine-stage.ts), before a word is said. */
const [NOSES, OFFERS] = (["voltkit", "pyranda"] as const).map((id) => {
  const { holds: _, ...placed } = wakingCast(0).find((it) => it.id === id)!;
  return placed;
});
/** The left top corner of what the sheet shows of the room, and its width. */
const VIEWS: Record<PoseScene, { x: number; y: number; wide: number }> = {
  offers: { x: NOSES.x - 85, y: NOSES.y - 200, wide: 300 },
  earOnLid: { x: 490, y: 362, wide: 240 },
  hush: { x: 490, y: 362, wide: 240 },
  clings: { x: 610, y: POLE.y - 34, wide: 210 },
  boxOnHead: { x: 440, y: 345, wide: 320 },
  raps: { x: 420, y: 402, wide: 244 },
};
/** What the other one in the picture does. */
const FRIEND: FigurePose = {
  facing: "right",
  mood: "normal",
  mouth: "small",
  empty: true,
  act(s) {
    dozes(s, 0, 0.35);
    s.shut(1);
  },
};
const STILL = { hop: 0, tip: 0, lid: 0 } as const;

export async function paintPoseScenes(studio: Studio) {
  const [cling, { pole }, box] = await Promise.all([
    paintCling(),
    paintFurniture(),
    studio.box(10),
  ]);
  const lid = overTheLid();
  const boxAt = (x: number, y: number, tip = 0) =>
    studio.drawBox(box, x, y, { ...STILL, tip });
  const drawn: Record<PoseScene, (p: Placed, arms: Arms) => void> = {
    offers(p, arms) {
      drawFigure(studio, arms, NOSES);
      drawFigure(studio, arms, p);
    },
    earOnLid: (p) => overLid(p, LISTENS),
    hush: (p) => overLid(p, HUSHES),
    clings: (p) => cling.draw(studio, p, CLINGS, 0, pole),
    boxOnHead(p, arms) {
      drawFigure(studio, arms, p);
      const { x, y } = onCrown(p);
      drawBoxOnHead(studio, p, (how) => studio.drawBox(box, x, y, STILL, how));
    },
    raps(p, arms) {
      boxAt(BOX_AT.x, BOX_AT.y);
      drawFigure(studio, arms, p);
    },
  };
  function overLid(p: Placed, at: OverTheLid) {
    lid.behind(studio, p, at);
    boxAt(at.box, BOX_AT.y);
    lid.before(studio, p, at);
  }
  return {
    /** How the others stand meanwhile, if they are in it. */
    friend: (scene: PoseScene | undefined, id: CharacterId) =>
      scene === "offers" && id === NOSES.id ? FRIEND : undefined,
    placed({ id, scene, arms }: Shown): Placed {
      if (scene === "offers") return OFFERS;
      const at = WHERE[scene!];
      return { id, ...at, tall: heightAt(FEET), arms };
    },
    draw(
      scene: PoseScene,
      p: Placed,
      arms: Arms,
      cut: { x: number; y: number; width: number },
    ) {
      const { c } = studio,
        { x, y, wide } = VIEWS[scene],
        k = cut.width / wide;
      c.save();
      c.setTransform(k, 0, 0, k, cut.x - x * k, cut.y - y * k);
      drawn[scene](p, arms);
      c.restore();
    },
  };
}
