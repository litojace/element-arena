import { describe, expect, it } from "vitest";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { readBefore, type Paper } from "../visual/comic-reading-order";
import {
  breakInto,
  piecesOf,
} from "../../apps/client/src/story/comic/bubbles/line-breaks";
import { WHOLE_WORDS } from "../../apps/client/src/story/comic/bubbles/whole-words";
import { bodyOf } from "../../apps/client/src/story/comic/bubbles/figure-body";
import { firstLines } from "../../apps/client/src/story/comic/bubbles/names";
import {
  apart,
  holds,
  rimAt,
  stepAt,
  type Oval,
  type Point,
} from "../../apps/client/src/story/comic/bubbles/oval";
import {
  burstPath,
  ovalPath,
  tailPath,
} from "../../apps/client/src/story/comic/bubbles/outline";
import type {
  Figure,
  PanelMap,
} from "../../apps/client/src/story/comic/bubbles/panel-map";
import { finish } from "../../apps/client/src/story/comic/bubbles/in-slices";
import { nudged } from "../../apps/client/src/story/comic/bubbles/nudge";
import {
  aloneCost,
  amongCost,
  judge,
  trialsOf,
} from "../../apps/client/src/story/comic/bubbles/place-costs";
import { speakerIn } from "../../apps/client/src/story/comic/bubbles/panel-map";
import { placing } from "../../apps/client/src/story/comic/bubbles/placement";
import type { Speech } from "../../apps/client/src/story/comic/bubbles/speech";
import {
  alongTail,
  brushes,
  crossings,
  tailsCross,
  tailTo,
  toHead,
} from "../../apps/client/src/story/comic/bubbles/tail";
import {
  melts,
  VOICE_LOOKS,
} from "../../apps/client/src/story/comic/bubbles/voices";
import { GUESTS, isKeeper } from "../../apps/client/src/story/comic/cast";
import type { Guest } from "../../apps/client/src/story/comic/cast/guest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type {
  Comic,
  ComicBubble,
} from "../../apps/client/src/story/comic/comic-types";

// The story comic's bubbles (story/comic/bubbles/): the parts that need no
// page. How they look in every panel: tests/visual/comic-bubble-problems.ts.

const place = (...given: Parameters<typeof placing>) =>
  finish(placing(...given));

/** Letters all one width: enough to compare breaks by. */
const measure = (line: string) =>
  [...line].reduce((sum, c) => sum + (c.charCodeAt(0) >= 0x2e80 ? 12 : 6.6), 0);

