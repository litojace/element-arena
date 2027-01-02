import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sunbaraAfloat } from "../../apps/client/src/story/comic/chapters/chapter-5-afloat";
import { COMICS } from "../../apps/client/src/story/comic/comics";

/**
 * The story's small moving things: rings round who floats, a leaf that falls,
 * the splash where one of the seven lands (docs/story/moving-water/LIST.md).
 */
const css = readFileSync(
  new URL(
    "../../apps/client/src/themes/poster/story-scenery.css",
    import.meta.url,
  ),
  "utf8",
);
/** How long one round of a prop's motion is in the stylesheet, ms. */
const roundOf = (kind: string) => {
  const found = css.match(
    new RegExp(`animation: sc-prop-${kind} ([\\d.]+)s`),
  )?.[1];
  if (!found) throw new Error(`no animation for a prop's motion "${kind}"`);
  return Number(found) * 1000;
};
const panelOf = (comic: string, page: string) => {
  const found = COMICS.find(({ id }) => id === comic)?.pages.find(
    ({ id }) => id === page,
  );
  if (!found) throw new Error(`no page "${page}" in the comic "${comic}"`);
  return found.panels[0];
};

describe("the story's small moving things", () => {
  it("sends two sets of rings out from a floater by turns, over a still shade", () => {
    const { water } = sunbaraAfloat(50, 20, 29);
    expect(
      water.find(({ picture }) => picture === "mirror-garden-float-shade")
        ?.motion,
    ).toBeUndefined();
    const starts = water
      .filter(({ motion }) => motion?.kind === "widen")
      .map(({ motion }) => motion!.at);
    expect(starts).toHaveLength(2);
    // Under way when the page opens, and half a round apart.
    for (const at of starts) expect(at).toBeLessThan(0);
    expect(starts[0] - starts[1]).toBe(roundOf("widen") / 2);
  });

  it("swings the loose leaf for as long as it falls", () => {
    const leaf = panelOf("c8.reveal", "baby").props!.find(
      (p) => "picture" in p && p.picture === "roots-loose-leaf" && p.slide,
    )!;
    expect(leaf.slide?.drifts).toBe(true);
    expect(leaf.motion).toEqual({ kind: "flutter", at: leaf.slide!.at });
    expect(roundOf("flutter")).toBe(leaf.slide!.ms);
  });

  it("points what you hold at the ground where the fawn stands before you", () => {
    // Held ahead, a spear lay over the fawn's eye, or came out behind its head.
    for (const [comic, page] of [
      ["c8.bump", "note"],
      ["c8.seed", "holding-its-roof"],
      ["c8.seed", "was-kicking"],
      ["c8.seed", "small-light"],
      ["c8.seed", "one-each"],
      ["c8.bump", "nobody-move"],
      ["c8.bump", "two-notes-meet"],
      ["c8.bump", "since-hello"],
    ] as const) {
      const you = panelOf(comic, page).actors!.find((a) => a.who === "you")!;
      expect(you.armsLow, page).toBe(true);
    }
  });

  it("throws the water up on the landing's own sound, over its puddle", () => {
    const panel = panelOf("c8.seed", "seven-land");
    const [splash] = panel.waters!;
    const puddle = panel.props!.find(
      (p) => "picture" in p && p.picture === "landing-puddle",
    )!;
    const { at } = panel.cues!.find(({ cue }) => cue === "splash")!;
    expect(splash.lands).toBe(at);
    expect(splash.x).toBe(puddle.spot.x);
  });

  it("keeps the whirl of cloud turning, with no jump from one round to the next", () => {
    const [, frames] = css.match(/@keyframes sc-prop-whirl \{([\s\S]*?)\n\}/)!;
    const turns = [...frames.matchAll(/rotate\((-?\d+)deg\)/g)].map(([, deg]) =>
      Number(deg),
    );
    expect(css).toMatch(/sc-prop-whirl \d+s linear var\(--at\) 10 both/);
    expect(turns).toEqual([-360, 0]);
  });
});
