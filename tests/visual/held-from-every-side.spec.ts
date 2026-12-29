import { expect, test, type Page } from "@playwright/test";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  CREATURE_VIEWBOX,
  creatureSvg,
} from "../../apps/client/src/creature-design";
import "../../apps/client/src/skins/tailored/index";

/**
 * What a champion holds, its own thing or a costume's, is seen from the front
 * and from the side alike (owner, 28 Dec: Pyranda's coats covered its chestnut
 * from the front, and only the side view showed it). Each piece the art marks
 * (`data-held`, `data-prop`) is looked for in the finished picture, under all
 * that lies over it. HELD_SIDES_MEASURE=1 lists every share instead of judging.
 */
const VIEWS = ["down", "left", "right"] as const;
type View = (typeof VIEWS)[number];
/** Pixels across the picture: about a champion's size in the Lobby. */
const SIZE = 260;
/** Pictures sent to the page at once. */
const BATCH = 60;
/**
 * The least of its own thing a costume leaves in sight, as a share of what the
 * champion's own look shows of it in that view.
 */
const OWN_SEEN = 0.55;
/** The least of a costume's own prop that shows, as a share of the prop. */
const PROP_SEEN = 0.15;

/**
 * Things worn on the back or behind the hip: from the front the body hides
 * them, as it should, and in most of them a strap still shows.
 */
const ON_THE_BACK = new Set([
  "bottari",
  "buk",
  "first-aid",
  "greenhouse",
  "greens",
  "hull",
  "obelisk",
  "pack",
  "propeller-pack",
  "quiver",
  "satchel",
  "tracks",
  "wheel",
]);
/** Parts of a prop that a view hides; the rest of it is judged as all are. */
const HIDDEN_PART: Record<string, View[]> = {
  // Under the far sleeve in profile; the parasol itself shows.
  "pangrove-wa-no-kokoro wagasa-handle": ["left", "right"],
};
/**
 * Costumes that put something else in place of what the champion holds, in a
 * drawing with no mark on it: what that is. Each was looked at from the front
 * and from the side (29 Dec). A new costume marks its prop (`slungProp`).
 */
const IN_ITS_PLACE: Record<string, string> = {
  "tidefin-nova-vanguard": "a ray blade",
  "tidefin-sky-pirates": "a cutlass",
  "tidefin-stars-stripes": "a surfboard",
  "tidefin-hydro-frame": "a turbine board",
  "tidefin-moontide": "a pick",
  "tidefin-goldmend": "a jug",
  "duskveil-abyssal-expedition": "a diver's lamp",
  "duskveil-nova-vanguard": "a crystal lamp",
  "duskveil-sky-pirates": "a glass float in its net",
  "duskveil-hon-viet": "a revolving lantern",
  "duskveil-stars-stripes": "a street lamp",
  "duskveil-wa-no-kokoro": "a paper lantern that winks",
  "duskveil-arirang": "a gourd of blue fire",
  "duskveil-alma-mexicana": "a basket of marigolds",
  "duskveil-phantom-os": "a little screen",
  "duskveil-eclipse": "a barred lamp",
  "duskveil-goldmend": "a moon in a gold lantern",
  "pyranda-stars-stripes": "a mitt and a baseball",
  "pyranda-starlight-idol": "the chestnut on its chain",
  "pyranda-alma-mexicana": "an ear of corn",
  "pyranda-harvest-moon": "a scarecrow's lamp",
  "pyranda-goldmend": "a teapot",
  "astrabun-abyssal-expedition": "a pearl staff",
  "astrabun-nova-vanguard": "a comet staff",
  "astrabun-sky-pirates": "a net on a pole",
  "astrabun-hon-viet": "a rabbit lantern",
  "astrabun-hero-squad": "a steel mallet",
  "astrabun-neon-campus": "a telescope",
  "astrabun-stars-stripes": "a magician's wand",
  "astrabun-starlight-idol": "a light stick",
  "astrabun-alma-mexicana": "a piñata stick",
  "astrabun-warp-unit": "a machine mallet",
  "astrabun-full-moon": "a spear",
  "astrabun-goldmend": "a mortar and pestle",
};

interface Look {
  name: string;
  view: View;
  svg: string;
}
/** The mark on what the champion itself holds. */
const OWN = 'data-held="1"';
/**
 * How much of each marked piece shows, 0 to 1, by its mark: of several with one
 * mark, the biggest (Tidefin's blade, not the belt it hangs on, which goes
 * under a coat).
 */
type Shown = Record<string, number>;

const looks: Look[] = [
  ...Object.keys(CHARACTERS).map((id) => ({ id, skin: null })),
  ...CHAMPION_SKINS.map(({ id: skin, champion: id }) => ({ id, skin })),
].flatMap(({ id, skin }) =>
  VIEWS.map((view) => ({
    name: skin ?? id,
    view,
    svg: creatureSvg(
      id as CharacterId,
      view,
      undefined,
      CREATURE_VIEWBOX,
      "normal",
      skin ? { skin, stage: 1 } : null,
    ),
  })),
);

