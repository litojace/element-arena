/** The camp by night and by morning, and who looks down on it. */
import {
  alive,
  asleep,
  blinks,
  effort,
  seated,
  speaking,
  type Speaks,
} from "../../engine/acting";
import { FRAME } from "../../engine/camera";
import type { FigurePose } from "../../engine/figures";
import type { Rgb } from "../../engine/light";
import { playedBy } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm, ScenePicture } from "../../engine/stage";
import { bump, ease, mix } from "../../engine/time";
import { drawBranch, paintNearPines } from "../../places/near-pines";
import { openWoods } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { paintCampfire } from "../../props/campfire";
import { drawWatcher, type Smear } from "../../props/ink-eye";
import { NINE } from "./night-and-nine";

const FIRE = { x: 1722, y: 760 } as const;
const BOX = { x: 1813, y: 832 } as const;
const isMorning = (t: number) => t >= NINE.morning;

/** Only the two of them are in the picture: not a nose of the third. */
const isTwoShot = (t: number) => isMorning(t) && t < NINE.toNine;

const placedAt = (t: number): Placed[] => [
  { id: "voltkit", x: 1742, y: 716, tall: tallAt(712), shadow: true },
  { id: "pyranda", x: 1615, y: 746, tall: tallAt(728), shadow: true },
  {
    id: "mossloth",
    x: isTwoShot(t) ? 1925 : 1896,
    y: 746,
    tall: tallAt(728),
    shadow: true,
  },
];
function voltkit(t: number, speaks: Speaks): FigurePose {
  const woken = ease(t, NINE.wakes + 0.05, NINE.wakes + 0.35);
  return {
    facing: "down",
    mood: "normal",
    mouth: speaks(t, "voltkit") ?? (t > NINE.toNine ? "eek" : "shut"),
    act(s) {
      if (!isMorning(t) || t < NINE.wakes) return asleep(s, "voltkit", t, 1.3);
      seated(s, "voltkit");
      alive(s, t, 3, 1);
      // Half awake: one ear, then the other, then the box.
      s.p.head.y += 3 * (1 - woken);
      s.p.ears.rotation = 0.1 * (1 - woken) + 0.05 * Math.sin(t * 5);
      s.p.head.rotation +=
        -0.12 * bump(t, 16.4, 17.5) + 0.12 * bump(t, 17.4, 18.8);
      const shrugs = ease(t, 16.6, 17) * (1 - ease(t, 20.2, 20.8));
      s.p.armL.rotation += 0.75 * shrugs;
      s.p.armR.rotation -= 0.75 * shrugs;
      s.shut(Math.max(1 - woken, blinks(t, [12.3, 13.1, 17.2, 19.4, 22])));
    },
  };
}
function pyranda(t: number, speaks: Speaks): FigurePose {
  if (!isMorning(t))
    return {
      facing: "right",
      mood: "normal",
      mouth: "own",
      act: (s) => asleep(s, "pyranda", t, 1.5),
    };
  const asks = t < NINE.wakes;
  return {
    facing: "right",
    mood: "normal",
    mouth: speaks(t, "pyranda") ?? (asks ? "shut" : "own"),
    act(s) {
      seated(s, "pyranda");
      alive(s, t, 3.2, 0.8);
      const says = effort(speaks, t, "pyranda");
      s.p.head.y -= 0.8 * says;
      s.p.ears.rotation = 0.04 * Math.sin(t * 2.4) + (asks ? 0.08 : 0);
      s.p.tail.rotation += 0.05 * Math.sin(t * 1.7);
      s.p.head.rotation += 0.1 * bump(t, 16.3, 17.4) - 0.04;
      s.p.armL.rotation -= 0.35 * ease(t, 17.4, 17.9);
      s.shut(blinks(t, [8.9, 10.6, 17.1, 19.9, 22.8]));
    },
  };
}
const mossloth = (t: number): FigurePose => ({
  facing: "left",
  mood: "normal",
  mouth: "own",
  act(s) {
    if (!isMorning(t)) return asleep(s, "mossloth", t, 0.9);
    seated(s, "mossloth");
    alive(s, t, 1.3, 1);
    s.p.head.rotation += 0.05 * bump(t, 17, 18.8);
    s.shut(blinks(t, [16.7, 19.2, 22.4], 0.42));
  },
});

