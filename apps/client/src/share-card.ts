import {
  CHARACTERS,
  type Fighter,
  type Snapshot,
} from "../../../packages/shared/src/index";
import { fighterTextureData } from "./fighter-art";
import { mvpOf } from "./results/end/match-record";
import { SHARE_SITE, shareLink, shownSite } from "./share-link";
import { locale, t } from "./i18n";

const W = 1200,
  H = 630;
/** Where the result card's QR code sits (tests read it back from here). */
export const RESULT_QR = { x: 1004, y: 22, size: 156 } as const;
const QR = RESULT_QR;
const hex = (n: number) => `#${n.toString(16).padStart(6, "0")}`;

/**
 * The pictures are in Poster, the look every player has (owner, 27 Nov
 * 2026; themes/poster/tokens.css): the element colour's dotted page, square
 * ink blocks with a hard shadow, Anton capitals. They were the old look's
 * navy gradients, rounded cards and system type (audit C11, C12).
 */
export const POSTER = {
  el: "#ffd65b",
  ink: "#0d0d0f",
  ink2: "#1e1e22",
  dim: "#d6d5dc",
  shadow: "rgba(0, 0, 0, 0.28)",
} as const;
/**
 * Chinese, Japanese and Korean letters on a card: Anton and Archivo have
 * none, so the language's own heavy cut draws them (themes/poster/fonts.css:
 * "Poster CJK", the phone's own fonts), as bold as Anton beside them.
 */
const CJK: Partial<Record<string, readonly [string, string]>> = {
  "zh-Hans": [
    '"Poster CJK SC", "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", ',
    '"PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", ',
  ],
  ja: [
    '"Poster CJK JP", "Hiragino Sans", "Noto Sans CJK JP", "Yu Gothic", ',
    '"Hiragino Sans", "Noto Sans CJK JP", "Yu Gothic", ',
  ],
  ko: [
    '"Poster CJK KR", "Apple SD Gothic Neo", "Noto Sans CJK KR", "Malgun Gothic", ',
    '"Apple SD Gothic Neo", "Noto Sans CJK KR", "Malgun Gothic", ',
  ],
};
const cjk = CJK[locale()];
export const DISPLAY = `"Anton", ${cjk?.[0] ?? ""}Impact, "Arial Narrow", sans-serif`;
export const BODY = `"Archivo", ${cjk?.[1] ?? ""}system-ui, sans-serif`;

/** Poster's two faces, loaded before drawing (a canvas draws with what is
 * loaded); after 1.5 s the card draws with the fallbacks. */
export async function posterFonts() {
  if (typeof document === "undefined" || !document.fonts) return;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('400 64px "Anton"'),
        document.fonts.load('700 24px "Archivo"'),
        document.fonts.load('500 20px "Archivo"'),
        // The language's heavy cut, for a CJK headline (local, never fetched).
        ...(cjk ? [document.fonts.load(`400 64px ${DISPLAY}`, "字")] : []),
      ]),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
  } catch {
    /* the fallbacks draw it */
  }
}

/** The page: the element colour with Poster's dots. */
export function posterPage(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = POSTER.el;
  g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(13, 13, 15, 0.1)";
  for (let y = 11; y < h; y += 22)
    for (let x = 11; x < w; x += 22) {
      g.beginPath();
      g.arc(x, y, 2.2, 0, Math.PI * 2);
      g.fill();
    }
}

/** A square block with Poster's hard shadow. */
export function posterBlock(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string = POSTER.ink,
) {
  g.fillStyle = POSTER.shadow;
  g.fillRect(x + 8, y + 8, w, h);
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);
}

/** A label in the element colour on an ink block ("TUSSLETAILS"). */
export function posterTag(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
) {
  g.save();
  g.font = `400 24px ${DISPLAY}`;
  g.letterSpacing = "3px";
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  const w = g.measureText(text).width + 28;
  posterBlock(g, x, y, w, 42);
  g.fillStyle = POSTER.el;
  g.fillText(text, x + 14, y + 31);
  g.restore();
  return w;
}

/** Sides as the card shows them: you (and your partner) first. */
function sides(state: Snapshot, myId: string) {
  const me = state.players.find((p) => p.id === myId);
  const team = (p: Fighter) =>
    p.team ?? (state.players.indexOf(p) % 2 === 0 ? 0 : 1);
  if (state.mode === "ffa" || !me)
    return [...state.players].sort(
      (a, b) => (state.scores[b.id] ?? 0) - (state.scores[a.id] ?? 0),
    );
  return [
    ...state.players.filter((p) => team(p) === team(me)),
    ...state.players.filter((p) => team(p) !== team(me)),
  ];
}

