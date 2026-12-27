import { expect, test } from "@playwright/test";
import type { CharacterId } from "@arena/shared";
import { partLayout } from "../../apps/client/src/animation/assets";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { HELD_UP_SWING } from "../../apps/client/src/champion-redesign/rig-limbs";
import { isHeldUp } from "../../apps/client/src/skins/free-paw";
import {
  tailoredFor,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { WORN_PIECES } from "../../scripts/skins/headwear-measure";

/**
 * What a Mythical holds up in its far paw stays clear of its face in profile,
 * however far the rig swings that arm (26 Dec: a jar's top went in behind
 * Coilemur's chin, and the knob of Pyranda's teapot touched its own). The head
 * is the champion's bare one, nodding as far as a strike takes it.
 * HELD_CLEAR_MEASURE=1 lists every overlap instead of judging.
 */
const NODS = [-0.06, 0, 0.06];
const SWINGS = [-1, -0.5, 0, 0.5, 1].map((part) => part * HELD_UP_SWING.side);
/** Pixels per art unit. */
const K = 3;
/** Every part whole, whatever the rig's measured crops say (art units). */
const FRAME = { x: -40, y: -60, w: 280, h: 280 };
/** An overlap this small is the soft edge of two outlines (art units²). */
const EDGE = 2;
/**
 * Approved as they are (25 Dec), each going in behind the chin a little: no
 * more than this, and no new one joins them (art units²).
 */
const APPROVED: Record<string, number> = {
  "voltkit-stormcrown": 8,
  "cindrake-sunforged": 120,
  "voltkit-goldmend": 121,
  "cindrake-goldmend": 72,
  "tidefin-moontide": 11,
  "tidefin-goldmend": 20,
  "auralynx-celestial-sage": 5,
  "auralynx-goldmend": 63,
  "lumoth-starweaver": 11,
  "terradon-world-shell": 377,
  // Cyber's, clear of it at rest (27 Dec: looked at in both ends of a swing).
  "voltkit-arc-unit": 38,
  "wombolder-bulldozer": 16,
  "shadopus-stealth-mk": 151,
  "mossloth-treehugger": 67,
};

test("what a Mythical holds up is clear of its face in profile", async ({
  page,
}) => {
  await page.route("**/held-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/held-page");
  const cases = tailoredSkins()
    .filter((skin) => tailoredFor(skin)?.whole)
    .flatMap((skin) =>
      [1, 2, 3].flatMap((stage) => {
        const id = skin.slice(0, skin.indexOf("-")) as CharacterId,
          look = { skin, stage },
          render = creatureSvgRenderer(id, "left", "normal", look);
        const part = (name: "head" | "armL") => {
          const { box, originX, originY } = partLayout(id, name, "left", look);
          return {
            svg: render(name, Object.values(FRAME).join(" ")),
            joint: [box[0] + originX * box[2], box[1] + originY * box[3]],
          };
        };
        const held = part("armL");
        return isHeldUp(held.svg)
          ? [{ skin, stage, held, head: part("head") }]
          : [];
      }),
    );
  expect(cases.length).toBeGreaterThan(30);
  const overlaps = await page.evaluate(
    async ({ cases, NODS, SWINGS, K, FRAME, worn }) => {
      type Part = (typeof cases)[number]["head"];
      const W = FRAME.w * K,
        H = FRAME.h * K;
      const pen = new OffscreenCanvas(W, H).getContext("2d", {
        willReadFrequently: true,
      })!;
      const drawn = async ({ svg }: Part, css: string) => {
        const image = new Image();
        image.src =
          "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(
            svg.replace(/<svg([^>]*)>/, `<svg$1><style>${css}</style>`),
          );
        await image.decode();
        return image;
      };
      const turned = (
        image: HTMLImageElement,
        { joint: [u, v] }: Part,
        turn: number,
      ) => {
        pen.setTransform(1, 0, 0, 1, 0, 0);
        pen.clearRect(0, 0, W, H);
        pen.scale(K, K);
        pen.translate(u! - FRAME.x, v! - FRAME.y);
        pen.rotate(turn);
        pen.drawImage(image, FRAME.x - u!, FRAME.y - v!, FRAME.w, FRAME.h);
        return pen.getImageData(0, 0, W, H).data;
      };
      const out: { skin: string; stage: number; most: number }[] = [];
      for (const { skin, stage, held, head } of cases) {
        const face = await drawn(head, `${worn}{display:none!important}`),
          // The thing alone: not the paw and the sleeve it is held in.
          thing = await drawn(
            held,
            "path,ellipse,circle,rect,line,polygon{visibility:hidden}" +
              "[data-held-up] *{visibility:visible}",
          );
        const faces = NODS.map((nod) => turned(face, head, nod));
        let most = 0;
        for (const swing of SWINGS) {
          const over = turned(thing, held, swing);
          for (const under of faces) {
            let both = 0;
            for (let i = 3; i < over.length; i += 4)
              if (over[i]! > 128 && under[i]! > 128) both++;
            most = Math.max(most, both / (K * K));
          }
        }
        out.push({ skin, stage, most: Math.round(most) });
      }
      return out;
    },
    { cases, NODS, SWINGS, K, FRAME, worn: WORN_PIECES },
  );
  if (process.env.HELD_CLEAR_MEASURE) {
    console.log(
      overlaps.map((o) => `${o.skin} ${o.stage}: ${o.most}`).join("\n"),
    );
    return;
  }
  expect(
    overlaps.filter(({ skin, most }) => most > (APPROVED[skin] ?? EDGE)),
  ).toEqual([]);
});
