import type { CharacterId } from "@arena/shared";
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import {
  alongSpine,
  definitions,
  type Pt,
} from "../../apps/client/src/champion-redesign/kit";
import { isHeldUp } from "../../apps/client/src/skins/free-paw";
import type { handShape } from "../../apps/client/src/skins/tailored/hand-shape";
import {
  freePawWide,
  handSize,
  type Wearer,
} from "../../apps/client/src/skins/tailored/hand-size";
import "../../apps/client/src/skins/tailored/index";
import {
  tailoredFor,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import type { sleeved } from "../../apps/client/src/skins/tailored/sleeve";
import type { TailoredLayer } from "../../apps/client/src/skins/tailored/types";
import { WAITING } from "../../apps/client/src/skins/tailored/waiting";
import { armsDrawnAs } from "../../apps/client/src/skins/tailored/wear";

// A paw that holds is as large as the champion's other one, a little more, and
// carries on from its forearm (owner, 26 Dec 2026: "Bàn tay cầm nắm vật còn hơi
// nhỏ so với bàn tay bên tay còn lại", "ko nhìn như bị trật và ngược").

type Drawn<F extends (...asked: never[]) => unknown> = Parameters<F>[];
/** Every hand a costume draws from its wrist, and every sleeve. */
const drawn = vi.hoisted(() => ({
  hands: [] as Drawn<typeof handShape>,
  sleeves: [] as Drawn<typeof sleeved>,
}));
vi.mock("../../apps/client/src/skins/tailored/hand-shape", async (original) => {
  const real =
    await original<
      typeof import("../../apps/client/src/skins/tailored/hand-shape")
    >();
  return {
    ...real,
    handShape: (...asked: Parameters<typeof real.handShape>) => {
      drawn.hands.push(asked);
      return real.handShape(...asked);
    },
  };
});
vi.mock("../../apps/client/src/skins/tailored/sleeve", async (original) => {
  const real =
    await original<
      typeof import("../../apps/client/src/skins/tailored/sleeve")
    >();
  return {
    ...real,
    sleeved: (...asked: Parameters<typeof real.sleeved>) => {
      drawn.sleeves.push(asked);
      return real.sleeved(...asked);
    },
  };
});
beforeEach(() => {
  drawn.hands.length = drawn.sleeves.length = 0;
});
afterAll(() => vi.restoreAllMocks());

const COSTUMES = [
  ...tailoredSkins().map((skin) => [skin, tailoredFor(skin)!] as const),
  ...Object.entries(WAITING),
];
interface Arm {
  where: string;
  wearer: Wearer;
  svg: string;
  hands: Drawn<typeof handShape>;
  sleeves: Drawn<typeof sleeved>;
}
/** Every arm of every costume the game shows, in each view, at rest and raised. */
function* everyArm(): Generator<Arm> {
  for (const [skin, costume] of COSTUMES)
    for (const dir of ["down", "left", "up"] as const)
      for (const arms of ["rest", "raised"] as const) {
        const id = skin.slice(0, skin.indexOf("-")) as CharacterId,
          wearer = { id, arms };
        drawn.sleeves.length = 0;
        const layers = costume.dress({
          dir,
          facing: dir,
          armsDir: armsDrawnAs(id, dir),
          arms,
          stage: 1,
          small: false,
        });
        const sleeves = [...drawn.sleeves];
        for (const part of ["armL", "armR"] as const) {
          const layer: TailoredLayer | undefined = layers[part];
          if (!layer) continue;
          drawn.hands.length = 0;
          const svg = [layer.under, layer.over]
            .map((piece) => piece?.({ ...definitions(part), wearer }) ?? "")
            .join("");
          // A paw that holds something up is never raised (assets.ts).
          if (arms === "raised" && isHeldUp(svg)) continue;
          const where = `${skin} ${dir} ${arms} ${part}`;
          yield { where, wearer, svg, hands: [...drawn.hands], sleeves };
        }
      }
}
/** The open palm's wrist, the first line of its path (open-palm.ts `hand`). */
const PALM =
  /d="M([\d.-]+) [\d.-]+L([\d.-]+) [\d.-]+Q[^"]*"[^>]*url\(#[^)]*palm/g;
/** How wide its wrist is drawn for a hand 16 wide. */
const PALM_WRIST = 12.2 / 16;

it("measures a champion's own paw, and names one that has none", () => {
  expect(freePawWide({ id: "terradon", arms: "rest" })).toBeGreaterThan(
    freePawWide({ id: "lumoth", arms: "rest" }),
  );
  expect(() => handSize({ id: "nobody" as CharacterId, arms: "rest" })).toThrow(
    /nobody has no paw/,
  );
});

it("gives every fist, hooked paw and open palm the size of the other paw", () => {
  const seen = { fists: 0, palms: 0 };
  for (const { where, wearer, svg, hands } of everyArm()) {
    const palms = [...svg.matchAll(PALM)].map(
      ([, from, to]) => Math.abs(Number(to) - Number(from)) / PALM_WRIST,
    );
    seen.fists += hands.length;
    seen.palms += palms.length;
    for (const wide of [...hands.map(([, , half]) => half * 2), ...palms]) {
      const ratio = wide / freePawWide(wearer);
      expect(ratio, where).toBeGreaterThanOrEqual(1.12);
      expect(ratio, where).toBeLessThanOrEqual(1.18);
    }
  }
  expect(seen.fists).toBeGreaterThan(100);
  expect(seen.palms).toBeGreaterThan(20);
});

/** As far as a wrist bends to the side before it looks out of joint. */
const MOST_BENT = 36;
/** Wrists that bend further, where nobody sees the bend. */
const BENT_UNSEEN: Record<string, string> = {
  "sunbara-goldmend": "arms folded on the belly, the wrist under the sleeve",
  "pyranda-goldmend": "arms folded on the belly, the wrist under the cape",
  "cindrake-hon-viet left":
    "the wrist is behind the body, and the bamboo has to clear the muzzle",
};
const angle = ([ax, ay]: Pt, [bx, by]: Pt) => Math.atan2(by - ay, bx - ax);
/** How far a hand turns from the forearm that ends at its wrist, in degrees. */
const bendOf = (
  [wrist, middle]: Parameters<typeof handShape>,
  sleeves: Arm["sleeves"],
) => {
  const ends = sleeves
    .map(([, arm]) => {
      const [from, to] = alongSpine(arm.spine, 2, [
        Math.max(0, arm.wrist - 0.3),
        arm.wrist,
      ]);
      return {
        forearm: angle([from!.x, from!.y], [to!.x, to!.y]),
        away: Math.hypot(to!.x - wrist[0], to!.y - wrist[1]),
      };
    })
    .sort((a, b) => a.away - b.away);
  // A paw without a sleeve of the kit's (a wide cloak, a bare arm).
  if (!ends[0] || ends[0].away > 12) return undefined;
  const turn = ((angle(wrist, middle) - ends[0].forearm) * 180) / Math.PI;
  return Math.abs(((turn + 540) % 360) - 180);
};
it("carries every hand on from its forearm", () => {
  let measured = 0;
  for (const { where, hands, sleeves } of everyArm())
    for (const hand of hands) {
      const bend = bendOf(hand, sleeves);
      if (bend === undefined) continue;
      if (Object.keys(BENT_UNSEEN).some((known) => where.startsWith(known)))
        continue;
      measured++;
      expect(bend, where).toBeLessThanOrEqual(MOST_BENT);
    }
  expect(measured).toBeGreaterThan(80);
});
