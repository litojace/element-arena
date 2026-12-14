import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import {
  CRACK,
  CRACKS_AT,
  crackShare,
} from "../../apps/client/src/skins/goldmend-cracks";
import { GOLDMEND_ART } from "../../apps/client/src/skins/goldmend-art";
import { GLAZE } from "../../apps/client/src/skins/goldmend-look";

/**
 * The Goldmend's gold cracks (owner, 14 Dec: "làm đường nứt vàng đậm hơn";
 * lead's review, 14 Dec): bold amber lines with a dark edge that wander,
 * taper to a point and branch now and then; 5, 8 and 11 of them at the
 * stages, every one on a part seen from the front, the earlier ones kept
 * where they were; glowing at Stage III.
 */
const IDS = Object.keys(GOLDMEND_ART).map(
  (skin) => skin.replace(/-goldmend$/, "") as CharacterId,
);
const front = (id: CharacterId, stage: number) =>
  creatureLayers(id, "down", "normal", { skin: `${id}-goldmend`, stage })
    .layers;
const parts = (id: CharacterId) =>
  GOLDMEND_ART[`${id}-goldmend`].pattern!.parts!;
/** The gold of the cracks on a part's layer (one path per line). */
const golds = (layer: string) =>
  [
    ...layer.matchAll(
      new RegExp(
        `<path d="([^"]+)" fill="${GLAZE.amber}" stroke="none"/>`,
        "g",
      ),
    ),
  ].map((m) => m[1]);

describe("Goldmend cracks", () => {
  it.each(IDS)("shares 5, 8 and 11 cracks over %s's front", (id) => {
    for (const stage of [1, 2, 3]) {
      const layers = front(id, stage);
      const share = crackShare(
        parts(id).filter((p) => layers[p]),
        stage,
      );
      const total = [...share.values()].reduce((a, b) => a + b, 0);
      expect(total, `${id} ${stage}`).toBe(CRACKS_AT[stage]);
      for (const [part, n] of share)
        if (n)
          expect(layers[part], `${id} ${stage} ${part}`).toContain(
            `data-crack="${part}"`,
          );
    }
  });

  it.each(IDS)("keeps %s's earlier cracks where they were", (id) => {
    const one = front(id, 1),
      three = front(id, 3);
    for (const part of parts(id))
      for (const d of golds(one[part]))
        expect(golds(three[part]), `${id} ${part}`).toContain(d);
  });

  it("draws each line tapering to a point, with jags", () => {
    const lines = Object.values(front("lumoth", 3)).flatMap(golds);
    expect(lines.length).toBeGreaterThanOrEqual(CRACKS_AT[3]);
    for (const d of lines) {
      const pts = d
        .replace(/[MZ]/g, "")
        .split("L")
        .map((p) => p.trim());
      const half = pts.length / 2;
      // Both sides meet at each end: the line comes to a point.
      expect(pts[0], d).toBe(pts[pts.length - 1]);
      expect(pts[half - 1], d).toBe(pts[half]);
      // At least three jags: four points a side.
      expect(half, d).toBeGreaterThanOrEqual(4);
    }
  });

  it("branches about half the cracks", () => {
    const lines = IDS.flatMap((id) => {
      const layers = front(id, 3);
      return parts(id).map((p) => golds(layers[p]).length);
    }).reduce((a, b) => a + b, 0);
    const cracks = IDS.length * CRACKS_AT[3];
    expect(lines).toBeGreaterThan(cracks * 1.25);
    expect(lines).toBeLessThan(cracks * 1.75);
  });

  it("draws each crack as a dark edge round a wide gold line round a light core", () => {
    const body = front("terradon", 2).body;
    const edge = body.indexOf(`fill="${GLAZE.crackEdge}"`),
      gold = body.indexOf(`fill="${GLAZE.amber}"`),
      core = body.indexOf(`fill="#fff2c4"`);
    expect(edge).toBeGreaterThanOrEqual(0);
    expect(gold).toBeGreaterThan(edge);
    expect(core).toBeGreaterThan(gold);
    // The edge shows past the gold on both sides.
    expect(CRACK.edge - CRACK.gold).toBeGreaterThanOrEqual(2);
  });

  it("lights the gold only at Stage III", () => {
    const lit = `class="lume" data-lume="pulse" data-i="4" data-color="${GLAZE.amber}"`;
    const at = (stage: number) =>
      Object.values(front("terradon", stage)).join("");
    expect(at(2)).not.toContain(lit);
    expect(at(3)).toContain(lit);
  });
});