describe("where a bubble's words break", () => {
  const broken = (text: string, count: number, locale = "en") =>
    breakInto(piecesOf(text, locale), count, measure)!.lines;

  it("makes a letterer's diamond, with no word left alone", () => {
    expect(broken("I dug the whole tunnel just to say hi.", 3)).toEqual([
      "I dug the",
      "whole tunnel just",
      "to say hi.",
    ]);
  });

  // Chapter 2's roof, 22 Dec: 船が見えるぞ！… / ところで、海はどっち？
  it("starts a line with the pause that begins its sentence", () => {
    expect(broken("船が見えるぞ！…ところで、海はどっち？", 2, "ja")).toEqual([
      "船が見えるぞ！",
      "…ところで、海はどっち？",
    ]);
    // One pause is never cut in two.
    for (const text of ["言ったけど……気にして", "有船！……大海"])
      for (const piece of piecesOf(text, "ja"))
        expect(piece).not.toMatch(/(?<!…)…$|^…(?!…)/u);
    expect(piecesOf("还没有。……", "zh-Hans").at(-1)).toMatch(/……$/u);
    expect(piecesOf("还没有。……", "zh-Hans").at(-1)).not.toMatch(/^…/u);
  });

  // Chapter 4's field and deck in Japanese, 22 Dec: 三百十二 / 匹.
  it("keeps a number with what it counts", () => {
    expect(piecesOf("三百十二匹、三百—", "ja")).toContain("三百十二匹、");
    expect(piecesOf("ここ何日も", "ja").join("|")).not.toMatch(/何\|日/u);
    expect(piecesOf("我有三个梦", "zh-Hans").join("|")).not.toMatch(/三\|个/u);
  });

  // Chapter 2's ending and tea bell, 23 Dec: 王室有 / 令：, 下午茶的 / 钟，.
  it("keeps a lone Chinese sign and its mark with the words it ends", () => {
    const lineStarts = (text: string) => piecesOf(text, "zh-Hans").join("|");
    expect(lineStarts("……王室有令：对不起。")).not.toContain("|令");
    expect(lineStarts("我一敲下午茶的钟，潮水就涨上来。")).not.toContain("|钟");
    // One that is a sentence of its own still may.
    expect(lineStarts("别动！停！")).toContain("|停！");
  });

  // Chapter 2's roof and tide, 23 Dec: 乗 / 組員名簿, もう / 一回.
  it("keeps a Japanese word whole that the segmenter cuts", () => {
    const pieces = (text: string) => piecesOf(text, "ja").join("|");
    expect(pieces("これは乗組員名簿だ")).toContain("乗組員");
    expect(pieces("もう一回すべる")).toContain("もう一");
  });

  // Chapter 4 in Japanese and Chinese, 23 Dec: あっちだけ、お / 日さまが,
  // 闻到麻 / 糬香了, 却再也听 / 不见.
  it("never cuts a polite word, mochi or a verb that can't", () => {
    const cut = (text: string, locale: string) =>
      piecesOf(text, locale).join("|");
    expect(cut("なんであっちだけ、お日さまが出てるんだ？", "ja")).toContain(
      "、|お日さまが",
    );
    expect(cut("何でもお見通しのわたし。", "ja")).toContain("|お見通しの");
    expect(cut("那边就闻到麻薯香了", "zh-Hans")).toContain("麻薯");
    expect(cut("以前切磋留下来的残影", "zh-Hans")).toContain("残影");
    expect(cut("村里人正轮班坐在上面", "zh-Hans")).toContain("轮班");
    expect(cut("却再也听不见对方的音。", "zh-Hans")).toContain("|听不见|");
    // Another word before 不见 stays apart, and a lost child whole.
    expect(cut("现在不见咯。", "zh-Hans")).toBe("现在|不见咯。");
    expect(cut("まいごのほう", "ja")).toBe("まいごのほう");
  });

  // Chapter 4 in Vietnamese, 23 Dec: nó trong miệng. Ồn. / Sai.
  it("keeps the two words of a no-break space together", () => {
    expect(piecesOf("Ồn.\u00a0Sai. Rồi", "vi")).toEqual([
      "Ồn.\u00a0Sai. ",
      "Rồi",
    ]);
  });

  // Chapter 4's sheets, 24 Dec: 好吧，被 / 你抓到了, 好几天都没 / 人醒过了,
  // Snoozaku打了 / 个哈欠, いいものをあげた / 子, まちがった / 音.
  it("leaves no leaning word behind at a line's end", () => {
    const cut = (text: string, locale: string) =>
      piecesOf(text, locale).join("|");
    expect(cut("好吧，被你抓到了。", "zh-Hans")).toContain("|被你抓");
    expect(cut("好几天都没人醒过了。", "zh-Hans")).toContain("没人醒过了");
    expect(cut("Snoozaku打了个哈欠。", "zh-Hans")).toContain("打了个哈欠");
    expect(cut("往上走，得穿过天文台。", "zh-Hans")).toContain("得穿过");
    expect(cut("Snoozakuにいいものをあげた子、", "ja")).toContain("あげた子、");
    expect(cut("…まちがった音。", "ja")).toBe("…まちがった音。");
  });

  // The finale's seed, 23 Dec: 身を乗り / 出して, 听小 / 宝宝.
  it("never breaks inside a word of the table", () => {
    const text = {
      ja: "身を乗り出して、ストーンウール谷の闘技場で追い払った。",
      "zh-Hans": "听小宝宝唱歌跑调，撼动了岩绒谷。",
    };
    const ends = (locale: keyof typeof text) => {
      let at = 0;
      return piecesOf(text[locale], locale).map((piece) =>
        text[locale].slice(0, (at += piece.length)),
      );
    };
    for (const locale of ["ja", "zh-Hans"] as const) {
      const inside = WHOLE_WORDS[locale].flatMap((word) => {
        const from = text[locale].indexOf(word);
        return from < 0
          ? []
          : [...word]
              .slice(1)
              .map((_, i) => text[locale].slice(0, from + i + 1));
      });
      expect(inside.length).toBeGreaterThan(5);
      expect(ends(locale).at(-1)).toBe(text[locale]);
      expect(ends(locale).filter((end) => inside.includes(end))).toEqual([]);
    }
  });

  // The finale's seed in Chinese, 24 Dec: 从头到 / 尾都是！
  it("keeps a Chinese set phrase on one line", () => {
    const line = "原来它是在跟着唱！从头到尾都是！";
    expect(piecesOf(line, "zh-Hans").join("|")).toContain("|从头到尾");
  });

  // The finale in Japanese, 23 Dec: 種が / 山を動かすとは、こういうことじゃ。
  it("may always break after a comma", () => {
    const pieces = (text: string, locale: string) =>
      piecesOf(text, locale).join("|");
    expect(pieces("種が山を動かすとは、こういうことじゃ。", "ja")).toContain(
      "とは、|こういう",
    );
    expect(pieces("この子、まだ誰とも", "ja")).toContain("この子、|まだ|");
  });

  // Chapter 1's plans, 23 Dec: Kế hoạch / B, プラン / A, A / 计划.
  it("keeps a plan with its letter", () => {
    const plan = "Kế\u00a0hoạch\u00a0B";
    for (const locale of ["en", "es", "vi", "ko"])
      expect(piecesOf(`Tới ${plan} thôi.`, locale)).toEqual([
        "Tới ",
        `${plan} `,
        "thôi.",
      ]);
    expect(piecesOf("プランAで行く。", "ja").join("|")).toContain("プランA");
    expect(piecesOf("启动A计划。", "zh-Hans").join("|")).toContain("A计划");
  });

  it("starts a line with a new sentence where that costs little", () => {
    expect(broken("Hmph. Go somewhere else.", 2)[0]).toBe("Hmph.");
  });

  // Chapter 2's idol in Spanish, 22 Dec: ¡ALTO! ¡Por / orden real!
  it("never leaves a sentence's first word behind at a line's end", () => {
    expect(broken("¡ALTO! ¡Por orden real!", 2, "es")).toEqual([
      "¡ALTO!",
      "¡Por orden real!",
    ]);
    expect(broken("¡ALTO! ¡Por orden real!", 3, "es")).toEqual([
      "¡ALTO!",
      "¡Por orden",
      "real!",
    ]);
  });

  it("counts a word to a line as awkward, sentences whole or not", () => {
    const awkward = (text: string, count: number) =>
      breakInto(piecesOf(text, "en"), count, measure)!.awkward;
    // Each line ends a sentence, which is welcome where it isn't a column.
    expect(awkward("Up. Now. Run.", 3)).toBeGreaterThan(0);
    expect(awkward("Up now. Go on. Run fast.", 3)).toBeLessThan(0);
  });

  it("never starts a Chinese or Japanese line with a closing mark", () => {
    for (const locale of ["ja", "zh-Hans"] as const)
      for (const comic of COMICS)
        for (const b of comic.pages.flatMap((p) =>
          p.panels.flatMap((q) => q.bubbles ?? []),
        )) {
          const pieces = piecesOf(MESSAGES[locale][b.line], locale);
          for (let count = 2; count <= 4; count++)
            for (const line of breakInto(pieces, count, measure)?.lines ?? []) {
              expect(line, `${locale} ${b.line}`).not.toMatch(
                /^[、。，．！？!?」』）】]/u,
              );
              expect(line, `${locale} ${b.line}`).not.toMatch(/[「『（【]$/u);
            }
        }
  });

  it("keeps every letter of every line, in every language", () => {
    const bare = (s: string) => s.replace(/\s/g, "");
    for (const { id: locale } of LOCALES)
      for (const b of COMICS.flatMap((c) =>
        c.pages.flatMap((p) => p.panels.flatMap((q) => q.bubbles ?? [])),
      )) {
        const text = MESSAGES[locale][b.line];
        const pieces = piecesOf(text, locale);
        for (let count = 1; count <= 4; count++) {
          const words = breakInto(pieces, count, measure);
          if (!words) break;
          expect(bare(words.lines.join("")), `${locale} ${b.line}`).toBe(
            bare(text),
          );
        }
      }
  });
});