const DUSK: Rgb = [0.3, 0.29, 0.5],
  NIGHT: Rgb = [0.13, 0.16, 0.34],
  MORNING: Rgb = [0.97, 0.95, 0.93];
/** The watcher, up on the branch, in frame pixels. */
const SMEAR: Smear = {
  x: 690,
  y: 330,
  eye: 118,
  arms: [
    { root: [560, 400], bend: [450, 570], tip: [520, 605], thick: 34, curl: 1 },
    { root: [480, 340], bend: [250, 430], tip: [170, 620], thick: 32, curl: 1 },
    { root: [520, 380], bend: [340, 570], tip: [350, 620], thick: 28, curl: 1 },
    {
      root: [820, 400],
      bend: [880, 570],
      tip: [830, 610],
      thick: 34,
      curl: -1,
    },
    {
      root: [880, 360],
      bend: [980, 530],
      tip: [955, 645],
      thick: 30,
      curl: -1,
    },
    { root: [500, 300], bend: [280, 270], tip: [110, 410], thick: 30, curl: 1 },
    {
      root: [680, 430],
      bend: [668, 520],
      tip: [640, 640],
      thick: 26,
      curl: -1,
    },
    {
      root: [850, 310],
      bend: [960, 340],
      tip: [955, 560],
      thick: 26,
      curl: -1,
    },
  ],
};

export const nightAndNineFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open(studio): Promise<ScenePicture> {
    const fire = await paintCampfire();
    const near = paintNearPines();
    const camp = await openWoods(studio, script, {
      land: "camp",
      boxNumber: (t) => (isMorning(t) ? 9 : 10),
      placedAt,
      poseAt: playedBy(
        script.name,
        { voltkit, pyranda, mossloth },
        speaking(script),
      ),
      boxAt: () => ({ ...BOX, hop: 0, tip: 0, lid: 0 }),
      things: (t) => [
        {
          y: BOX.y - 0.5,
          draw: () => studio.boxShadow(BOX.x, BOX.y),
        },
        {
          y: FIRE.y,
          draw: (c) =>
            fire(
              c,
              t,
              FIRE.x,
              FIRE.y,
              isMorning(t) ? 0 : 0.9 - 0.5 * ease(t, 3.5, 7),
            ),
        },
      ],
      sprigAt: () => ({ who: "mossloth", view: "left", shown: 1 }),
      lightAt(t) {
        if (isMorning(t)) return { night: MORNING, lights: [] };
        const late = ease(t, 0, 4);
        return {
          night: DUSK.map((v, i) => mix(v, NIGHT[i], late)) as unknown as Rgb,
          lights: [
            {
              x: FIRE.x + 10,
              y: FIRE.y - 50,
              reach: 330,
              flat: 0.8,
              color: [1, 0.68, 0.36],
              power:
                (0.98 - 0.42 * ease(t, 3.5, 7)) *
                (0.97 + 0.03 * Math.sin(t * 5.1)),
            },
          ],
        };
      },
    });
    return {
      poseAt: (t, id) => camp.poseAt(Math.min(t, NINE.freeze), id),
      draw(time) {
        // Everything stops, mid-breath.
        const t = Math.min(time, NINE.freeze);
        camp.draw(t);
        const { c } = studio;
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        const black =
          t < NINE.morning
            ? ease(t, NINE.dark, NINE.morning - 0.1)
            : 1 - ease(t, NINE.morning, NINE.morning + 0.3);
        if (black > 0) {
          c.fillStyle = `rgba(6,6,14,${black})`;
          c.fillRect(0, 0, FRAME.width, FRAME.height);
        }
        const back = ease(t, NINE.pullsBack, 25);
        if (back > 0) {
          near(c, back);
          drawBranch(c, back);
          drawWatcher(c, SMEAR, t, NINE);
        }
        c.restore();
      },
    };
  },
});
