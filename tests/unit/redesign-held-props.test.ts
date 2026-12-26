import { carriedLayer } from "../../apps/client/src/art/creature-part-order";
import type { CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  creatureSvgRenderer,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { fashionCut } from "../../apps/client/src/skins/fashion-fits";
import { cutBox } from "../../apps/client/src/skins/rare-fashion";
import { armSeat } from "../../apps/client/src/skins/arm-seat";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored";
import { drawClassic } from "./classic-cast";
import { drawOlder } from "./older-drawing";

// The game draws the 2.0 champions; these tests put them beside version 1's.
drawClassic();
drawOlder("lumoth-nova-vanguard", "terradon-nova-vanguard");

type View = "down" | "left" | "right" | "up";
const part = (
  id: CharacterId,
  dir: View,
  skin: string,
  name: CreaturePart,
  pose?: "raised",
) =>
  creatureSvgRenderer(
    id,
    dir,
    "normal",
    { skin: `${id}-${skin}` },
    false,
    pose,
  )(name);

/** What only the prop's drawing has in it. */
const PROPS = [
  ["terradon", "hero-squad", "#8a8694"],
  ["terradon", "neon-campus", "#f07a24"],
  ["cindrake", "neon-campus", "#c8956a"],
  ["lumoth", "neon-campus", "#8ab4d8"],
  ["wombolder", "neon-campus", "#9fd8a8"],
] as const;

afterEach(() => {
  for (const [id] of PROPS) useRedesign(id, null);
});

describe("a big prop on arms that hang", () => {
  it.each(PROPS)("%s, %s: is in the paw, and goes with it", (id, skin, own) => {
    for (const dir of ["down", "left", "right"] as const) {
      expect(part(id, dir, skin, "body"), `${dir}, today`).toContain(own);
      expect(part(id, dir, skin, "armR"), `${dir}, today`).not.toContain(own);
    }
    useRedesign(id, POLISHED[id]!);
    for (const dir of ["down", "left", "right"] as const) {
      expect(part(id, dir, skin, "armR"), dir).toContain(own);
      expect(part(id, dir, skin, "body"), dir).not.toContain(own);
    }
    expect(part(id, "down", skin, "armR", "raised"), "raised").toContain(own);
  });

  it.each(PROPS)(
    "%s, %s: is in the far paw from behind, under all that is on the back",
    (id, skin, own) => {
      expect(part(id, "up", skin, "scarf"), "today").toContain(own);
      useRedesign(id, POLISHED[id]!);
      expect(part(id, "up", skin, "armL")).toContain(own);
      expect(part(id, "up", skin, "scarf")).not.toContain(own);
      const front = armSeat(id, "down", "armR")!.rest;
      expect(armSeat(id, "up", "armL")!.rest, "one height").toEqual([
        200 - front[0],
        front[1],
      ]);
    },
  );

  it("Wombolder's ball is out past its thick arm in every view", () => {
    useRedesign("wombolder", POLISHED.wombolder!);
    for (const [dir, arm, ahead] of [
      ["down", "armR", 1],
      ["left", "armR", -1],
      ["up", "armL", -1],
    ] as const) {
      const ball = /cx="([\d.]+)"[^>]*fill="#c8823a"/.exec(
        part("wombolder", dir, "hua-yun", arm),
      );
      const paw = armSeat("wombolder", dir, arm)!.rest[0];
      expect((Number(ball?.[1]) - paw) * ahead, dir).toBeGreaterThan(10);
    }
  });

  it("Voltkit's firecrackers hang where its sleeve doesn't hide them", () => {
    const lamp = 'fill="#fff36a"';
    expect(part("voltkit", "left", "hua-yun", "body")).toContain(lamp);
    useRedesign("voltkit", POLISHED.voltkit!);
    try {
      for (const dir of ["down", "left"] as const) {
        expect(part("voltkit", dir, "hua-yun", "armR"), dir).toContain(lamp);
        expect(part("voltkit", dir, "hua-yun", "body"), dir).not.toContain(
          lamp,
        );
      }
    } finally {
      useRedesign("voltkit", null);
    }
  });

  it("a kimono's sleeves are on the arms, with no empty ones beside them", () => {
    const LOOSE = /q-?9 0 -?14 4l/;
    for (const id of Object.keys(POLISHED) as CharacterId[]) {
      const bodies = () =>
        (["down", "left", "up"] as const).map((dir) =>
          LOOSE.test(part(id, dir, "moonlit-tea", "body")),
        );
      expect(bodies(), `today's ${id}`).toContain(true);
      useRedesign(id, POLISHED[id]!);
      try {
        expect(bodies(), id).toEqual([false, false, false]);
      } finally {
        useRedesign(id, null);
      }
    }
  });

  it("a Rare robe's cloth reaches both corners of its flared hem", () => {
    for (const id of Object.keys(POLISHED) as CharacterId[]) {
      useRedesign(id, POLISHED[id]!);
      try {
        for (const skin of ["moonlit-tea", "astral-court"] as const)
          for (const dir of ["down", "left", "up"] as const) {
            const body = part(id, dir, skin, "body");
            const [, cloth] = body.split(/<clipPath id="[^"]*rare-/);
            const [, x, w] = /<rect x="(-?[\d.]+)"[^>]*? width="([\d.]+)"/.exec(
              cloth!,
            )!;
            const { x0, x1 } = cutBox(fashionCut(id, dir, skin, true));
            const mid = dir === "left" ? 93 : 100;
            const at = `${id} ${skin} ${dir}`;
            expect(Number(x), at).toBeLessThanOrEqual(mid + x0);
            expect(Number(x) + Number(w), at).toBeGreaterThanOrEqual(mid + x1);
          }
      } finally {
        useRedesign(id, null);
      }
    }
  });

  it("a robe's blossom and stars are below the paws, on the open cloth", () => {
    const lowest = (id: CharacterId) =>
      Math.max(
        ...[
          ...part(id, "down", "moonlit-tea", "body").matchAll(
            /cy="([\d.]+)" r="1\.5"/g,
          ),
        ].map((m) => Number(m[1])),
      );
    for (const id of ["lumoth", "voltkit", "cindrake", "sunbara"] as const) {
      const today = lowest(id);
      useRedesign(id, POLISHED[id]!);
      try {
        expect(lowest(id) - today, id).toBeGreaterThan(5);
      } finally {
        useRedesign(id, null);
      }
    }
  });

  /** Smaller things today's folded paws hold or that hang beside the body. */
  const IN_HAND = [
    ["lumoth", "sky-pirates", "#7a5a3a", "the lantern's pole"],
    ["lumoth", "sky-pirates", "#5a3a1a", "the moth on the lantern"],
    ["lumoth", "hua-yun", "#5a8ad0", "the bowl"],
    ["lumoth", "stars-stripes", "#ffb3cf", "the milkshake"],
    ["coilemur", "neon-campus", "#7dff8a", "the robot"],
    ["coilemur", "hua-yun", "#ff8ab8", "the silk ball"],
    ["wombolder", "stars-stripes", "#8a4a24", "the football"],
    ["terradon", "nova-vanguard", "#4a4a3a", "the shield"],
  ] as const;
  it.each(IN_HAND)("%s, %s (%s): %s is in the paw", (id, skin, own) => {
    const holders = (dir: View) => {
      const at = creatureSvgRenderer(id, dir, "normal", {
        skin: `${id}-${skin}`,
      });
      return (
        ["body", "armL", "armR", "flame", "hat", "scarf", "wings"] as const
      ).filter((name) => at(name).includes(own));
    };
    expect(holders("down"), "today").not.toContain("armR");
    useRedesign(id, POLISHED[id]!);
    try {
      expect(holders("down")).toEqual(["armR"]);
      expect(holders("left")).toEqual(["armR"]);
      expect(holders("up")).toEqual(["armL"]);
    } finally {
      useRedesign(id, null);
    }
  });

  it("Lumoth's staff lamp leans on a shoulder, behind the body in front", () => {
    const lamp = "#7a6a4a";
    useRedesign("lumoth", POLISHED.lumoth!);
    try {
      for (const dir of ["down", "left"] as const) {
        const layer = dir === "down" ? carriedLayer("lumoth") : "body",
          art = part("lumoth", dir, "nova-vanguard", layer);
        expect(part("lumoth", dir, "nova-vanguard", "flame")).not.toContain(
          lamp,
        );
        expect(art, dir).toContain(lamp);
        // In profile, on the torso's own layer, it is under the torso.
        if (layer === "body")
          expect(art.indexOf(lamp), dir).toBeLessThan(art.length / 2);
      }
      expect(part("lumoth", "up", "nova-vanguard", "scarf")).toContain(lamp);
    } finally {
      useRedesign("lumoth", null);
    }
  });

  it("a flag or tool on the back is at one height from front and behind", () => {
    // Auralynx's banner staff: where its line ends.
    const top = (dir: View, name: CreaturePart) =>
      /M[\d.]+ [\d.]+L([\d.]+) ([\d.]+)" fill="none" stroke="#8a6a4a"/
        .exec(part("auralynx", dir, "neon-campus", name))!
        .slice(1)
        .map(Number);
    useRedesign("auralynx", POLISHED.auralynx!);
    try {
      const [x, y] = top("down", carriedLayer("auralynx"));
      const [bx, by] = top("up", "scarf");
      expect(Math.abs(by! - y!)).toBeLessThan(3);
      expect(bx).toBeCloseTo(200 - x!, 0);
    } finally {
      useRedesign("auralynx", null);
    }
  });

  // As it was drawn before its tailored costume, whose sword is in its paw
  // (tailored-props.test.ts, with Voltkit's lantern pole).
  it.each([["terradon", "hilt"]] as const)(
    "%s's %s over its shoulder is as far out and as high from behind",
    (id, name) => {
      const spot = (dir: View, layer: CreaturePart) => {
        const prop = part(id, dir, "hon-viet", layer).split(
          `data-prop="${name}"`,
        )[1]!;
        return /M([\d.]+) ([\d.]+)/.exec(prop)!.slice(1).map(Number);
      };
      useRedesign(id, POLISHED[id]!);
      previewUntailored(`${id}-hon-viet`, true);
      try {
        const [x, y] = spot("down", carriedLayer(id));
        const [bx, by] = spot("up", "scarf");
        expect(Math.abs(by! - y!)).toBeLessThan(3);
        expect(Math.abs(bx! - (200 - x!))).toBeLessThan(6);
      } finally {
        previewUntailored(`${id}-hon-viet`, false);
        useRedesign(id, null);
      }
    },
  );

  it("Terradon's knit scarf is under its shell from behind", () => {
    const wool = "#ffd2d2";
    expect(part("terradon", "up", "snowball", "scarf")).toContain(wool);
    useRedesign("terradon", POLISHED.terradon!);
    try {
      expect(part("terradon", "up", "snowball", "scarf")).not.toContain(wool);
      expect(part("terradon", "up", "snowball", "body")).toContain(wool);
      expect(part("terradon", "down", "snowball", "scarf")).toContain(wool);
      // Nothing grows on Sunbara's back: its scarf shows there.
      useRedesign("sunbara", POLISHED.sunbara!);
      expect(part("sunbara", "up", "snow-day", "scarf")).toContain(wool);
    } finally {
      useRedesign("sunbara", null);
      useRedesign("terradon", null);
    }
  });
});

it("Terradon's tower shield lies on the forearm that carries it, not beside it", () => {
  useRedesign("terradon", POLISHED.terradon!);
  for (const dir of ["down", "up", "left"] as const) {
    const arm = dir === "up" ? "armL" : "armR";
    const [, from, to] =
      /<path d="M([\d.]+) [\d.]+H([\d.]+)V[^"]+" fill="#7a7a6a"/.exec(
        part("terradon", dir, "nova-vanguard", arm),
      )!;
    const [paw] = armSeat("terradon", dir, arm)!.rest;
    expect(Math.abs((+from + +to) / 2 - paw), dir).toBeLessThan(6);
  }
});