describe("a bubble's oval", () => {
  const rim = (o: Oval) =>
    Array.from({ length: 180 }, (_, i) => rimAt(o, (i * Math.PI) / 90));

  it("is as far from another as its rim is, within a few px", () => {
    const p: Oval = { x: 0, y: 0, a: 80, b: 34 };
    for (const [a, b] of [
      [60, 40],
      [30, 18],
      [95, 30],
    ])
      for (let angle = 0; angle < 6.2; angle += 0.4)
        for (const gap of [0, 7, 20]) {
          const q: Oval = { ...stepAt(p, { a, b }, angle, gap), a, b };
          expect(apart(p, q)).toBeCloseTo(gap, 5);
          const real = Math.min(
            ...rim(p).flatMap((s) =>
              rim(q).map((t) => Math.hypot(s.x - t.x, s.y - t.y)),
            ),
          );
          expect(Math.abs(real - gap), `${a}x${b} at ${angle}`).toBeLessThan(4);
        }
  });

  it("is drawn the same way every time, and each line in its own hand", () => {
    const oval: Oval = { x: 100, y: 60, a: 70, b: 30 };
    for (const draw of [
      (seed: string) => ovalPath(oval, seed, 0.5),
      (seed: string) => burstPath(oval, seed, 1),
    ]) {
      expect(draw("a line")).toBe(draw("a line"));
      expect(draw("a line")).not.toBe(draw("another"));
      expect(draw("a line")).not.toMatch(/NaN|Infinity/);
    }
  });

  it("keeps the corners of a tail's root inside it, at its narrow end too", () => {
    const body: Oval = { x: 100, y: 60, a: 52, b: 17 };
    for (let angle = 0; angle < 6.2; angle += 0.3) {
      const root = rimAt(body, angle);
      const tip = { x: root.x + 40 * Math.cos(angle), y: root.y + 24 };
      const bend = { x: (root.x + tip.x) / 2, y: root.y };
      const path = tailPath({ root, bend, tip, half: 6 }, body);
      const ends = path.slice(1, -1).split("L");
      for (const corner of [ends[0], ends.at(-1)!]) {
        const [x, y] = corner.split(" ").map(Number);
        expect(holds(body, { x, y }), `${corner} at ${angle}`).toBe(true);
      }
    }
  });
});

describe("a bubble's voice", () => {
  it("runs two bubbles into one outline only where both are one kind of oval", () => {
    expect(melts("speech", "speech")).toBe(true);
    expect(melts("grand", "grand")).toBe(true);
    // A burst's spikes beside a curve left a ragged notch (22 Dec).
    expect(melts("shout", "speech")).toBe(false);
    expect(melts("shout", "shout")).toBe(false);
    expect(melts("grand", "speech")).toBe(false);
  });

  it("is grand for every Keeper, and for nobody else", () => {
    const KEEPERS = [
      "Cragmuff",
      "Crabalot",
      "Inkpurr",
      "Snoozaku",
      "Prismell",
      "Lumiwick",
    ];
    for (const [id, { name }] of Object.entries(GUESTS))
      expect(isKeeper(id), id).toBe(KEEPERS.includes(name));
    expect(isKeeper("wombolder")).toBe(false);
  });
});

const line = "story.ch1.goodWhile.everyone" as const;
const said = (who: ComicBubble["who"], more: Partial<ComicBubble> = {}) => ({
  who,
  line,
  left: 5,
  right: 40,
  top: 8,
  ...more,
});

describe("where a guest's face is marked", () => {
  // The finale's bench, 27 Dec: Tidelotl's was marked on its gills, so words
  // lay over its pearl and nothing kept them off its eye.
  it("is at its front edge, seen from the side", () => {
    // Something of theirs reaches out ahead of these faces: the king's moat,
    // the moon's cloud, the balloon's marshmallow.
    const edge: Record<string, number> = {
      tidelotl: 0.14,
      snoozaku: 0.13,
      lumiwick: 0.18,
    };
    for (const [id, { face }] of Object.entries<Guest>(GUESTS))
      if (face) expect(face.side.left, id).toBe(edge[id] ?? 0);
  });
});