/** The words on the card and in the share message. */
export function shareSummary(state: Snapshot, myId: string) {
  const me = state.players.find((p) => p.id === myId);
  const team = (p: Fighter) =>
    p.team ?? (state.players.indexOf(p) % 2 === 0 ? 0 : 1);
  const won =
    state.mode === "teams"
      ? !!me && state.winnerTeam === team(me)
      : state.winner === myId;
  const mine =
    state.mode === "teams" && me
      ? (state.teamScores?.[team(me)] ?? 0)
      : (state.scores[myId] ?? 0);
  const best =
    state.mode === "teams" && me
      ? Math.max(
          ...(state.teamScores ?? [0, 0]).filter((_, t) => t !== team(me)),
        )
      : Math.max(
          0,
          ...state.players
            .filter((p) => p.id !== myId)
            .map((p) => state.scores[p.id] ?? 0),
        );
  const others = state.players.filter((p) => p.id !== myId);
  const versus =
    state.mode === "teams" && me
      ? others
          .filter((p) => team(p) !== team(me))
          .map((p) => p.name)
          .join(" & ")
      : others.map((p) => p.name).join(", ");
  const score = { mine, best };
  const headline = won
    ? state.mode === "ffa"
      ? t("misc.share.lastStanding")
      : t("misc.share.victory", score)
    : t("misc.share.foughtHard", score);
  const fighter = me ? CHARACTERS[me.character].name : "";
  const text = won
    ? fighter
      ? t("misc.share.wonWith", { ...score, versus, fighter })
      : t("misc.share.won", { ...score, versus })
    : t("misc.share.lost", { ...score, versus });
  return { won, headline, text, versus };
}

/** A picture to draw on a card. `cors`: ask another origin for it with
 * CORS, so drawing it keeps the canvas exportable. */
export function loadImage(src: string, cors = false) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    if (cors) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** The YOU tag, tucked into its block's corner under the color band; a wide
 * word (Japanese) is written smaller, clear of the champion's ears. */
export const YOU_TAG = { dx: 10, y: 208, h: 30, word: 52 } as const;
/** The champions' pictures: at most this big, all standing on one line. */
const PORTRAIT = { size: 176, stand: 410 } as const;

/** Draw the result card onto a 1200×630 canvas (the usual link-preview size). */
export async function drawShareCard(
  canvas: HTMLCanvasElement,
  state: Snapshot,
  myId: string,
  site: string,
  withArt = true,
) {
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d")!;
  const { headline } = shareSummary(state, myId);
  await posterFonts();
  posterPage(g, W, H);
  g.textBaseline = "alphabetic";
  posterTag(g, "TUSSLETAILS", 60, 34);
  // The headline in Anton capitals, clear of the code's label on the right.
  // Vietnamese capitals stack their marks (Ế) above the cap height: a size
  // smaller keeps them off the tag above.
  g.fillStyle = POSTER.ink;
  g.textAlign = "left";
  const top = locale() === "vi" ? 72 : 84;
  g.fillText(
    fitFont(g, headline.toUpperCase(), QR.x - 200 - 60, 400, top, 44, DISPLAY),
    60,
    160,
  );
  // The fighters, each on an ink block with their colour along its top.
  const list = sides(state, myId);
  const slot = (W - 120) / list.length;
  const mvp = mvpOf(state.players);
  for (const [i, p] of list.entries()) {
    const c = CHARACTERS[p.character];
    const x = 60 + i * slot,
      cx = x + slot / 2,
      bw = slot - 24;
    posterBlock(g, x + 4, 196, bw, 330);
    // The colour band inside the ink's edge, so a yellow fighter's (Voltkit)
    // still reads on the yellow page.
    g.fillStyle = hex(c.color);
    g.fillRect(x + 10, 202, bw - 12, 6);
    if (p.id === myId) {
      g.save();
      g.letterSpacing = "2px";
      const you = fitFont(
        g,
        t("misc.share.you").toUpperCase(),
        YOU_TAG.word,
        400,
        20,
        14,
        DISPLAY,
      );
      const word = g.measureText(you);
      const tw = word.width + 20;
      // The word's own height in the middle, whatever its size or marks.
      const middle =
        YOU_TAG.y +
        (YOU_TAG.h +
          word.actualBoundingBoxAscent -
          word.actualBoundingBoxDescent) /
          2;
      g.fillStyle = POSTER.el;
      g.fillRect(x + YOU_TAG.dx, YOU_TAG.y, tw, YOU_TAG.h);
      g.fillStyle = POSTER.ink;
      g.fillText(you, x + YOU_TAG.dx + 10, middle);
      g.restore();
    }
    if (withArt) {
      try {
        const img = await loadImage(fighterTextureData(p.character));
        const size = Math.min(PORTRAIT.size, bw - 40);
        g.drawImage(img, cx - 2 - size / 2, PORTRAIT.stand - size, size, size);
      } catch {
        /* the card still works without the picture */
      }
    }
    g.textAlign = "center";
    g.fillStyle = "#ffffff";
    g.fillText(
      fitFont(g, p.name.toUpperCase(), bw - 30, 400, 34, 22, DISPLAY),
      cx - 2,
      448,
    );
    g.fillStyle = hex(c.color);
    g.font = `700 18px ${BODY}`;
    g.fillText(c.name.toUpperCase(), cx - 2, 476);
    g.fillStyle = POSTER.dim;
    const stats = {
      rounds: state.scores[p.id] ?? 0,
      dmg: Math.round(p.stats.dealt),
      kos: p.stats.kos ?? 0,
    };
    const line = t(
      state.mode === "ffa" ? "misc.share.statsRounds" : "misc.share.stats",
      stats,
    );
    const numbers =
      p.id === mvp?.id ? t("misc.share.mvp", { stats: line }) : line;
    g.fillText(fitFont(g, numbers, bw - 26, 500, 18, 12), cx - 2, 506);
    g.textAlign = "left";
  }
  g.fillStyle = POSTER.ink;
  g.font = `400 30px ${DISPLAY}`;
  g.letterSpacing = "1px";
  g.fillText(
    t("misc.share.playFree", {
      site: shownSite(site).toUpperCase(),
    }).toUpperCase(),
    60,
    590,
  );
  g.letterSpacing = "0px";
  // Top right, clear of the headline and the fighters: a camera opens the
  // game from the picture.
  await drawScanToPlay(
    g,
    shareLink("result", site),
    QR.x,
    QR.y,
    QR.size,
    "left",
  );
  return canvas;
}

