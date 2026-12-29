/** Every tail that bends in every shared pose, alone on a ground line, for
 *  check-tails.mts. */
import { loadFonts, type FontUrls } from "./fonts";
import { paintArms } from "../props/arms";
import type { CharacterId } from "@arena/shared";
import { drawFigure } from "./figure";
import type { FigurePose } from "./figures";
import { newCanvas } from "./paint";
import type { Placed } from "./stage";
import { BODY_ART_IN_RIG, createStudio } from "./studio";
import { tailFaults, type Thing } from "./tail-faults";
import { TAILS, tailOf } from "./tail-poses";
import { createTails } from "./tails";

const CAST: readonly CharacterId[] = ["cindrake", "voltkit", "pyranda"];
const VIEWS = ["down", "left", "up"] as const;
const SIZE = 6,
  CUT = { w: 560, h: 640, foot: { x: 250, y: 540 } } as const;
/** How far out the bench ends, for a tail that hangs over it, in rig units. */
const EDGE = 15;

export async function measureTails(fonts: FontUrls) {
  await loadFonts(fonts);
  const studio = await createStudio(CAST),
    arms = await paintArms(),
    tails = await createTails(CAST),
    { c, figures } = studio,
    names = Object.keys(TAILS) as (keyof typeof TAILS)[],
    told: string[] = [];
  studio.tails = tails;
  const sheet = newCanvas(
    CUT.w * (names.length + 1),
    CUT.h * CAST.length * VIEWS.length,
  );
  sheet.c.fillStyle = "#cbb989";
  sheet.c.fillRect(0, 0, sheet.canvas.width, sheet.canvas.height);
  let t = 0;
  VIEWS.forEach((facing, v) => {
    const poseAt = (): FigurePose => ({
      ...{ facing, mood: "normal", mouth: "own", act: () => {} },
    });
    for (let i = 0; i < 12; i++) figures.draw((t += 1 / 30), poseAt);
    CAST.forEach((id, row) =>
      ([undefined, ...names] as const).forEach((name, column) => {
        const edge = name === "hangs" ? EDGE : undefined,
          p: Placed = {
            ...{ id, ...CUT.foot, tall: 85 * SIZE },
            tail: name && { ...tailOf(id, name, facing), edge },
          };
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, c.canvas.width, c.canvas.height);
        tails.drawn.length = 0;
        drawFigure(studio, arms, p);
        const x = column * CUT.w,
          y = (v * CAST.length + row) * CUT.h,
          to = sheet.c,
          ground = CUT.foot.y + 2.2 * SIZE,
          side = facing === "up" ? -1 : 1,
          ends = edge === undefined ? CUT.w : CUT.foot.x + edge * SIZE;
        to.fillStyle = "#a8946a";
        to.fillRect(side > 0 ? x : x + CUT.w - ends, y + ground, ends, 40);
        to.save();
        to.beginPath();
        to.rect(x, y, CUT.w, CUT.h);
        to.clip();
        // (From behind it goes the other way: more room there.)
        const shift = side > 0 ? 0 : CUT.w - 2 * CUT.foot.x;
        to.drawImage(c.canvas, x + shift, y);
        to.restore();
        to.fillStyle = "#222";
        to.font = "26px Archivo";
        to.fillText(`${id} ${facing}: ${name ?? "the game's"}`, x + 8, y + 30);
        for (const { rest, chain, ground, lit } of tails.drawn) {
          const faults = tailFaults(rest, chain, ground, [], lit);
          told.push(
            ...faults.map((fault) => `${id}, ${facing}, ${name}: ${fault}`),
          );
        }
      }),
    );
  });
  // What the check is for: each of these has to be found.
  const missed: string[] = [];
  const { rest } = tails.drawn[0],
    down = rest.map((it, i) => ({ ...it, x: i * 1.2, y: i * 1.2 })),
    box: Thing = { name: "a box", x: 30, y: -40, w: 40, h: 60 };
  for (const [what, found] of [
    ["the ground", tailFaults(rest, down, { under: 18 })],
    ["its root out", tailFaults(rest, rest, { under: 4 })],
    [
      "not as thick as it is drawn",
      tailFaults(
        rest,
        rest.map((it) => ({ ...it, half: it.half + 1 })),
      ),
    ],
    ["a box", tailFaults(rest, rest, undefined, [box])],
    [
      "feet",
      tailFaults(
        rest,
        rest.map((it) => ({ ...it, x: -it.x })),
      ),
    ],
    [
      "its light",
      tailFaults(
        rest,
        rest.map((it) => ({ ...it, x: it.x / 2 })),
        undefined,
        [],
        true,
      ),
    ],
    [
      "folded",
      tailFaults(
        rest,
        rest.map((it, i) => ({ ...it, heading: i < 20 ? it.heading : 170 })),
      ),
    ],
  ] as const)
    if (!found.some((fault) => fault.includes(what)))
      missed.push(`a tail with "${what}" is not found`);
  return {
    ...{ told, missed, unit: BODY_ART_IN_RIG },
    picture: sheet.canvas.toDataURL("image/jpeg", 0.9),
  };
}
