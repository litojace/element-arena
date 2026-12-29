import { expect, test, type Page } from "@playwright/test";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  creatureSvg,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  redesignOf,
  useRedesign,
} from "../../apps/client/src/champion-redesign/registry";

// Cindrake from behind, as the eye sees it (the owner, 28 Dec: the head hid
// the first plate, the tail lay over the last and wasn't in the middle).
const LOOKS = CHAMPION_SKINS.filter((s) => s.champion === "cindrake").map(
  ({ id }) => id,
);
const BARE = ["birthstone", "ashen", "coral", "lime-flame"].map(
  (look) => `cindrake-${look}`,
);
const PLATES = '[data-back-mark="plates"]';
/** The coat that shows between the head's edge and the first plate, in art units. */
const CLEAR = 1;

const picture = (skin: string, part?: CreaturePart) => {
  const before = redesignOf("cindrake") ?? null;
  useRedesign("cindrake", POLISHED.cindrake!);
  const svg = creatureSvg("cindrake", "up", part, undefined, "normal", {
    skin,
    stage: 1,
  });
  useRedesign("cindrake", before);
  return svg;
};
const styled = (svg: string, css: string) =>
  svg.replace(/(<svg[^>]*>)/, `$1<style>${css}</style>`);

/**
 * Which pixels, three to an art unit, are painted: in magenta alone (a soft
 * shade may lie on it), or at all.
 */
const painted = (page: Page, svg: string, magenta: boolean) =>
  page.evaluate(
    async ({ svg, magenta }) => {
      const image = new Image();
      image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
      await image.decode();
      const canvas = new OffscreenCanvas(600, 570);
      const pen = canvas.getContext("2d")!;
      pen.drawImage(image, 0, 0, canvas.width, canvas.height);
      const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
      const at: [number, number][] = [];
      for (let i = 0; i < data.length; i += 4)
        if (
          magenta
            ? data[i] > 170 && data[i + 1] < 85 && data[i + 2] > 170
            : data[i + 3] > 200
        )
          at.push([(i / 4) % 600, Math.floor(i / 4 / 600)]);
      return at;
    },
    { svg, magenta },
  );
/** The plates in flat magenta, without the fire under them. */
const PAINT = `${PLATES} [stroke]{stroke:#f0f!important}${PLATES} path:not([fill="none"]){fill:#f0f!important}`;

test("every plate shows whole, clear of the head and of the tail", async ({
  page,
}) => {
  for (const skin of BARE) {
    const alone = await painted(
      page,
      styled(picture(skin, "body"), PAINT),
      true,
    );
    expect(alone.length, skin).toBeGreaterThan(1500);
    const all = new Set(
      (await painted(page, styled(picture(skin), PAINT), true)).map(String),
    );
    const hidden = alone.filter((at) => !all.has(String(at)));
    expect(hidden.length / alone.length, skin).toBeLessThan(0.01);
    // The head's lower edge over the plates, and the plates' top.
    const over = (await painted(page, picture(skin, "head"), false)).filter(
      ([x]) => Math.abs(x - 300) < 30,
    );
    const edge = Math.max(...over.map(([, y]) => y)),
      top = Math.min(...alone.map(([, y]) => y));
    expect((top - edge) / 3, `${skin}: head to plates`).toBeGreaterThan(CLEAR);
  }
});

test("the tail starts in the middle of the back", async ({ page }) => {
  for (const skin of LOOKS) {
    // Its root's top, on the body: the tip and its flame are far to one side.
    const near = (await painted(page, picture(skin, "tail"), false)).filter(
      ([x]) => x > 210,
    );
    const top = Math.min(...near.map(([, y]) => y));
    const root = near.filter(([, y]) => y < top + 12).map(([x]) => x / 3);
    const middle = (Math.min(...root) + Math.max(...root)) / 2;
    expect(Math.abs(middle - 100), `${skin}: ${middle}`).toBeLessThan(10);
  }
});
