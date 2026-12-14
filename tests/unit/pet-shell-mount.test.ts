import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import {
  petLayers,
  PET_VIEWS,
  type PetLayerName,
  type PetView,
} from "../../apps/client/src/pets/pet-art";

// A piece that stands on a Shellkin's shell stands on its centre scute in
// every view (owner, 14 Dec: "sao cái tháp trên mai rùa vẫn còn lệch vậy,
// ở góc 45 độ"). Measured on the drawings: the centre scute as the shell
// draws it, against the piece's foot as it draws it, within 1 px on the
// review sheets (260 px for the 100-unit box at 1×).
const TOLERANCE = 100 / 260;

const layer = (id: string, view: PetView, name: PetLayerName) =>
  petLayers(PET_SKIN_BY_ID[id]!, "t", view)
    .layers.filter(([n]) => n === name)
    .map(([, svg]) => svg)
    .join("");

/** The centre scute's middle: of the shell's plates, the highest with a flat top edge. */
function centreScuteX(body: string) {
  const plates = [...body.matchAll(/<polygon points="([^"]+)"/g)].map((m) =>
    m[1]!.split(" ").map((q) => q.split(",").map(Number) as [number, number]),
  );
  let best: { y: number; x: number } | undefined;
  for (const pts of plates) {
    const top = Math.min(...pts.map(([, y]) => y));
    const xs = pts.filter(([, y]) => y === top).map(([x]) => x);
    if (xs.length < 2) continue;
    if (!best || top < best.y)
      best = { y: top, x: xs.reduce((a, b) => a + b, 0) / xs.length };
  }
  if (!best) throw new Error("no flat-topped plate in the shell's drawing");
  return best.x;
}

/** The sea fan's foot: its stem, a short upright stroke from the shell. */
function fanFootX(svg: string) {
  const m = svg.match(/<path d="M([\d.]+) ([\d.]+) L \1 ([\d.]+)"/);
  if (!m) throw new Error("no sea-fan stem in the drawing");
  return Number(m[1]);
}

/** The turret's middle: its wall, a box from its foot up to its battlements. */
function turretX(svg: string) {
  const m = svg.match(
    /<path d="M([\d.]+) ([\d.]+) L \1 ([\d.]+) L ([\d.]+) \3 L \4 \2/,
  );
  if (!m) throw new Error("no turret wall in the drawing");
  return (Number(m[1]) + Number(m[4])) / 2;
}
/** The pennant's pole top: the ball the pennant hangs from. */
function poleTopX(svg: string) {
  const m = svg.match(/<circle cx="([\d.]+)" cy="[\d.]+" r="1.5"/);
  if (!m) throw new Error("no pole top in the pennant's drawing");
  return Number(m[1]);
}

describe("a piece on a Shellkin's shell", () => {
  it.each(PET_VIEWS)(
    "Ancient Leviathan's sea fan stands on the centre scute (%s)",
    (view) => {
      const id = "pet-shellkin-leviathan";
      const scute = centreScuteX(layer(id, view, "body"));
      const foot = fanFootX(layer(id, view, "accTop"));
      expect(
        Math.abs(foot - scute),
        `${view}: fan ${foot}, scute ${scute}`,
      ).toBeLessThan(TOLERANCE);
    },
  );
  it.each(PET_VIEWS)(
    "Golden Fortress's turret and pennant stand on the centre scute (%s)",
    (view) => {
      const id = "pet-shellkin-fortress";
      const scute = centreScuteX(layer(id, view, "body"));
      const turret = turretX(layer(id, view, "body"));
      const pole = poleTopX(layer(id, view, "accTop"));
      expect(
        Math.abs(turret - scute),
        `${view}: turret ${turret}, scute ${scute}`,
      ).toBeLessThan(TOLERANCE);
      expect(
        Math.abs(pole - scute),
        `${view}: pole ${pole}, scute ${scute}`,
      ).toBeLessThan(TOLERANCE);
    },
  );
});