const marksOf = (views: Record<View, Shown>) => [
  ...new Set(VIEWS.flatMap((view) => Object.keys(views[view]))),
];

const measure = (page: Page, batch: Look[]) =>
  page.evaluate(
    async ({ batch, SIZE }) => {
      const pen = new OffscreenCanvas(SIZE, SIZE).getContext("2d", {
        willReadFrequently: true,
      })!;
      const pixels = async (svg: string, css = "") => {
        const image = new Image();
        image.src =
          "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(
            svg.replace(/<svg([^>]*)>/, `<svg$1><style>${css}</style>`),
          );
        await image.decode();
        pen.clearRect(0, 0, SIZE, SIZE);
        pen.drawImage(image, 0, 0, SIZE, SIZE);
        return pen.getImageData(0, 0, SIZE, SIZE).data;
      };
      const out: Record<string, number>[] = [];
      for (const { svg } of batch) {
        const shown: Record<string, number> = {},
          biggest: Record<string, number> = {};
        if (/data-(?:held|prop)="/.test(svg)) {
          const whole = await pixels(svg);
          let count = 0;
          const numbered = svg.replace(
            /data-(?:held|prop)="[^"]*"/g,
            (mark) => `${mark} data-nth="${count++}"`,
          );
          const nth = [...svg.matchAll(/data-(?:held|prop)="[^"]*"/g)];
          for (const [n, [mark]] of nth.entries()) {
            const piece = `[data-nth="${n}"]`,
              // A clip or a mask with nothing in it would hide what it cuts.
              cuts =
                "clipPath,clipPath *,mask,mask *{visibility:visible!important}",
              alone = await pixels(
                numbered,
                `svg *{visibility:hidden}${piece},${piece} *{visibility:visible!important}${cuts}`,
              ),
              without = await pixels(
                numbered,
                `${piece},${piece} *{visibility:hidden!important}${cuts}`,
              );
            let all = 0,
              seen = 0;
            for (let i = 0; i < whole.length; i += 4) {
              if (alone[i + 3]! < 128) continue;
              all++;
              const off = [0, 1, 2, 3].reduce(
                (sum, c) => sum + Math.abs(whole[i + c]! - without[i + c]!),
                0,
              );
              if (off > 24) seen++;
            }
            if (all < (biggest[mark] ?? 0)) continue;
            biggest[mark] = all;
            shown[mark] = all ? seen / all : 0;
          }
        }
        out.push(shown);
      }
      return out;
    },
    { batch, SIZE },
  );

test("what is held shows from the front and from the side", async ({
  page,
}) => {
  // Three views of each of some 520 looks: a minute here, longer on CI.
  test.setTimeout(300_000);
  await page.route("**/held-sides-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/held-sides-page");
  const shown = new Map<string, Record<View, Shown>>();
  for (let i = 0; i < looks.length; i += BATCH) {
    const batch = looks.slice(i, i + BATCH);
    for (const [at, pieces] of (await measure(page, batch)).entries()) {
      const { name, view } = batch[at]!;
      shown.set(name, { ...shown.get(name)!, [view]: pieces });
    }
  }
  expect(shown.size).toBe(looks.length / VIEWS.length);
  if (process.env.HELD_SIDES_MEASURE) {
    for (const [name, views] of shown)
      for (const mark of marksOf(views))
        console.log(
          `HS ${name} ${mark} ${VIEWS.map((view) => (views[view][mark] ?? -1).toFixed(2)).join(" ")}`,
        );
    return;
  }
  const wrong: string[] = [];
  for (const [name, views] of shown) {
    const own = shown.get(name.split("-")[0]!)!,
      marks = marksOf(views);
    if (OWN in own.down && !marks.length && !(name in IN_ITS_PLACE))
      wrong.push(`${name}: holds nothing its art marks (IN_ITS_PLACE)`);
    for (const mark of marks) {
      const prop = /data-prop="(.*)"/.exec(mark)?.[1];
      if (prop && ON_THE_BACK.has(prop)) continue;
      // Only the belt of what it put away is left, under the coat.
      if (mark === OWN && name in IN_ITS_PLACE) continue;
      for (const view of VIEWS) {
        if (HIDDEN_PART[`${name} ${prop}`]?.includes(view)) continue;
        const share = views[view][mark] ?? 0,
          least = prop ? PROP_SEEN : OWN_SEEN * (own[view][mark] ?? 0);
        if (share < least)
          wrong.push(
            `${name}, ${view}: ${mark} shows ${share.toFixed(2)} of itself, under ${least.toFixed(2)}`,
          );
      }
    }
  }
  expect(wrong).toEqual([]);
});
