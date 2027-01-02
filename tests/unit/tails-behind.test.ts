import { describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import "../../apps/client/src/skins/tailored";
import { creatureSvg } from "../../apps/client/src/creature-design";
import {
  alongSpine,
  definitions,
} from "../../apps/client/src/champion-redesign/kit";
import {
  AURALYNX_TAIL,
  AURALYNX_TAIL_BEHIND,
} from "../../apps/client/src/champion-redesign/plush/auralynx";
import { COILEMUR_TAIL_BEHIND } from "../../apps/client/src/champion-redesign/plush/coilemur";
import { PANGROVE_TAIL_BEHIND } from "../../apps/client/src/champion-redesign/plush/pangrove";
import {
  PYRANDA_TAIL,
  PYRANDA_TAIL_BEHIND,
} from "../../apps/client/src/champion-redesign/plush/pyranda";
import { CURL_BEHIND } from "../../apps/client/src/champion-redesign/plush/shadopus";
import {
  sameOnBehind,
  type TailBehind,
} from "../../apps/client/src/champion-redesign/plush/tail-behind";
import {
  TIDEFIN_BEHIND,
  TIDEFIN_UNDER_CLOTH,
} from "../../apps/client/src/champion-redesign/plush/tidefin";
import type { Porcelain } from "../../apps/client/src/skins/tailored/vestment/porcelain";
import { ringsBehind } from "../../apps/client/src/skins/tailored/vestment/rings";
import {
  coversRoot,
  OPEN_BACKS,
} from "../../apps/client/src/champion-redesign/plush/open-backs";
import { flapOverTail } from "../../apps/client/src/skins/tailored/over-tail/flap";
import { isHung } from "../../apps/client/src/skins/tailored/over-tail/hung";
import { pulledPath } from "../../apps/client/src/skins/tailored/over-tail/warp";
import { tailoredFor } from "../../apps/client/src/skins/tailored/preview";
import {
  VOLTKIT_TAIL,
  VOLTKIT_TAIL_BEHIND,
} from "../../apps/client/src/champion-redesign/plush/voltkit";

const SPINES = {
  voltkit: VOLTKIT_TAIL_BEHIND,
  pyranda: PYRANDA_TAIL_BEHIND,
  coilemur: COILEMUR_TAIL_BEHIND,
  pangrove: PANGROVE_TAIL_BEHIND,
  auralynx: AURALYNX_TAIL_BEHIND,
  shadopus: CURL_BEHIND,
};
/** Whose costumes don't lie over its root yet: there it is drawn with its own
 *  end, whole on the cloth. Only the bare backs are open. */
const ROOT_ON_THE_CLOTH = ["shadopus"];
/** Where the soles are, in drawing units. */
const FLOOR = 177.4;
const skins = CHAMPION_SKINS.map(({ id }) => id as string);

describe("a tail seen from behind", () => {
  it.each(Object.entries(SPINES))(
    "%s: starts in the middle of the back and never touches the floor",
    (_, spine) => {
      expect(Math.abs(spine[0]![0] - 100)).toBeLessThanOrEqual(3);
      const lowest = Math.max(
        ...alongSpine(spine, 60).map(
          ({ y, half, dx }) => y + half * Math.abs(dx),
        ),
      );
      expect(lowest).toBeLessThan(FLOOR - 2);
    },
  );
  it("keeps what a costume puts past its root where it was", () => {
    const same = sameOnBehind(VOLTKIT_TAIL, VOLTKIT_TAIL_BEHIND);
    for (const at of [0.7, 0.85, 1]) {
      const [was] = alongSpine(VOLTKIT_TAIL, 1, [at, at]),
        [is] = alongSpine(VOLTKIT_TAIL_BEHIND, 1, [same(at), same(at)]);
      expect(Math.hypot(is!.x - was!.x, is!.y - was!.y)).toBeLessThan(2);
    }
  });
});

describe("what lies over a tail's root", () => {
  // The owner, 28 Dec: no hole and no ring. The tail is drawn whole under
  // clothes, so a costume that says neither would show its cut root.
  it.each(Object.keys(OPEN_BACKS))(
    "%s: every costume covers the root or leaves the back open",
    (id) => {
      const own = skins.filter((skin) => skin.startsWith(`${id}-`));
      expect(coversRoot(id, null)).toBe(false);
      expect(own.length).toBeGreaterThan(0);
      const unlike = own.filter(
        (skin) => coversRoot(id, skin) !== !!tailoredFor(skin)?.overTail,
      );
      if (!ROOT_ON_THE_CLOTH.includes(id)) expect(unlike).toEqual([]);
      for (const look of OPEN_BACKS[id]!)
        expect(own).toContain(`${id}-${look}`);
    },
  );
  it.each(skins.filter((skin) => tailoredFor(skin)?.overTail))(
    "%s: is drawn at every stage, from behind only",
    (skin) => {
      const id = skin.split("-")[0] as "voltkit";
      for (const stage of [1, 2, 3] as const) {
        const seen = (dir: "up" | "down" | "left") =>
          creatureSvg(id, dir, undefined, undefined, "normal", { skin, stage });
        expect(seen("up")).not.toMatch(/NaN|undefined/);
        expect(isHung(seen("down") + seen("left"))).toBe(false);
      }
    },
  );
});

describe("a flap tucked under a vest", () => {
  // Pyranda's life vest was drawn again whole, a red square over the head.
  it("draws the vest again only just over its own top", () => {
    const { flap } = flapOverTail({
      top: 150,
      foot: 160,
      wide: [10, 12],
      fill: () => "#123456",
      tuckedUnder: () => '<path d="M60 90H140V152H60Z"/>',
    });
    const k = definitions("test") as unknown as Parameters<typeof flap>[0];
    const art = flap(k) + k.take(),
      cuts = [...art.matchAll(/<clipPath[^>]*><path d="M[\d.]+ ([\d.]+)H/g)];
    expect(cuts.length).toBeGreaterThan(0);
    for (const [, from] of cuts) expect(Number(from)).toBeGreaterThan(140);
  });
});

describe("cloth pulled over a tail", () => {
  /** Every point of a path of curves. */
  const points = (d: string) =>
    [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(
      ([, x, y]) => [Number(x), Number(y)] as const,
    );
  it("goes down by what is asked, and not sideways", () => {
    const down = points(pulledPath("M10 20L12 20", () => 5));
    expect(down.length).toBeGreaterThan(1);
    for (const [x, y] of down) {
      expect(y).toBeCloseTo(25);
      expect(x).toBeGreaterThanOrEqual(10);
      expect(x).toBeLessThanOrEqual(12);
    }
  });
  it("keeps a round arc round", () => {
    const ends = points(pulledPath("M0 10A10 10 0 0 1 10 0", () => 0));
    expect(ends[0]).toEqual([0, 10]);
    expect(ends.at(-1)![0]).toBeCloseTo(10);
    expect(ends.at(-1)![1]).toBeCloseTo(0);
  });
});

describe("Tidefin's root", () => {
  // The LEAD, 28 Dec: with no blade over it the wide root lay on the clothes.
  it("is slim under a costume", () => {
    const root = (tail: TailBehind) => {
      const [far, near] = [tail.outer[0]!, tail.inner.at(-1)!];
      return Math.hypot(far[0] - near[0], far[1] - near[1]);
    };
    expect(root(TIDEFIN_UNDER_CLOTH)).toBeLessThan(root(TIDEFIN_BEHIND) * 0.5);
    expect(TIDEFIN_UNDER_CLOTH.stays).toBe(TIDEFIN_BEHIND.stays);
  });
});

describe("Shadopus's curled arm", () => {
  // The LEAD, 2 Jan: its root was a closed, dark-edged shape on the bare back.
  const root = (dir: "up" | "down" | "left", skin?: string) => {
    const look = skin ? { skin, stage: 1 as const } : undefined,
      svg = creatureSvg("shadopus", dir, undefined, undefined, "normal", look);
    return svg.includes("tailRoot");
  };
  it("opens into the bare back from behind, and nowhere else", () => {
    expect(root("up")).toBe(true);
    for (const look of OPEN_BACKS.shadopus!)
      expect(root("up", `shadopus-${look}`)).toBe(true);
    expect(root("up", "shadopus-moonlit-tea")).toBe(false);
    for (const dir of ["down", "left"] as const) expect(root(dir)).toBe(false);
  });
});

describe("a Goldmend's rings from behind", () => {
  it.each([
    ["voltkit", VOLTKIT_TAIL, VOLTKIT_TAIL_BEHIND],
    ["pyranda", PYRANDA_TAIL.front, PYRANDA_TAIL_BEHIND],
    ["auralynx", AURALYNX_TAIL, AURALYNX_TAIL_BEHIND],
  ] as const)("%s: every end lies on the tail", (_, own, behind) => {
    const spots = alongSpine(behind, 400);
    const drawn = ringsBehind({ own, behind }, 4, "#000000", {
      glaze: "#3399cc",
    } as Porcelain);
    const ends = [
      ...drawn.matchAll(
        /M([\d.-]+) ([\d.-]+)Q[\d.-]+ [\d.-]+ ([\d.-]+) ([\d.-]+)/g,
      ),
    ].flatMap(([, a, b, c, d]) => [
      [Number(a), Number(b)] as const,
      [Number(c), Number(d)] as const,
    ]);
    expect(ends.length).toBeGreaterThan(0);
    for (const [x, y] of ends)
      expect(
        Math.min(...spots.map((s) => Math.hypot(s.x - x, s.y - y) - s.half)),
      ).toBeLessThan(0);
  });
});