/** Shorten a name to fit a width. */
export function fit(g: CanvasRenderingContext2D, text: string, width: number) {
  if (g.measureText(text).width <= width) return text;
  let t = text;
  while (t.length > 1 && g.measureText(`${t}…`).width > width)
    t = t.slice(0, -1);
  return `${t}…`;
}

/** The biggest font (from `max` down to `min` px) that fits `text` in
 * `width`; at `min` the words are shortened as a last resort. */
export function fitFont(
  g: CanvasRenderingContext2D,
  text: string,
  width: number,
  weight: number,
  max: number,
  min: number,
  family = BODY,
) {
  let size = max;
  g.font = `${weight} ${size}px ${family}`;
  while (size > min && g.measureText(text).width > width) {
    size -= 2;
    g.font = `${weight} ${size}px ${family}`;
  }
  return fit(g, text, width);
}

function toBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob | null>((resolve) => {
    try {
      canvas.toBlob(resolve, "image/png");
    } catch {
      resolve(null);
    }
  });
}

/**
 * Share a picture: it opens large (share-preview.ts) with the ways this
 * device has to keep it: the share sheet, a download, or a long press.
 * `draw(withArt)` draws the canvas; it is asked again without art if the
 * browser refuses to export the first one (some refuse a canvas with SVG
 * drawn on it).
 */
export async function sharePicture(
  draw: (withArt: boolean) => Promise<HTMLCanvasElement>,
  o: { file: string; text: string; title?: string; label: string },
): Promise<"shown" | "failed"> {
  let blob = await toBlob(await draw(true));
  if (!blob) blob = await toBlob(await draw(false));
  if (!blob) return "failed";
  const { showSharePreview } = await import("./share-preview");
  // Resolves once the picture is closed.
  await showSharePreview({ ...o, blob });
  return "shown";
}

/** The QR code and its label in a corner of a card (share-qr.ts, loaded
 * with the picture). */
export async function drawScanToPlay(
  g: CanvasRenderingContext2D,
  link: string,
  x: number,
  y: number,
  size: number,
  label: "above" | "left" = "above",
) {
  const { drawQr } = await import("./share-qr");
  g.save();
  g.textBaseline = "alphabetic";
  // Ink on the element colour's page (Poster).
  g.fillStyle = POSTER.ink;
  g.font = `400 22px ${DISPLAY}`;
  g.letterSpacing = "2px";
  if (label === "above") {
    g.textAlign = "center";
    g.fillText(t("misc.share.scan").toUpperCase(), x + size / 2, y - 12);
  } else {
    g.textAlign = "right";
    g.fillText(t("misc.share.scanTop").toUpperCase(), x - 18, y + size / 2 - 6);
    g.fillText(
      t("misc.share.scanBottom").toUpperCase(),
      x - 18,
      y + size / 2 + 20,
    );
  }
  g.restore();
  return drawQr(g, link, x, y, size);
}

/** Share a match result (the results screen's Share). */
export async function shareResult(
  state: Snapshot,
  myId: string,
  site = SHARE_SITE,
): Promise<"shown" | "failed"> {
  const { text } = shareSummary(state, myId);
  const canvas = document.createElement("canvas");
  return sharePicture(
    (withArt) => drawShareCard(canvas, state, myId, site, withArt),
    {
      file: "element-arena-result.png",
      text: `${text} ${site}`,
      label: t("misc.share.label"),
    },
  );
}
