import type { Page } from "@playwright/test";

/** Clear px, at 12 px letters, between a tail and anyone but its speaker: a
 *  nearer one is clear on one machine and across them on the next, whose
 *  letters are a hair wider (comic-bubble-widths.ts). */
const TAIL_ROOM = 1.5;

/**
 * What is wrong with the speech bubbles on the comic's current page, read
 * from what is drawn: the paper's own paths, the figures' own pixels. It
 * shares nothing with the code that places them (story/comic/bubbles/).
 *
 * With each name lettered only once in a comic, the tail is what says who
 * speaks (owner, 22 Dec): it must end by its own speaker's head, nearer to
 * it than to anyone else's, or the bubble shows its name again. No bubble,
 * tail or name covers a face, nor what the page speaks of
 * (ScenePiece.keepClear: the lantern somebody hung up).
 */
export function bubbleProblems(page: Page) {
  return page.evaluate((tailRoom) => {
    const out: string[] = [];
    type Point = { x: number; y: number };
    /** All lengths below grow with the letters: 12 px on a phone. */
    const unitOf = (words: Element) =>
      parseFloat(getComputedStyle(words).fontSize) / 12;

    /** Which pixels of a picture hang together with most of it: not the sparks
     *  that fly round a magnet, which a tail may pass. (Faint pixels hold too:
     *  an antenna is thin.) */
    const bodyIn = (data: Uint8ClampedArray, width: number, height: number) => {
      const partOf = new Int32Array(width * height);
      const sizes = [0];
      for (let start = 0; start < partOf.length; start++) {
        if (partOf[start] || data[start * 4 + 3] < 40) continue;
        const part = sizes.push(0) - 1;
        const waiting = [start];
        partOf[start] = part;
        for (let i = waiting.pop(); i !== undefined; i = waiting.pop()) {
          sizes[part]++;
          const x = i % width,
            y = Math.floor(i / width);
          for (
            let v = Math.max(0, y - 1);
            v <= Math.min(height - 1, y + 1);
            v++
          )
            for (
              let u = Math.max(0, x - 1);
              u <= Math.min(width - 1, x + 1);
              u++
            ) {
              const next = v * width + u;
              if (partOf[next] || data[next * 4 + 3] < 40) continue;
              partOf[next] = part;
              waiting.push(next);
            }
        }
      }
      const enough = Math.max(...sizes) * 0.05;
      return ({ x, y }: Point) => sizes[partOf[y * width + x]] >= enough;
    };

    /** A figure's head on the panel, px by px, from its own pixels. */
    const headOf = (figure: HTMLCanvasElement, panel: HTMLElement) => {
      const small = document.createElement("canvas");
      small.width = panel.clientWidth;
      small.height = panel.clientHeight;
      const pen = small.getContext("2d", { willReadFrequently: true })!;
      const frame = panel.getBoundingClientRect(),
        at = figure.getBoundingClientRect();
      const top = at.top - frame.top - panel.clientTop;
      pen.drawImage(
        figure,
        at.left - frame.left - panel.clientLeft,
        top,
        at.width,
        at.height,
      );
      const { width, height } = small;
      const { data } = pen.getImageData(0, 0, width, height);
      const rows: number[][] = [];
      for (let y = 0; y < height; y++) {
        rows.push([]);
        for (let x = 0; x < width; x++)
          if (data[(y * width + x) * 4 + 3] >= 128) rows[y].push(x);
      }
      // (A spark over the head is a few pixels across.)
      const real = (r: number[]) => r.length >= Math.max(4, at.width * 0.04);
      const crown = rows.findIndex(real);
      if (crown < 0) return undefined;
      const foot = Math.max(rows.findLastIndex(real), top + at.height * 0.96);
      const over = figure.dataset.over !== undefined;
      const { face, crown: worn } = figure.dataset;
      type Spot = Record<"top" | "bottom" | "left" | "right", number>;
      const spot: Spot = face
        ? JSON.parse(face)
        : {
            // (A champion's chin: skins/head-shape.ts, 0.49 to 0.75 of it.)
            top: over ? 0.28 : 0,
            bottom: over ? 1 : 0.72,
            left: 0,
            right: 1,
          };
      const from = crown + (foot - crown) * spot.top;
      const to = crown + (foot - crown) * spot.bottom;
      const every = rows.flat();
      const [seenFrom, seenTo] = every.reduce(
        ([low, high], x) => [Math.min(low, x), Math.max(high, x)],
        [Infinity, -Infinity],
      );
      // (One cut off by the panel's side is wider than what shows of it.)
      const start = at.left - frame.left - panel.clientLeft;
      const first = start < 0 ? start : seenFrom,
        last = start + at.width > width ? start + at.width : seenTo;
      /** What of it is in a box marked on it, in shares of it. */
      const inSpot = ({ top, bottom, left, right }: Spot) => {
        const down = (share: number) => crown + (foot - crown) * share;
        const across = (share: number) => first + (last - first) * share;
        return rows.flatMap((r, y) =>
          y >= down(top) && y <= down(bottom)
            ? r
                .filter((x) => x >= across(left) && x <= across(right))
                .map((x) => ({ x, y }))
            : [],
        );
      };
      const all = inSpot(spot);
      if (!all.length) return undefined;
      // Not the lantern held up beside it.
      const across = all.map((p) => p.x).sort((a, b) => a - b);
      const left = across[Math.floor(across.length * 0.04)],
        right = across[Math.floor((across.length - 1) * 0.96)];
      const middle = (left + right) / 2,
        half = ((right - left) / 2) * 0.6;
      const points = all.filter((p) => p.x >= left && p.x <= right);
      // The tips of its ears, antennae or crest, or a Keeper's crown.
      const tips = worn
        ? inSpot(JSON.parse(worn))
        : face || over
          ? []
          : points.filter((p) => p.y <= from + (to - from) * 0.2);
      return {
        who: figure.dataset.who!,
        actor: figure.dataset.actor,
        echo: figure.dataset.echo !== undefined,
        points,
        // Where a tail to it stops (panel-map.ts): at a Keeper's marked face,
        // to its very edge, or its crown. (Measured to the points alone, a
        // tail beside a lantern's lid was already at the limit: 29 Dec 2026.)
        meets: face ? [...all, ...tips] : points,
        // Those of it, without a spark beside it.
        solid: points.filter(bodyIn(data, width, height)),
        tips,
        // What stands over its face: a turtle's shell.
        above: from - crown,
        // Its eyes and mouth are here, whatever it wears on top.
        face: points.filter(
          (p) =>
            Math.abs(p.x - middle) <= half &&
            (over
              ? p.y <= to - (to - from) * 0.42
              : p.y >= from + (to - from) * (face ? 0.2 : 0.42)),
        ),
      };
    };
    const awayFrom = (p: Point, points: Point[]) =>
      Math.sqrt(
        points.reduce(
          (least, q) => Math.min(least, (q.x - p.x) ** 2 + (q.y - p.y) ** 2),
          Infinity,
        ),
      );

    /** How near a tail's edge comes to a head, px. */
    const gapTo = (tail: SVGPathElement, { solid }: { solid: Point[] }) => {
      let gap = Infinity;
      for (let d = 0; d <= tail.getTotalLength(); d++)
        gap = Math.min(gap, awayFrom(tail.getPointAtLength(d), solid));
      return gap;
    };
    for (const panel of document.querySelectorAll<HTMLElement>(
      ".story-comic .sc-page.is-current .sc-panel",
    )) {
      const bubbles = [...panel.querySelectorAll<HTMLElement>(".sc-bubble")];
      if (!bubbles.length) continue;
      const frame = panel.getBoundingClientRect();
      const inPanel = (r: DOMRect) =>
        new DOMRect(
          r.x - frame.x - panel.clientLeft,
          r.y - frame.y - panel.clientTop,
          r.width,
          r.height,
        );
      const stays = (f: HTMLElement) => Number(f.style.opacity || 1) >= 0.1;
      // One who has gone by the panel's end, but spoke, is where it stood.
      const spokeAndWent = ({ dataset: { who } }: HTMLElement) =>
        bubbles.some((b) => b.dataset.who === who) &&
        ![
          ...panel.querySelectorAll<HTMLElement>(
            `.sc-actor[data-who="${who}"]`,
          ),
        ].some(stays);
      const heads = [
        ...panel.querySelectorAll<HTMLCanvasElement>("canvas.sc-actor"),
      ]
        .filter(
          (f) =>
            !f.classList.contains("is-silhouette") &&
            !f.classList.contains("is-faded") &&
            f.dataset.faceless === undefined &&
            (stays(f) || spokeAndWent(f)),
        )
        .map((f) => headOf(f, panel))
        .filter((h) => h !== undefined);

      const drawn = bubbles.map((node) => {
        const words = node.querySelector<HTMLElement>(".sc-words")!;
        const text = words.textContent!.slice(0, 40);
        const parts = [
          ...panel.querySelectorAll<SVGGElement>(
            `.sc-part.is-paper[data-index="${node.dataset.index}"]`,
          ),
        ];
        // (The first of two joined has handed its tail on by now.)
        const paths = parts
          .flatMap((p) => [...p.querySelectorAll<SVGPathElement>("path")])
          .filter((p) => Number(getComputedStyle(p).opacity) > 0.05);
        const tails = parts.at(-1)
          ? paths.filter(
              (p) =>
                p.classList.contains("sc-tail") && parts.at(-1)!.contains(p),
            )
          : [];
        const handed = [
          ...(parts
            .at(-1)
            ?.querySelectorAll<SVGPathElement>(".sc-tail.is-handed") ?? []),
        ];
        const bodies = paths.filter((p) => !p.classList.contains("sc-tail"));
        const box = bodies[0]?.getBBox();
        const middle = box && {
          x: box.x + box.width / 2,
          y: box.y + box.height / 2,
        };
        const inside = (list: SVGPathElement[]) => (p: Point) =>
          list.some((path) => path.isPointInFill(new DOMPoint(p.x, p.y)));
        return {
          node,
          words,
          text,
          box,
          tails,
          handed,
          middle,
          unit: unitOf(words),
          body: inside(bodies.slice(-1)),
          paper: inside(paths),
          lines: [...words.children].map((l) => {
            const range = document.createRange();
            range.selectNodeContents(l);
            return inPanel(range.getBoundingClientRect());
          }),
          name: node.classList.contains("is-named")
            ? inPanel(node.querySelector(".sc-who")!.getBoundingClientRect())
            : undefined,
          /** Said by the same one as the bubble before: the two are joined. */
          follows: false,
        };
      });
      drawn.forEach((b, i) => {
        const keys = ["who", "from", "with"] as const;
        const before = drawn[i - 1]?.node.dataset;
        b.follows =
          !!before && keys.every((k) => before[k] === b.node.dataset[k]);
      });
      const covers = (list: Point[], inside: (p: Point) => boolean) =>
        list.length ? list.filter(inside).length / list.length : 0;
      const holds = (r: DOMRect) => (p: Point) =>
        p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;
      const around = (r: DOMRect, px: number) =>
        new DOMRect(r.x - px, r.y - px, r.width + 2 * px, r.height + 2 * px);
      /** Points all over a box, a few px apart. */
      const over = (r: DOMRect) => {
        const points: Point[] = [];
        for (let y = r.top + 1; y < r.bottom; y += 3)
          for (let x = r.left + 1; x < r.right; x += 3) points.push({ x, y });
        return points;
      };
      const spokenOf = panel.querySelectorAll<HTMLElement>("[data-keep-clear]");
      const percent = (share: number) => `${Math.round(share * 100)}%`;

      for (const [i, b] of drawn.entries()) {
        const problem = (what: string) => out.push(`bubble ${what}: ${b.text}`);
        if (!b.box || !b.middle) {
          problem("not drawn");
          continue;
        }
        if (
          b.box.x < 0 ||
          b.box.y < 0 ||
          b.box.x + b.box.width > panel.clientWidth ||
          b.box.y + b.box.height > panel.clientHeight
        )
          problem("leaves its panel");
        if (b.lines.length > 4) problem(`over four lines (${b.lines.length})`);
        // The letters, corner by corner, on the paper with a little to spare.
        for (const l of b.lines)
          for (const p of [
            { x: l.left - 2, y: l.top + l.height * 0.2 },
            { x: l.right + 2, y: l.top + l.height * 0.2 },
            { x: l.left - 2, y: l.bottom - l.height * 0.2 },
            { x: l.right + 2, y: l.bottom - l.height * 0.2 },
          ])
            if (!b.body(p)) {
              problem("has words out of its paper");
              break;
            }
        // Its words in its middle.
        const top = Math.min(...b.lines.map((l) => l.top)),
          bottom = Math.max(...b.lines.map((l) => l.bottom));
        const off = (top + bottom) / 2 - b.middle.y;
        if (Math.abs(off) > 2.5 * b.unit)
          problem(`has its words ${off.toFixed(1)} px off its middle`);

        // A screen reader hears who speaks on every line, shown or not.
        const name = b.node.querySelector(".sc-who")!.textContent!;
        const aloud = b.node.querySelector(".sr-only")?.textContent ?? "";
        if (!name || !aloud.startsWith(`${name}: `) || aloud === `${name}: `)
          problem(`is read aloud without its speaker ("${aloud}")`);
        if (
          b.name &&
          (b.name.left < 0 ||
            b.name.top < 0 ||
            b.name.right > panel.clientWidth)
        )
          problem("has its name out of the panel");

        for (const h of heads) {
          const face = covers(h.face, b.paper);
          if (face > 0.02)
            problem(`covers ${percent(face)} of ${h.who}'s face`);
          const all = covers(h.points, b.paper);
          if (all > 0.1) problem(`covers ${percent(all)} of ${h.who}'s head`);
          if (b.name && covers(h.face, holds(b.name)) > 0.02)
            problem(`has its name on ${h.who}'s face`);
        }
        for (const thing of spokenOf) {
          const at = inPanel(thing.getBoundingClientRect());
          const hidden = covers(
            over(at),
            (p) => b.paper(p) || (!!b.name && holds(b.name)(p)),
          );
          if (hidden > 0.02)
            problem(`covers ${percent(hidden)} of ${thing.dataset.picture}`);
        }
        for (const [j, other] of drawn.entries()) {
          if (j === i || !other.box) continue;
          const joined =
            (j === i + 1 && other.follows) || (j === i - 1 && b.follows);
          // Two joined share one paper, so only their words must not meet;
          // a shout keeps its own edge, and the next one lies over it.
          const shared =
            joined &&
            (j > i || ![b, other].some((c) => c.node.matches(".is-shout")));
          const onIt = shared
            ? (p: Point) => b.lines.some((r) => holds(r)(p))
            : b.paper;
          if (other.lines.some((l) => over(l).some(onIt)))
            problem(`covers "${other.text}"`);
          if (other.name && over(around(other.name, 1)).some(b.paper))
            problem(`touches the name over "${other.text}"`);
          if (
            j > i &&
            !joined &&
            over(b.box as DOMRect).some((p) => b.paper(p) && other.paper(p))
          )
            problem(`overlaps "${other.text}"`);
        }

        // Its tail: on the last of a speaker's joined bubbles alone.
        const last = !drawn[i + 1]?.follows;
        const { who, from, with: other, offstage } = b.node.dataset;
        // (The real one, not an Echo that looks the same.)
        const called = (name?: string) =>
          heads.find((h) => h.who === name && !h.echo) ??
          heads.find((h) => h.who === name);
        const speakers = [
          from === undefined
            ? called(who)
            : heads.find((h) => h.actor === from),
          ...(other ? [called(other)] : []),
        ];
        // (Its own speaker's tail may end on theirs.)
        for (const h of heads) {
          const tips = speakers.includes(h) ? 0 : covers(h.tips, b.paper);
          // (Their outline against the paper's is no more than this; ears
          // really under a bubble were at 16 to 42%.)
          if (tips > 0.05)
            problem(
              `covers ${percent(tips)} of the tips of ${h.who}'s ears, or its crown`,
            );
        }
        const { tails } = b;
        const crosses = (tail: SVGPathElement, h: (typeof heads)[number]) =>
          covers(h.points, (p) => tail.isPointInFill(new DOMPoint(p.x, p.y))) >
          0.005;
        /** "across" somebody, "0.4 px from" them, or undefined: clear. */
        const tooNear = (tail: SVGPathElement, h: (typeof heads)[number]) => {
          if (crosses(tail, h)) return "across";
          const gap = gapTo(tail, h);
          return gap < tailRoom * b.unit
            ? `${gap.toFixed(2)} px from`
            : undefined;
        };
        // The tail it had until its next bubble came was seen too.
        for (const tail of b.handed)
          for (const h of heads) {
            const near = speakers.includes(h) ? undefined : tooNear(tail, h);
            if (near) problem(`has its first tail ${near} ${h.who}`);
          }
        if (tails.length !== (last ? speakers.length : 0))
          problem(`has ${tails.length} tails`);
        for (const [t, tail] of tails.entries()) {
          const length = tail.getTotalLength();
          let tip: Point = b.middle;
          let far = 0;
          for (let d = 0; d <= length; d += 0.5) {
            const p = tail.getPointAtLength(d);
            const away = Math.hypot(p.x - b.middle.x, p.y - b.middle.y);
            const mouth = speakers[t];
            // The point nearest its speaker, or furthest out.
            const reach = mouth ? -awayFrom(p, mouth.meets) : away;
            if (!far || reach > far) [far, tip] = [reach, p];
          }
          const own = speakers[t];
          if (!own || offstage) {
            if (
              tip.x > 0 &&
              tip.y > 0 &&
              tip.x < panel.clientWidth &&
              tip.y < panel.clientHeight
            )
              problem("has a tail that stops short of the panel's edge");
            // Joined bubbles share the name over the first of them.
            let first = i;
            while (first > 0 && drawn[first].follows) first--;
            if (!drawn[first].name) problem("speaks from outside with no name");
            continue;
          }
          const crossed = drawn.find(
            (o) =>
              o !== b &&
              o.tails.some((other) => {
                const whole = other.getTotalLength();
                for (let d = 0; d <= whole; d += 1)
                  if (tail.isPointInFill(other.getPointAtLength(d)))
                    return true;
                return false;
              }),
          );
          if (crossed)
            problem(`has its tail across the tail of "${crossed.text}"`);
          const near = awayFrom(tip, own.meets);
          // How far off it speaks from, its tail's way over itself left out.
          const reach = (length / 2 - own.above) / b.unit;
          if (reach > 95) problem(`has a tail ${Math.round(reach)} px long`);
          for (const h of heads) {
            if (h === own) continue;
            const theirs = awayFrom(tip, h.meets);
            if (theirs < near && !b.name)
              problem(
                `points at ${h.who} (${Math.round(theirs)} px) before ${own.who} (${Math.round(near)} px), with no name`,
              );
            const close = tooNear(tail, h);
            if (close) problem(`has its tail ${close} ${h.who}`);
          }
          // Two in one breath stand apart: a tail points at each, under
          // both their names.
          const points =
            !!other && !!b.name && near < awayFrom(b.middle, own.points);
          if (near > 24 * b.unit && !points)
            problem(`has its tail end ${Math.round(near)} px from ${own.who}`);
          if (own.face.some((p) => tail.isPointInFill(new DOMPoint(p.x, p.y))))
            problem(`has its tail in ${own.who}'s face`);
        }
      }
      // Lettering stays clear of the bubbles.
      const lettered = [
        ...panel.querySelectorAll<HTMLElement>(
          ".sc-caption, .sc-you, .sc-sound, .sc-lettered",
        ),
      ].filter((e) => parseFloat(getComputedStyle(e).opacity) >= 0.05);
      for (const e of lettered) {
        const range = document.createRange();
        range.selectNodeContents(e);
        const points = [...range.getClientRects()]
          .map(inPanel)
          .flatMap((r) => over(r));
        for (const b of drawn) {
          const under = covers(points, b.paper);
          if (under > 0.02 || (b.name && points.some(holds(b.name))))
            out.push(
              `"${e.textContent!.trim().slice(0, 30)}" is ${percent(under)} under a bubble or its name: ${b.text}`,
            );
        }
      }
    }
    return out;
  }, TAIL_ROOM);
}
