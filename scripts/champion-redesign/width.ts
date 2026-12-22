// How wide each redesign stands from the front, against today's drawing, in
// art units: solid ink only (no ground shadow, no soft glow).
//   npx tsx scripts/champion-redesign/width.ts
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../apps/client/src/champion-redesign/index";
import { withPage } from "./browser";
import { picture } from "./sheet";

const [X, Y, W, H] = [-20, -40, 240, 250];
/** How solid ink must be to count: past any glow, short of thin ice. */
const SOLID = 190;

await withPage({ width: 300, height: 300, scale: 1 }, async (page) => {
  const span = (svg: string) =>
    page.evaluate(
      async ([svg, W, H, SOLID]) => {
        const image = new Image(W, H);
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        await image.decode();
        const g = new OffscreenCanvas(W, H).getContext("2d")!;
        g.drawImage(image, 0, 0, W, H);
        const { data } = g.getImageData(0, 0, W, H);
        let [x0, x1] = [W, 0];
        for (let i = 3; i < data.length; i += 4)
          if (data[i] >= SOLID) {
            const x = ((i - 3) / 4) % W;
            x0 = Math.min(x0, x);
            x1 = Math.max(x1, x + 1);
          }
        return [x0, x1];
      },
      [svg, W, H, SOLID] as const,
    );
  for (const id of Object.keys(CHARACTERS) as CharacterId[])
    for (const design of [null, REDESIGNS[id]]) {
      if (design === undefined) continue;
      const [x0, x1] = await span(
        picture(id, design, { shadow: false, viewBox: `${X} ${Y} ${W} ${H}` }),
      );
      console.log(
        id,
        design ? "new" : "today",
        x1 - x0,
        `(${x0 + X - 100} to ${x1 + X - 100})`,
      );
    }
});
