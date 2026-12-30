import type { Page } from "playwright";

/** From so much of 255 on it is fire and no haze; so many dots of haze round it
 *  are its own. */
const EDGE = { solid: 110, soft: 3 } as const;
/** What is this dark is the line round a hole; it and the flame's own are at
 *  most so many dots wide; what is filled is at least so hot, and smoothed so
 *  many times. */
const HOLES = { dark: 88, line: 30, own: 13, least: 100, smooth: 90 } as const;
/** A painted flame with its largest piece only, and no hole in it: what came
 *  loose from it is a round, dark drop, and near a face that reads as blood; a
 *  hole with its line round it is a loop of wire. */
export async function oneBody(page: Page, png: Buffer): Promise<Buffer> {
  const url = await page.evaluate(
    async ({ from, solid, soft, dark, line, own, least, smooth }) => {
      const image = new Image();
      image.src = from;
      await image.decode();
      const canvas = document.createElement("canvas"),
        [wide, tall] = [image.width, image.height];
      [canvas.width, canvas.height] = [wide, tall];
      const c = canvas.getContext("2d")!;
      c.drawImage(image, 0, 0);
      const picture = c.getImageData(0, 0, wide, tall),
        { data } = picture,
        piece = new Int32Array(wide * tall),
        sizes = [0];
      for (let start = 0; start < piece.length; start++) {
        if (piece[start] || data[start * 4 + 3] < solid) continue;
        const name = sizes.length,
          open = [start];
        let size = 0;
        piece[start] = name;
        while (open.length) {
          const at = open.pop()!,
            x = at % wide;
          size++;
          for (const next of [
            ...(x > 0 ? [at - 1] : []),
            ...(x < wide - 1 ? [at + 1] : []),
            ...[at - wide, at + wide],
          ])
            if (piece[next] === 0 && data[next * 4 + 3] >= solid) {
              piece[next] = name;
              open.push(next);
            }
        }
        sizes.push(size);
      }
      const body = sizes.indexOf(Math.max(...sizes));
      piece.forEach((name, i) => {
        if (name !== body) data[i * 4 + 3] = 0;
      });
      /** From these on, through whatever `goes`, so many steps. */
      const spread = (
        from: number[],
        goes: (at: number) => boolean,
        steps = Infinity,
      ) => {
        const found = new Set(from);
        let edge = from;
        for (let step = 0; edge.length && step < steps; step++) {
          const next: number[] = [];
          for (const at of edge)
            for (const to of [
              ...(at % wide > 0 ? [at - 1] : []),
              ...(at % wide < wide - 1 ? [at + 1] : []),
              ...[at - wide, at + wide],
            ])
              if (to >= 0 && to < piece.length && !found.has(to) && goes(to)) {
                found.add(to);
                next.push(to);
              }
          edge = next;
        }
        return found;
      };
      const all = Array.from(piece.keys()),
        clear = (at: number) => piece[at] !== body,
        rim = all.filter((at) => {
          const [x, y] = [at % wide, Math.floor(at / wide)];
          return !x || !y || x === wide - 1 || y === tall - 1;
        }),
        outside = spread(rim.filter(clear), clear),
        // (The flame's own line stays whole beside it.)
        outline = spread([...outside], () => true, own),
        holes = all.filter((at) => clear(at) && !outside.has(at)),
        filled = spread(
          holes,
          (at) => data[at * 4] < dark && !outline.has(at),
          line,
        );
      // From its rim inward, as hot as what is round it; then smoothed.
      const heat = (at: number) => data[at * 4],
        round = (at: number) => [at - 1, at + 1, at - wide, at + wide],
        set = (at: number, to: number) => {
          for (let k = 0; k < 3; k++) data[at * 4 + k] = to;
          data[at * 4 + 3] = 255;
        },
        mean = (of: number[]) => of.reduce((sum, at) => sum + heat(at), 0);
      const open = new Set(filled);
      while (open.size) {
        const ring = [...open].filter((at) =>
          round(at).some((it) => !open.has(it)),
        );
        const heats = ring.map((at) => {
          const known = round(at).filter((it) => !open.has(it));
          return Math.max(least, mean(known) / known.length);
        });
        ring.forEach((at, i) => {
          set(at, heats[i]);
          open.delete(at);
        });
      }
      for (let i = 0; i < smooth; i++)
        for (const at of filled) set(at, Math.max(least, mean(round(at)) / 4));
      c.putImageData(picture, 0, 0);
      return canvas.toDataURL("image/png");
    },
    {
      from: `data:image/png;base64,${png.toString("base64")}`,
      ...EDGE,
      ...HOLES,
    },
  );
  return Buffer.from(url.split(",")[1], "base64");
}