describe("whose name is lettered", () => {
  const page = (
    id: string,
    bubbles: ComicBubble[],
    after?: string,
  ): Comic["pages"][number] => ({
    id,
    after,
    panels: [
      { backdrop: "arena-day", width: 1, ms: 1000, actors: [], bubbles },
    ],
  });

  it("is a speaker's at their first line, on every way through the comic", () => {
    const [first, again, other, aside, later, both] = [
      said("wombolder"),
      said("wombolder"),
      said("terradon"),
      said("pangrove"),
      said("pangrove"),
      said("wombolder", { with: "shellphie" }),
    ];
    const names = firstLines({
      ...COMICS[0],
      pages: [
        page("a", [first, again, other]),
        // Read only after one reply: the next page can't count on it.
        page("b", [aside], "a.one"),
        page("c", [later]),
        page("d", [both]),
      ],
    });
    expect([...names]).toEqual([first, other, aside, later, both]);
  });
});

/** A panel 640 by 250 px with heads in it, discs `r` px round. */
function panelWith(
  heads: readonly (Point & { who: string; r?: number })[],
): PanelMap {
  const figures = heads.map(({ who, x, y, r = 34 }, actor): Figure => {
    const inHead = (p: Point) => Math.hypot(p.x - x, p.y - y) < r;
    const head: Point[] = [];
    for (let py = y - r; py < y + r; py += 4)
      for (let px = x - r; px < x + r; px += 4)
        if (inHead({ x: px, y: py })) head.push({ x: px, y: py });
    return {
      who,
      actor,
      echo: false,
      stands: { x, y: y + 18, width: r * 2 },
      faceless: false,
      mouth: { x, y: y + r * 0.4 },
      brow: { x, y: y - r * 0.5 },
      head,
      headBox: { left: x - r, right: x + r, top: y - r, bottom: y + r },
      rim: head,
      rimBox: { left: x - r, right: x + r, top: y - r, bottom: y + r },
      covers: (p) =>
        inHead(p) || (Math.abs(p.x - x) < r * 0.8 && p.y > y && p.y < y + 70),
      coversIn: {
        left: x - r,
        right: x + r,
        top: y - r,
        bottom: y + Math.max(r, 70),
      },
    };
  });
  const width = 640;
  /** By row: how many px of it are somebody's, up to each. */
  const rows = new Map<number, number[]>();
  const rowAt = (y: number) => {
    let row = rows.get(y);
    if (!row) {
      let sum = 0;
      row = [0];
      for (let x = 0; x < width; x++)
        row.push(
          (sum += figures.some((f) => f.covers({ x: x + 0.5, y })) ? 1 : 0),
        );
      rows.set(y, row);
    }
    return row;
  };
  const inside = (x: number) => Math.min(width, Math.max(0, Math.round(x)));
  return {
    width,
    height: 250,
    figures,
    strip(y, x0, x1) {
      const row = rowAt(Math.round(y));
      return (row[inside(x1)] - row[inside(x0)]) * 4;
    },
  };
}
const speech = (
  map: PanelMap,
  who: number,
  text: string,
  more: Partial<Speech> = {},
): Speech => ({
  line: text,
  voice: "speech",
  at: 0,
  pieces: piecesOf(text, "en"),
  measure,
  lineHeight: 15.6,
  unit: 1,
  wish: { left: 20, right: 400, top: 20 },
  follows: false,
  goals: [{ figure: map.figures[who] }],
  name: 60,
  named: false,
  ...more,
});

describe("two tails", () => {
  const tail = (root: Point, tip: Point) => ({
    root,
    tip,
    bend: { x: (root.x + tip.x) / 2, y: (root.y + tip.y) / 2 },
  });

  it("are told apart from two that run across each other", () => {
    const down = tail({ x: 0, y: 0 }, { x: 40, y: 60 });
    expect(tailsCross(down, tail({ x: 40, y: 5 }, { x: 0, y: 55 }))).toBe(true);
    expect(tailsCross(down, tail({ x: 30, y: 0 }, { x: 70, y: 60 }))).toBe(
      false,
    );
    // Its line would meet the other's, but it stops short.
    expect(tailsCross(down, tail({ x: 80, y: 0 }, { x: 50, y: 20 }))).toBe(
      false,
    );
  });
});

describe("who says a bubble", () => {
  const echo = { who: "tidefin", actor: 0, echo: true };
  const real = { who: "tidefin", actor: 1, echo: false };
  const coral = { who: "coral", actor: 2, echo: false };

  it("is the real one, though an Echo of them is listed first", () => {
    expect(speakerIn([echo, real, coral], "tidefin")).toBe(real);
  });

  it("is the Echo where the data says so, or where only it is there", () => {
    expect(speakerIn([echo, real, coral], "tidefin", 0)).toBe(echo);
    expect(speakerIn([echo, coral], "tidefin")).toBe(echo);
  });

  it("is nobody where they aren't in the panel", () => {
    expect(speakerIn([coral], "tidefin")).toBeUndefined();
  });
});

describe("what of a figure's picture is the figure", () => {
  const read = (picture: string[]) => {
    const body = bodyOf((x, y) => picture[y]?.[x] === "#", {
      across: picture[0].length,
      down: picture.length,
    });
    return picture.map((row, y) =>
      [...row].map((_, x) => (body(x, y) ? "#" : ".")).join(""),
    );
  };

  it("leaves its loose sparks out, and keeps a whisker's tip", () => {
    expect(
      read([
        "#........#",
        "..######..",
        "..#######.",
        ".#######..",
        "#.######..",
        "..######..",
      ]),
    ).toEqual([
      "..........",
      "..######..",
      "..#######.",
      ".#######..",
      "#.######..",
      "..######..",
    ]);
  });

  it("keeps a part held up apart from the rest", () => {
    const lantern = ["######..##", "######..##", "######....", "######...."];
    expect(read(lantern)).toEqual(lantern);
  });

  it("is empty where nothing is painted", () => {
    expect(read(["....", "...."])).toEqual(["....", "...."]);
  });
});

