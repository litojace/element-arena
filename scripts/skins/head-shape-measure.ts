// Measures each champion's head outline per view from its art: used by
// scripts/skins/measure-heads.ts to write apps/client/src/skins/head-shape.ts,
// and by tests/visual/costume-fit.spec.ts to check that table against the art.
import type { CharacterId } from "@arena/shared";
import { HEAD_MARK } from "../../apps/client/src/art/head-mark";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";

export const HEAD_ROWS = { step: 2, count: 44 };
const VIEWS = ["down", "left", "right", "up"] as const;

/** The head's layer without the pieces marked as no part of its outline. */
export function withoutMarks(svg: string) {
  for (;;) {
    const at = svg.indexOf(`<g ${HEAD_MARK}>`);
    if (at < 0) return svg;
    // To the group's own end, past any groups inside it.
    let depth = 0,
      i = -1;
    const tag = /<g[\s>]|<\/g>/g;
    tag.lastIndex = at;
    for (let m; (m = tag.exec(svg));) {
      depth += m[0] === "</g>" ? -1 : 1;
      if (depth === 0) {
        i = m.index + 4;
        break;
      }
    }
    if (i < 0) return svg;
    svg = svg.slice(0, at) + svg.slice(i);
  }
}

/** The head part and the eyes alone, per champion and view, as SVG. */
export function headShapeArt(ids: CharacterId[]) {
  return ids.flatMap((id) =>
    VIEWS.map((v) => {
      const r = creatureSvgRenderer(id, v, "normal", null);
      const vb = r().match(/viewBox="([^"]+)"/)![1];
      // From behind the eyes are hidden: the brow is the front's.
      const front = creatureSvgRenderer(id, "down", "normal", null);
      return {
        key: `${id}/${v}`,
        viewBox: vb,
        head: withoutMarks(r("head", vb)),
        eyes: front("eyes", vb),
        rows: HEAD_ROWS,
      };
    }),
  );
}

/** Runs in the browser: the outline's edges every `step` units from its top. */
export async function measureHeads(items: ReturnType<typeof headShapeArt>) {
  const K = 4;
  const out: Record<
    string,
    { top: number; brow: number; rows: [number, number][] }
  > = {};
  const c = document.createElement("canvas");
  const g = c.getContext("2d", { willReadFrequently: true })!;
  for (const it of items) {
    const [vx, vy, vw, vh] = it.viewBox.split(/\s+/).map(Number);
    const W = Math.round(vw * K),
      H = Math.round(vh * K);
    c.width = W;
    c.height = H;
    const alpha = async (svg: string) => {
      g.clearRect(0, 0, W, H);
      const im = new Image();
      im.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(
          svg.replace("<svg", `<svg width="${W}" height="${H}"`),
        );
      await im.decode();
      g.drawImage(im, 0, 0, W, H);
      return g.getImageData(0, 0, W, H).data;
    };
    const span = (
      d: Uint8ClampedArray,
      row: number,
    ): [number, number] | null => {
      let a = -1,
        z = -1;
      for (let x = 0; x < W; x++)
        if (d[(row * W + x) * 4 + 3] > 128) {
          if (a < 0) a = x;
          z = x;
        }
      return a < 0 ? null : [a, z + 1];
    };
    const head = await alpha(it.head);
    const eyes = await alpha(it.eyes);
    let top = 0;
    while (top < H && !span(head, top)) top++;
    let brow = 0;
    while (brow < H && !span(eyes, brow)) brow++;
    const u = (px: number, o: number) => Math.round((px / K + o) * 2) / 2;
    const topU = u(top, vy);
    const rows: [number, number][] = [];
    for (let i = 0; i < it.rows.count; i++) {
      const row = Math.round((topU - vy + i * it.rows.step) * K);
      const s = row < H ? span(head, row) : null;
      rows.push(s ? [u(s[0], vx), u(s[1], vx)] : [0, 0]);
    }
    out[it.key] = { top: topU, brow: u(brow, vy), rows };
  }
  return out;
}
