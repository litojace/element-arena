import { describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  huggedArt,
  partLayout,
  raisedKey,
  rigAssets,
  skinSuffix,
} from "../../apps/client/src/animation/assets";
import {
  huggedPose,
  huggingArm,
  type HuggedGrip,
} from "../../apps/client/src/animation/hugged-pose";
import {
  huggedLayers,
  liftOfHugged,
  onlyHugged,
  withoutHugged,
} from "../../apps/client/src/art/hugged-piece";
import { redesignOf } from "../../apps/client/src/champion-redesign/registry";
import {
  meetRestingPaw,
  reachLimbs,
} from "../../apps/client/src/champion-redesign/rig-limbs";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import "../../apps/client/src/skins/tailored";

/**
 * A cake, a pail, a cabbage: what a costume has its champion hug stays upright
 * on the paw, whatever the arm does (owner, 31 Dec).
 */
const VIEWS = ["down", "left", "right"] as const;
type View = (typeof VIEWS)[number];
const HUGGERS = CHAMPION_SKINS.filter(({ id, champion }) => {
  if (!redesignOf(champion)?.hugsHeld) return false;
  const drawn = creatureSvgRenderer(champion, "down", "normal", {
    skin: id,
    stage: 1,
  });
  return liftOfHugged(drawn("armL")) !== undefined;
});
/** Those that lie on a soft light. */
const LIT = new Set([
  "pyranda-abyssal-expedition",
  "pyranda-afterburner",
  "pyranda-neon-campus",
  "sunbara-nova-vanguard",
]);
const decoded = (url: string) => atob(url.slice(url.indexOf(",") + 1));
const DEGREE = Math.PI / 180;

/** The arm turned `turn` by a pose, as the rig draws it (rig.ts). */
function armAt(
  champion: (typeof HUGGERS)[number]["champion"],
  view: View,
  turn: number,
  wasRaised: boolean,
) {
  const design = redesignOf(champion)!,
    arm = { x: 0, rotation: turn, scaleY: 1 },
    still = { x: 0, rotation: 0, scaleY: 1 },
    armL = view === "down" ? arm : still,
    armR = view === "down" ? still : arm,
    name = huggingArm(view)!;
  const raised = reachLimbs(
    design,
    { armL, armR },
    view,
    { armL: wasRaised, armR: wasRaised },
    { drawn: { armL: true, armR: true } },
  )[name];
  if (raised && view === "down") meetRestingPaw(design, arm, view, -1, 1);
  return {
    rotation: arm.rotation,
    scaleX: 1,
    scaleY: arm.scaleY,
    raised,
    turn,
  };
}
const STEP = 0.02;
/** The arm going all the way up, and down again. */
function* swing(champion: Parameters<typeof armAt>[0], view: View) {
  const way = view === "right" ? -1 : 1,
    there = Array.from({ length: 90 }, (_, i) => i * STEP);
  let raised = false;
  for (const turn of [...there, ...[...there].reverse()]) {
    const arm = armAt(champion, view, turn * way, raised);
    raised = arm.raised;
    yield arm;
  }
}

describe("a hugged thing", () => {
  it("is found on every costume that has one", () => {
    expect(HUGGERS.map(({ id }) => id).sort()).toEqual([
      "pyranda-abyssal-expedition",
      "pyranda-afterburner",
      "pyranda-neon-campus",
      "sunbara-alma-mexicana",
      "sunbara-arirang",
      "sunbara-hon-viet",
      "sunbara-hua-yun",
      "sunbara-neon-campus",
      "sunbara-nova-vanguard",
      "sunbara-solar-mech",
      "sunbara-starlight-idol",
      "sunbara-stars-stripes",
      "sunbara-wa-no-kokoro",
    ]);
  });

  describe.each(HUGGERS)("$id", ({ id, champion }) => {
    const look = { skin: id, stage: 1 },
      assets = rigAssets(champion, look),
      gripIn = (view: View): HuggedGrip => {
        const own = `rig-${champion}-${view}-${huggingArm(view)}${skinSuffix(champion, look)}`,
          found = huggedArt.get(own);
        if (!found) throw new Error(`nothing hugged under ${own}`);
        return found.grip;
      };

    it("is in a picture of its own, and in no arm's", () => {
      for (const { key, url } of assets)
        expect(liftOfHugged(decoded(url)) !== undefined, key).toBe(
          key.includes("~hugged"),
        );
      for (const view of VIEWS)
        expect(gripIn(view).palm, view).toBe(view === "down");
      expect(
        assets.some(({ key }) =>
          key.startsWith(
            raisedKey(champion, "down", "armL", skinSuffix(champion, look)),
          ),
        ),
      ).toBe(true);
    });

    it("has the soft light it lies on apart, to stay behind the arm", () => {
      const view = "down",
        own = `rig-${champion}-${view}-armL${skinSuffix(champion, look)}`,
        { light } = huggedArt.get(own)!,
        made = new Map(assets.map(({ key, url }) => [key, decoded(url)]));
      expect(!!light).toBe(LIT.has(id));
      if (!light) return;
      expect(made.get(light)).toContain("data-light");
      // A shape's edge is never in it: that is the thing's own.
      expect(made.get(light)).not.toContain('fill="none"');
      expect(made.get(`${own}~hugged`)).not.toContain("data-light");
    });

    it.each(VIEWS)("rests where the whole drawing has it: %s", (view) => {
      const { rest, at } = gripIn(view),
        { x, y } = partLayout(champion, huggingArm(view)!, view, look),
        pose = huggedPose(gripIn(view), {
          rotation: 0,
          turn: 0,
          scaleX: 1,
          scaleY: 1,
          raised: false,
        });
      expect(pose).toMatchObject({ rotation: 0, over: false });
      expect(pose.x).toBeCloseTo(rest[0]);
      expect(pose.x + x * 2 + 100).toBeCloseTo(at[0]);
      expect(pose.y + y * 2 + 130).toBeCloseTo(at[1]);
    });

    it.each(VIEWS)("stays upright and never jumps: %s", (view) => {
      const grip = gripIn(view);
      let last: { x: number; y: number } | undefined,
        wasRaised = false;
      for (const arm of swing(champion, view)) {
        const now = huggedPose(grip, arm);
        expect(Math.abs(now.rotation)).toBeLessThan(6 * DEGREE);
        if (last)
          expect(
            Math.hypot(now.x - last.x, now.y - last.y),
            `a step at a turn of ${arm.turn.toFixed(2)}`,
          ).toBeLessThan(arm.raised === wasRaised ? 6 : 10);
        last = now;
        wasRaised = arm.raised;
      }
    });
  });

  it("leaves an arm's drawing whole without it, and keeps what it names", () => {
    const art =
      '<svg viewBox="0 0 9 9"><defs><g id="a"/></defs><g id="arm"><g data-hugged="4"><g><path/></g></g><path id="paw"/></g></svg>';
    expect(liftOfHugged(art)).toBe(4);
    expect(withoutHugged(art)).toBe(
      '<svg viewBox="0 0 9 9"><defs><g id="a"/></defs><g id="arm"><path id="paw"/></g></svg>',
    );
    expect(onlyHugged(art)).toContain('<g data-hugged="4"><g><path/></g></g>');
    expect(onlyHugged(art)).not.toContain("paw");
    expect(huggedLayers(art)).toEqual({ thing: onlyHugged(art) });
  });
});