describe("where bubbles go", () => {
  const LINES = [
    "Fresh face. Fresh faces get a match. It's only manners.",
    "…That has always been your plan.",
    "Everyone.",
  ];
  const map = panelWith([
    { who: "a", x: 180, y: 150 },
    { who: "b", x: 330, y: 160 },
    { who: "c", x: 520, y: 150 },
  ]);

  it("keeps off every head, each tail by its own speaker, in reading order", () => {
    const { bubbles, unsure } = place(
      LINES.map((text, i) => speech(map, i, text)),
      map,
    );
    bubbles.forEach((bubble, i) => {
      for (const figure of map.figures)
        expect(figure.head.some((p) => holds(bubble, p))).toBe(false);
      expect(toHead(bubble.tails[0].tip, map.figures[i])).toBeLessThan(18);
      expect(unsure[i]).toBe(false);
      const next = bubbles[i + 1];
      if (next) {
        expect(apart(bubble, next)).toBeGreaterThan(4);
        expect(next.x).toBeGreaterThan(bubble.x);
      }
    });
  });

  // Chapter 4's evening in Japanese, 22 Dec: the search kept no better place.
  it("moves a bubble the last few px off somebody's head", () => {
    const said = speech(map, 0, LINES[0]);
    const [fit] = trialsOf(said);
    const body = { x: 180, y: 150 - 34 - fit.b + 12, a: fit.a, b: fit.b };
    const cost = aloneCost(body, fit, said, "settled", map);
    const start = { ways: [{ body, fit, cost }], cost };
    const covers = (oval: Oval) =>
      map.figures[0].head.some((p) => holds(oval, p));
    expect(covers(body)).toBe(true);
    const { bubbles, cost: after } = finish(nudged(start, [said], map));
    expect(covers(bubbles[0])).toBe(false);
    expect(after).toBeLessThan(judge(start, [said], map).cost);
  });

  // Chapter 3's row, 22 Dec: the second line a few px too high to be second.
  // Astrabun and Dew, chapter 4's edge in Japanese, 22 Dec.
  it("counts a tall second bubble that starts above the first beside it", () => {
    const map = panelWith([]);
    const said = speech(map, 0, "First.", { goals: [] });
    const first = { x: 300, y: 100, a: 50, b: 20 };
    const [fit] = trialsOf(said);
    const start = { ways: [{ body: first, fit, cost: 0 }], cost: 0 };
    const costAt = (y: number) =>
      amongCost({ x: 180, y, a: 60, b: 60 }, said, start, [said, said]);
    // A row down is best (Tidefin's last line, chapter 2's pearls).
    expect(costAt(190)).toBe(0);
    expect(costAt(155)).toBeGreaterThan(60);
    expect(costAt(125)).toBeGreaterThan(costAt(155) + 80);
  });

  it("turns a joined bubble round the one before, into reading order", () => {
    const two = [
      speech(map, 2, LINES[0]),
      speech(map, 2, LINES[2], { follows: true }),
    ];
    // (In three lines, and in one.)
    const [first, second] = two.map((said, i) => trialsOf(said)[i ? 0 : 2]);
    const above: Oval = { x: 430, y: 40, a: first.a, b: first.b };
    const at = stepAt(above, second, (170 * Math.PI) / 180, -5.5);
    const ways = [
      { body: above, fit: first, cost: first.cost },
      { body: { ...at, a: second.a, b: second.b }, fit: second, cost: 0 },
    ];
    const outOfOrder = (first: Oval, second: Oval) =>
      Math.max(0, first.y + first.b * 0.6 - second.y);
    expect(outOfOrder(ways[0].body, ways[1].body)).toBeGreaterThan(0);
    const { bubbles } = finish(nudged({ ways, cost: 0 }, two, map));
    expect(outOfOrder(bubbles[0], bubbles[1])).toBe(0);
    // Still joined, as deep as before.
    expect(apart(bubbles[0], bubbles[1])).toBeCloseTo(-5.5, 1);
  });

  // Tidefin's "Duel me.", chapter 2's opening, 22 Dec, and chapter 5's photo.
  it("counts one back to the left as read first unless it is well below", () => {
    const said = speech(map, 0, "First.", { goals: [] });
    const [fit] = trialsOf(said);
    const first = { x: 300, y: 60, a: 60, b: 30 };
    const start = { ways: [{ body: first, fit, cost: 0 }], cost: 0 };
    const paper = ({ x, y, a, b }: Oval): Paper => ({
      x: x - a,
      y: y - b,
      w: 2 * a,
      h: 2 * b,
    });
    for (const follows of [true, false])
      for (const x of [120, 230, 270, 300, 330, 400])
        for (let y = 10; y < 160; y += 5) {
          const body = { x, y, a: 60, b: 30 };
          const next = { ...said, follows };
          const cost = amongCost(body, next, start, [said, next]);
          // Whatever the page check finds, the placer sees first.
          if (readBefore(paper(first), paper(body), follows))
            expect(cost, `${follows} ${x}, ${y}`).toBeGreaterThan(80);
        }
    const duel = paper({ x: 260, y: 92, a: 60, b: 30 });
    expect(readBefore(paper(first), duel, true)).toMatch(/back to the left/);
    expect(readBefore(paper(first), { ...duel, y: 78 }, true)).toBeUndefined();
    expect(readBefore(paper(first), { ...duel, y: 78 }, false)).toMatch(/left/);
    expect(readBefore(paper(first), { ...duel, y: 87 }, false)).toBeUndefined();
  });

  // Chapter 4's dreamer, 22 Dec: the tail stopped far above her head.
  it("grows a tail long enough to reach a speaker far below", () => {
    const far = panelWith([{ who: "a", x: 320, y: 215, r: 24 }]);
    const { bubbles } = place([speech(far, 0, LINES[2])], far);
    expect(toHead(bubbles[0].tails[0].tip, far.figures[0])).toBeLessThan(18);
  });

  // Little Wick by the turtle's lantern, chapter 3, 22 Dec.
  it("says so when a tail alone can't tell who speaks", () => {
    const close = panelWith([
      { who: "big", x: 300, y: 130, r: 44 },
      { who: "small", x: 304, y: 140, r: 9 },
    ]);
    const { unsure } = place([speech(close, 1, LINES[2])], close);
    expect(unsure).toEqual([true]);
  });

  // Voltkit head down, chapter 7 on a desktop, 22 Dec: the name was drawn in
  // the seam, and the tail stopped at the feet in the air.
  it("names the first of two joined when their tail can't tell", () => {
    const close = panelWith([
      { who: "big", x: 300, y: 130, r: 44 },
      { who: "small", x: 304, y: 140, r: 9 },
    ]);
    const { unsure } = place(
      [
        speech(close, 1, LINES[2]),
        speech(close, 1, LINES[0], { follows: true }),
      ],
      close,
    );
    expect(unsure).toEqual([true, false]);
  });

  // "THUYỀN TRƯỞNG BARNACLE", chapter 2's roof, 22 Dec: it touched Bosun's
  // bubble at 667, and left the panel at 852.
  it("keeps a name longer than its bubble in the panel and off the next", () => {
    const map = panelWith([]);
    const said = (name: number) =>
      speech(map, 0, "Aye.", { goals: [], named: true, name });
    const small = { a: 40, b: 25 };
    const [fit] = trialsOf(said(60));
    const byTheEdge = (name: number) =>
      aloneCost({ x: 60, y: 120, ...small }, fit, said(name), "none", map);
    expect(byTheEdge(150)).toBeGreaterThan(byTheEdge(60) + 500);
    // Its name level with the middle of the one beside it.
    const first = { x: 300, y: 88, a: 60, b: 40 };
    const other = speech(map, 0, "First.", { goals: [] });
    const start = { ways: [{ body: first, fit, cost: 0 }], cost: 0 };
    const beside = (name: number) =>
      amongCost({ x: 170, y: 120, ...small }, said(name), start, [
        other,
        said(name),
      ]);
    expect(beside(150)).toBeGreaterThan(beside(60) + 40);
  });
  it("counts a tail that stops at the feet of someone head down", () => {
    const map = panelWith([{ who: "a", x: 300, y: 190, r: 30 }]);
    const [standing] = map.figures;
    const figure: Figure = {
      ...standing,
      covers: (p) =>
        standing.covers(p) || (Math.abs(p.x - 300) < 20 && p.y > 95),
      coversIn: { ...standing.coversIn, top: 95 },
    };
    const said = speech(map, 0, LINES[2], { goals: [{ figure }] });
    const [fit] = trialsOf(said);
    const costAt = (x: number, y: number) =>
      aloneCost({ x, y, a: 60, b: 25 }, fit, said, "settled", {
        ...map,
        strip: () => 0,
      });
    expect(costAt(300, 50)).toBeGreaterThan(costAt(400, 150) + 100);
  });

  it("joins one speaker's two in a row, the tail on the last", () => {
    for (const [voice, melted] of [
      ["speech", true],
      ["shout", false],
    ] as const) {
      const { bubbles } = place(
        [
          speech(map, 1, LINES[0], { voice }),
          speech(map, 1, LINES[2], { follows: true }),
        ],
        map,
      );
      const overlap = -apart(bubbles[0], bubbles[1]);
      expect(overlap, voice).toBeGreaterThan(melted ? 3.5 : 0);
      expect(overlap, voice).toBeLessThan(VOICE_LOOKS[voice].reach + 6);
      // As much air at the seam as round the rest of its words.
      bubbles.forEach(({ x, y, words, speech: { lineHeight } }, i) => {
        const other = bubbles[1 - i];
        if (!melted && i === 1) return;
        words.widths.forEach((width, l) => {
          const middle = y + (l - (words.widths.length - 1) / 2) * lineHeight;
          for (const side of [-1, 1])
            expect(
              holds(other, { x: x + (side * width) / 2, y: middle }, 3),
              `${voice}, "${words.lines[l]}"`,
            ).toBe(false);
        });
      });
    }
  });

  // Halcyra's "You beat my own Echo", chapter 5's court in Spanish, 27 Dec:
  // for two seconds its tail lay across Lumoth, between them on a column.
  it("counts whom the first of two joined points across while its tail shows", () => {
    /** What her two bubbles cost with somebody at `x`, the second said at `at`. */
    const cost = (x: number, at: number) => {
      const court = panelWith([
        // (Too big for a tail to go round.)
        { who: "lumoth", x, y: 150, r: 40 },
        { who: "halcyra", x: 580, y: 165 },
      ]);
      const said = [
        speech(court, 1, "You beat my own Echo."),
        speech(court, 1, "Fine.", { follows: true, at }),
      ];
      const ways = said.map((line, i) => {
        const [fit] = trialsOf(line);
        const body = { x: [370, 480][i], y: [60, 70][i], a: fit.a, b: fit.b };
        return { body, fit, cost: 0 };
      });
      const { bubbles, cost } = judge({ ways, cost: 0 }, said, court);
      const [tail] = bubbles[0].tails;
      const across = alongTail(tail).some(
        (p) => toHead(p, court.figures[0]) < 2.5,
      );
      return { cost, across };
    };
    const [inTheWay, aside] = [470, 200];
    expect(cost(inTheWay, 2000).across).toBe(true);
    expect(cost(aside, 2000).across).toBe(false);
    expect(cost(aside, 2000).cost).toBe(cost(aside, 0).cost);
    // (Said at once, only the second has a tail.)
    expect(cost(inTheWay, 2000).cost).toBeGreaterThan(
      cost(inTheWay, 0).cost + 40,
    );
  });

  // The Echoes of chapter 1 in Japanese, 27 Dec: with letters 2% wider both
  // bubbles went half a panel off. The search had dropped the higher row for
  // the first, the only one the second hangs from clear of every head.
  it("keeps every height for a bubble the next one hangs from", () => {
    /** What the best places cost over a row of heads whose middles are at `y`. */
    const cost = (y: number) => {
      const who = ["you", "wombolder", "echo", "terradon", "pangrove"];
      const row = panelWith(who.map((who, i) => ({ who, x: 70 + i * 110, y })));
      const said = [
        speech(row, 1, "…Wait, is that me? Handsome."),
        speech(
          row,
          1,
          "Ah, an Echo. A good match leaves one behind, like a shout does in a valley at night.",
          { follows: true, at: 1700 },
        ),
      ];
      return place(said, row).cost;
    };
    // (It was 4 times as bad over heads 3 px lower.)
    expect(cost(96)).toBeLessThan(cost(93) * 1.5);
  });

  // The surge of chapter 7 in Japanese, 27 Dec: with letters 2% wider the last
  // was read before the one it hangs from. The heights kept between (above)
  // had crowded out the start that left it room.
  it("keeps room for the last of three beside all those heights", () => {
    /** What the best places cost with letters `wide` times as wide. */
    const cost = (wide: number) => {
      const street = panelWith([
        { who: "you", x: 60, y: 155, r: 26 },
        { who: "voltkit", x: 141, y: 163, r: 24 },
        { who: "coilemur", x: 204, y: 163, r: 28 },
        { who: "coilemur's echo", x: 375, y: 165, r: 22 },
        { who: "voltkit's echo", x: 470, y: 165, r: 21 },
        { who: "auralynx's echo", x: 567, y: 165, r: 20 },
      ]);
      const says = (who: number, text: string, more: Partial<Speech>) =>
        speech(street, who, text, {
          pieces: piecesOf(text, "ja"),
          measure: (line) => measure(line) * wide,
          ...more,
        });
      const said = [
        says(1, "毛が逆立ってる。いやな予感。", {
          wish: { left: 12, right: 263, top: 20 },
        }),
        says(
          2,
          "電気の波だ！エコーが起きちゃう。手合わせのあとに残る、コピーたちだよ。",
          { wish: { left: 282, right: 613, top: 20 }, at: 3200 },
        ),
        says(2, "全部起きちゃう。しかもフル充電。まわりはみんな敵だよ！", {
          wish: { left: 282, right: 613, top: 63 },
          at: 5000,
          follows: true,
        }),
      ];
      return place(said, street).cost;
    };
    // (It was 1.9 to 2.5 times as bad.)
    for (const wide of [1.01, 1.02, 1.04])
      expect(cost(wide), `${wide} times as wide`).toBeLessThan(
        cost(0.98) * 1.6,
      );
  });

  // Chapter 5's dojo in Spanish on CI and three pages of chapters 2 and 4,
  // 27 Dec: only the tail kept to its speaker, not the words.
  it("counts whom a bubble hangs over as if it were theirs", () => {
    /** What a line of the one on the right costs over `who`, on the left. */
    const cost = (
      who: string,
      { named = false, last = true, aside = 0 } = {},
    ) => {
      const dock = panelWith([
        { who, x: 200, y: 190 },
        { who: "tidefin", x: 420, y: 190 },
      ]);
      const said = speech(dock, 1, "We're not related.", { named });
      const [fit] = trialsOf(said);
      const body = { x: 200 + aside, y: 80, a: fit.a, b: fit.b };
      return aloneCost(body, fit, said, last ? "settled" : "none", dock);
    };
    const theirs = (over: string, how: Parameters<typeof cost>[1]) =>
      cost(over, how) - cost("tidefin", how) > 40;
    // The first of two joined has no tail: only a name says whose it is.
    expect(theirs("dewfin", { last: false })).toBe(true);
    expect(theirs("dewfin", { last: false, named: true })).toBe(false);
    expect(theirs("dewfin", { last: false, aside: 30 })).toBe(false);
    // One with a tail may lean over a neighbour, but you never speak.
    expect(theirs("dewfin", {})).toBe(false);
    expect(theirs("you", {})).toBe(true);
    expect(theirs("you", { named: true })).toBe(true);
  });

  // Tidelotl's "¡ALTO!", chapter 2 in Spanish, 22 Dec: only a word to a line
  // stayed clear of the bubble over it.
  it("laps over a shout without squeezing it into a column", () => {
    const map = panelWith([
      { who: "a", x: 345, y: 160, r: 74 },
      { who: "b", x: 200, y: 190 },
      { who: "c", x: 75, y: 200 },
    ]);
    const wide = (line: string) => [...line].length * 10;
    const { bubbles } = place(
      [
        speech(map, 0, "¡ALTO! ¡Por orden real!", {
          voice: "shout",
          measure: wide,
          wish: { left: 25, right: 550, top: 10 },
          named: true,
        }),
        speech(map, 0, "Tanto pelear hizo temblar mi mar. Así que: FUERA.", {
          voice: "grand",
          follows: true,
        }),
      ],
      map,
    );
    expect(bubbles[0].words.lines).toEqual(["¡ALTO!", "¡Por orden", "real!"]);
    expect(bubbles[1].words.lines.length).toBeGreaterThan(1);
  });

  it("sends a voice from outside out over its edge", () => {
    for (const [edge, out] of [
      ["top", (p: Point) => p.y < 0],
      ["left", (p: Point) => p.x < 0],
      ["right", (p: Point) => p.x > 640],
    ] as const) {
      const { bubbles } = place(
        [speech(map, 0, LINES[2], { goals: [{ edge }], named: true })],
        map,
      );
      expect(out(bubbles[0].tails[0].tip), edge).toBe(true);
    }
  });

  it("gives two who speak in one breath a tail each", () => {
    const goals = [{ figure: map.figures[0] }, { figure: map.figures[1] }];
    const { bubbles } = place([speech(map, 0, LINES[2], { goals })], map);
    bubbles[0].tails.forEach((tail, i) =>
      expect(toHead(tail.tip, map.figures[i])).toBeLessThan(26),
    );
  });

  // Fizz and Crackle at two ends of a panel, chapter 7, 22 Dec: one long
  // tail ran across Coilemur, who stood between them.
  it("points at two who stand far apart, and names them", () => {
    const goals = [{ figure: map.figures[0] }, { figure: map.figures[2] }];
    const { bubbles, unsure } = place(
      [speech(map, 0, LINES[2], { goals })],
      map,
    );
    const [{ tails }] = bubbles;
    for (const { root, tip } of tails)
      expect(Math.hypot(tip.x - root.x, tip.y - root.y)).toBeLessThan(30);
    expect(tails[0].tip.x).toBeLessThan(tails[0].root.x);
    expect(tails[1].tip.x).toBeGreaterThan(tails[1].root.x);
    expect(unsure).toEqual([true]);
  });

  // Duskveil behind a copy's ear, chapter 3's "Boo!", 22 Dec.
  it("sends a tail over someone in the way of the mouth", () => {
    const behind = panelWith([
      { who: "speaker", x: 200, y: 110 },
      { who: "between", x: 290, y: 135, r: 18 },
    ]);
    const goal = { figure: behind.figures[0] };
    const body = { x: 430, y: 92, a: 60, b: 30 };
    const look = { ...VOICE_LOOKS.speech.tail, shared: false };
    const tail = tailTo(body, goal, look, 1, behind);
    expect(crossings(tail, goal, behind)).toBe(0);
  });

  // Lumoth on its column, chapter 5's court, 27 Dec: the tail went down out of
  // the bubble and swung over to Halcyra through its antennae.
  it("goes nearly straight over somebody it would swing into", () => {
    const court = panelWith([
      { who: "halcyra", x: 540, y: 150 },
      { who: "lumoth", x: 440, y: 144, r: 14 },
    ]);
    const goal = { figure: court.figures[0] };
    const body = { x: 337, y: 66, a: 100, b: 43 };
    const look = { ...VOICE_LOOKS.speech.tail, shared: false };
    const tail = tailTo(body, goal, look, 1, court);
    expect(brushes(tail, goal, court, 1)).toBe(0);
    // (With nobody there it swings.)
    const free = { ...court, figures: [court.figures[0]] };
    expect(tailTo(body, goal, look, 1, free).bend.y).toBeGreaterThan(
      tail.bend.y + 10,
    );
  });

  // Voltkit head down on Coilemur's tail, chapter 7, 22 Dec: the tail slid
  // along the chin into the gap by the neck.
  it("stops before it brushes past its speaker's cheek", () => {
    const map = panelWith([{ who: "a", x: 200, y: 130 }]);
    const figure = { ...map.figures[0], mouth: { x: 150, y: 95 } };
    const body = { x: 320, y: 95, a: 60, b: 30 };
    const look = { ...VOICE_LOOKS.speech.tail, shared: false };
    const tail = tailTo(body, { figure }, look, 1, map);
    const near = alongTail(tail).map((p) => toHead(p, figure));
    expect(Math.min(...near)).toBeGreaterThan(10);
  });

  // Fizz's shout, chapter 7, 22 Dec: from its foot the tail hooked back up.
  it("starts from its side for a speaker beside it", () => {
    const beside = panelWith([{ who: "a", x: 120, y: 130 }]);
    const body = { x: 320, y: 100, a: 90, b: 40 };
    const look = { ...VOICE_LOOKS.shout.tail, shared: false };
    const goal = { figure: beside.figures[0] };
    const { root } = tailTo(body, goal, look, 1, beside);
    expect(root.x).toBeLessThan(body.x - body.a * 0.8);
  });

  // The finale's road, 22 Dec: a place so bad that its tail wasn't looked at
  // seemed better than any other, half a panel from its speaker.
  it("never leaves a crowd's speaker for the far side of the panel", () => {
    const crowd = panelWith([
      { who: "far", x: 402, y: 150, r: 24 },
      { who: "a", x: 68, y: 186, r: 22 },
      { who: "b", x: 130, y: 180, r: 20 },
      { who: "you", x: 184, y: 168, r: 22 },
    ]);
    const { bubbles } = place(
      [
        speech(crowd, 1, "BE QUIET! WE ARE SNEAKING ALONG HERE!", {
          voice: "shout",
          unit: 14 / 12,
          lineHeight: 18.2,
          measure: (line) => line.length * 8.4,
          wish: { left: 6, right: 313, top: 34 },
          named: true,
        }),
        speech(crowd, 2, "I'm the quietest one here! Ask anyone!", {
          wish: { left: 94, right: 388, top: 88 },
          named: true,
        }),
      ],
      crowd,
    );
    bubbles.forEach((bubble, i) => {
      const { root, tip } = bubble.tails[0];
      const length = Math.hypot(tip.x - root.x, tip.y - root.y);
      expect(length, `tail ${i}`).toBeLessThan(95);
    });
  });

  it("finds a place even where there is no room", () => {
    const tiny: PanelMap = { ...map, width: 90, height: 60 };
    const { bubbles } = place([speech(tiny, 0, LINES[0])], tiny);
    expect(bubbles).toHaveLength(1);
  });
});
