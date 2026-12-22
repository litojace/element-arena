import { expect, test, type Page } from "@playwright/test";
import {
  openHub as openHubOnly,
  openPlayPanel,
  pickRoomMode,
  createRoom,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, setInsets, layoutProblems } from "./ui-measure";

// The PvP pick room's seats and top bar line up (docs/hidden-picks.md,
// screens/pick-room-view.ts), in every mode, from a small phone to a
// desktop: on each side the seats one width and flush with their side's
// title, the pictures in one column and centred on their row, the names
// and state tags in one column, the chat, ⋯ and leave buttons level in the
// top bar, the clock in its middle, and no text wrapped or cut (the owner,
// 18 Nov; the pick room, 5 Dec 2026).
const SIZES = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1280x720", width: 1280, height: 720 },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "568x320", width: 568, height: 320, phone: true },
];

/** The hub, past the Lobby tour (PLAY opens the mode screen). */
async function openHub(page: Page) {
  await skipTour(page);
  return openHubOnly(page);
}

type Box = { x: number; y: number; w: number; h: number };
const mid = (b: Box) => b.y + b.h / 2;

/** Everything measured, as plain numbers. */
function measure(page: Page) {
  return page.evaluate(() => {
    const R = (e: Element | null) => {
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    };
    /** Lines a piece of text takes (a visually hidden one counts as none). */
    const lines = (e: Element) => {
      const range = document.createRange();
      range.selectNodeContents(e);
      return new Set(
        [...range.getClientRects()]
          .filter((q) => q.width > 1)
          .map((q) => Math.round(q.top)),
      ).size;
    };
    const visible = (e: Element) => {
      const r = e.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    };
    /** Text wider than its box (or a centred label running out both sides). */
    const cut = (e: HTMLElement) => {
      if (e.scrollWidth > e.clientWidth + 1) return true;
      const cs = getComputedStyle(e);
      const room =
        e.clientWidth -
        parseFloat(cs.paddingLeft) -
        parseFloat(cs.paddingRight);
      let left = Infinity,
        right = -Infinity;
      for (const n of e.childNodes) {
        let r: DOMRect;
        if (n.nodeType === Node.TEXT_NODE) {
          const range = document.createRange();
          range.selectNodeContents(n);
          r = range.getBoundingClientRect();
        } else if (n instanceof Element) {
          // A badge placed outside the words (the host's crown on a phone's
          // pick corner) is not part of them.
          if (getComputedStyle(n).position === "absolute") continue;
          r = n.getBoundingClientRect();
        } else continue;
        if (r.width <= 1) continue;
        left = Math.min(left, r.left);
        right = Math.max(right, r.right);
      }
      // Letter-spacing's gap after the last letter is not ink.
      const text = right - left - (parseFloat(cs.letterSpacing) || 0);
      return e.clientWidth > 0 && text > room + 0.5;
    };
    const top = document.querySelector(".pr-top")!;
    return {
      top: R(top)!,
      chat: R(document.querySelector("#chat-button"))!,
      more: R(document.querySelector(".pick-room .room-more"))!,
      leave: R(document.querySelector("#leave"))!,
      mode: R(document.querySelector(".pr-mode"))!,
      name: R(document.querySelector(".pr-mode-name"))!,
      clock: R(document.querySelector(".pr-clock"))!,
      topText: [
        ...top.querySelectorAll<HTMLElement>(
          ".pr-kicker, .pr-mode-name, .pr-clock-text b, .pr-clock-text small",
        ),
      ]
        .filter(visible)
        .map((e) => ({
          text: e.textContent ?? "",
          lines: lines(e),
          cut: cut(e),
        })),
      sides: [...document.querySelectorAll(".pr-side")].map((side) => ({
        theirs: side.classList.contains("is-theirs"),
        title: R(side.querySelector(".pr-side-title"))!,
        seats: [...side.querySelectorAll(".pr-seat, .room-seat.is-open")].map(
          (s) => ({
            open: s.classList.contains("is-open"),
            row: R(s)!,
            art: R(s.querySelector(".pr-seat-art, .room-plus"))!,
            text: R(s.querySelector(".pr-seat-text, .room-seat-text"))!,
            // The name's own box: the column names and states share (the
            // text keeps room for the portrait badged on the pick's corner
            // in its padding).
            name: R(s.querySelector(".pr-seat-text > b, .room-seat-text"))!,
            state: R(s.querySelector(".pr-state")),
            cut: [
              ...s.querySelectorAll<HTMLElement>(
                ".pr-seat-text > b, .pr-seat-text > small, .pr-state, .room-seat-text b, .room-seat-text small",
              ),
            ]
              .filter(visible)
              .filter(cut)
              .map((e) => e.textContent ?? ""),
          }),
        ),
      })),
      topbar: getComputedStyle(document.querySelector(".topbar")!).display,
    };
  });
}
type M = Awaited<ReturnType<typeof measure>>;

/** What's out of line, in words (empty when the room is right). */
function misaligned(m: M) {
  const out: string[] = [];
  const near = (a: number, b: number, d = 1) => Math.abs(a - b) <= d;
  const spread = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
  for (const side of m.sides) {
    const name = side.theirs ? "their side" : "your side";
    const all = side.seats;
    const taken = all.filter((s) => !s.open);
    // One width, flush on the side's outer edge with its title.
    if (
      spread(all.map((s) => s.row.x)) > 1 ||
      spread(all.map((s) => s.row.w)) > 1
    )
      out.push(`${name}: seats not one width and column`);
    const edge = (b: Box) => (side.theirs ? b.x + b.w : b.x);
    if (all.length && !near(edge(side.title), edge(all[0].row)))
      out.push(`${name}: title not flush with the seats`);
    // Pictures in one column, one size; names and states in one column.
    if (taken.length) {
      if (
        spread(taken.map((s) => s.art.x)) > 1 ||
        spread(taken.map((s) => s.art.w)) > 1
      )
        out.push(
          `${name}: pictures not in one column: ${taken.map((s) => `${s.art.x}+${s.art.w}`)}`,
        );
      const textEdge = (b: Box) => (side.theirs ? b.x + b.w : b.x);
      // The narrowest phones stack each seat: its picture, its name under
      // it, both centred in the seat (pick-room.css, max-width 600px).
      const stacked = taken.every((s) => s.name.y >= s.art.y + s.art.h - 1);
      if (stacked) {
        for (const s of taken) {
          const cx = (b: Box) => b.x + b.w / 2;
          if (!near(cx(s.art), cx(s.row), 1))
            out.push(`${name}: picture off its seat's middle`);
          if (!near(cx(s.text), cx(s.row), 1.5))
            out.push(`${name}: name off its seat's middle`);
        }
      } else if (spread(taken.map((s) => textEdge(s.name))) > 1)
        out.push(`${name}: names not in one column`);
      for (const s of stacked ? [] : taken) {
        if (!near(mid(s.art), mid(s.row)))
          out.push(
            `${name}: picture off its row's middle (${mid(s.art)} / ${mid(s.row)})`,
          );
        if (!near(mid(s.text), mid(s.row), 1.5))
          out.push(`${name}: name and state off the row's middle`);
        if (s.state && !near(textEdge(s.state), textEdge(s.name)))
          out.push(`${name}: state tag not in the names' column`);
      }
    }
    for (const s of all)
      if (s.cut.length) out.push(`${name}: cut text: ${s.cut.join(" | ")}`);
  }
  const { top, chat: c, more: o, leave: l, name: n, clock } = m;
  if (!near(mid(o), mid(l), 0.6)) out.push("⋯ and leave not level");
  if (!near(mid(c), mid(l), 1))
    out.push(`chat and leave not level (${mid(c)} / ${mid(l)})`);
  if (c.x + c.w > n.x) out.push("the mode's name runs under the chat button");
  if (!near(clock.x + clock.w / 2, top.x + top.w / 2, 1.5))
    out.push("clock off the top bar's middle");
  if (n.x + n.w > clock.x) out.push("the mode's name runs into the clock");
  if (clock.x + clock.w > o.x) out.push("the clock runs into the ⋯ button");
  for (const t of m.topText) {
    if (t.lines > 1) out.push(`"${t.text}" wraps (${t.lines} lines)`);
    if (t.cut) out.push(`"${t.text}" cut`);
  }
  if (m.topbar !== "none") out.push("the top bar shows in a room");
  return out;
}

for (const size of SIZES)
  for (const mode of ["teams", "duel", "ffa"] as const)
    test(`the ${mode} room lines up at ${size.name}`, async ({
      browser,
    }, info) => {
      test.setTimeout(120_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: !!size.phone,
        hasTouch: !!size.phone,
      });
      try {
        const page = await context.newPage();
        const errors = await openHub(page);
        if (size.island) await setInsets(page, ISLAND);
        // Every state at once: you choosing (and hosting), a teammate ready,
        // an opponent locked in, one still choosing.
        await page.evaluate((mode) => {
          const w = window as any;
          w.__room("pvp", { mode, phase: "lobby" });
          const by = (id: string) =>
            w.__snap.players.find((p: any) => p.id === id);
          if (by("p3")) by("p3").ready = true;
          if (by("p4")) by("p4").locked = false;
        }, mode);
        await openPlayPanel(page);
        await pickRoomMode(page, mode);
        await createRoom(page);
        await expect
          .poll(async () => {
            await page.evaluate(() => (window as any).__push());
            return page.locator(".room-screen.is-pick > .pick-room").count();
          })
          .toBe(1);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(500);
        await settle(page);
        expect(misaligned(await measure(page))).toEqual([]);
        // Lock in: its padlock icon beside the label, the label whole.
        const cta = await page.evaluate(() => {
          const b = document.querySelector<HTMLElement>(".pr-cta")!;
          const label = b.querySelector("span")!;
          const svg = b.querySelector("svg");
          const br = b.getBoundingClientRect(),
            lr = label.getBoundingClientRect();
          return [
            label.textContent,
            !!svg && getComputedStyle(svg).display !== "none",
            label.scrollWidth > label.clientWidth + 1 ||
              lr.left < br.left + 4 ||
              lr.right > br.right - 4,
          ];
        });
        expect(cta).toEqual(["Lock in", true, false]);
        // The top bar's chat and ⋯ buttons belong to it: no disc or rim of
        // their own until hovered (owner, 19 Nov), and alike. Read once
        // the chat button's disc has faded out.
        await settle(page);
        const look = await page.evaluate(() =>
          ["#chat-button", ".pick-room .room-more"].map((q) => {
            const c = getComputedStyle(document.querySelector(q)!);
            return [c.backgroundColor, c.borderTopWidth, c.color];
          }),
        );
        // Bare icons, as the Lobby's gear and chat: no block, no rim.
        for (const l of look)
          expect(l.slice(0, 2)).toEqual(["rgba(0, 0, 0, 0)", "0px"]);
        // A hidden pick's "?" sits in its picture's middle: its ink, from
        // the picture drawn with and without it.
        const tile = page.locator(".pr-seat.is-hidden .pr-seat-art").first();
        const shot = async () => (await tile.screenshot()).toString("base64");
        const withQ = await shot();
        await tile
          .locator(".pr-mystery")
          .evaluate((e) => ((e as HTMLElement).style.visibility = "hidden"));
        const without = await shot();
        await tile
          .locator(".pr-mystery")
          .evaluate((e) => ((e as HTMLElement).style.visibility = ""));
        const off = await page.evaluate(
          async ([a, b]) => {
            const read = async (src: string) => {
              const img = new Image();
              img.src = `data:image/png;base64,${src}`;
              await img.decode();
              const c = document.createElement("canvas");
              c.width = img.width;
              c.height = img.height;
              const x = c.getContext("2d")!;
              x.drawImage(img, 0, 0);
              return x.getImageData(0, 0, c.width, c.height);
            };
            const A = await read(a),
              B = await read(b);
            let l = 1e9,
              r = -1,
              t = 1e9,
              bt = -1;
            for (let y = 0; y < A.height; y++)
              for (let x = 0; x < A.width; x++) {
                const i = (y * A.width + x) * 4;
                const d =
                  Math.abs(A.data[i] - B.data[i]) +
                  Math.abs(A.data[i + 1] - B.data[i + 1]) +
                  Math.abs(A.data[i + 2] - B.data[i + 2]);
                if (d > 60) {
                  l = Math.min(l, x);
                  r = Math.max(r, x);
                  t = Math.min(t, y);
                  bt = Math.max(bt, y);
                }
              }
            return {
              dx: (l + r + 1) / 2 - A.width / 2,
              dy: (t + bt + 1) / 2 - A.height / 2,
            };
          },
          [withQ, without] as const,
        );
        // A phone's small picture, drawn here at 1x, rounds to a whole
        // pixel.
        const slack = size.phone ? 1 : 0.5;
        expect(Math.abs(off.dx), `"?" ${off.dx},${off.dy}`).toBeLessThanOrEqual(
          slack,
        );
        expect(Math.abs(off.dy), `"?" ${off.dx},${off.dy}`).toBeLessThanOrEqual(
          slack,
        );
        // One padlock per locked seat: on its state tag, none on the
        // fighter's picture (it showed twice on desktop, owner 18 Nov).
        const PADLOCK = 'path[d="M8 11V8a4 4 0 0 1 8 0v3"]';
        expect(
          await page.locator(`.pr-seat .pr-seat-art ${PADLOCK}`).count(),
        ).toBe(0);
        expect(
          await page.locator(`.pr-seat .pr-state.is-locked ${PADLOCK}`).count(),
        ).toBeGreaterThan(0);
        expect(
          await layoutProblems(page, {
            inset: size.island ? ISLAND : undefined,
            phone: !!size.phone,
          }),
        ).toEqual([]);
        await snap(page, info, `room-alignment-${mode}-${size.name}`);
        // A teammate locked in, not ready: their fighter shows, and still
        // one padlock (on the tag), as in the owner's screenshot.
        if (mode === "teams") {
          await page.evaluate(() => {
            const w = window as any;
            w.__snap.players.find((p: any) => p.id === "p3").ready = false;
            w.__push();
          });
          const rae = page.locator('.pick-room [data-room-seat="p3"]');
          // (The narrowest phones show the state as the picture's frame:
          // the tag is in the page, not on show.)
          await expect(rae.locator(".pr-state.is-locked")).toHaveCount(1);
          await expect(rae).toHaveClass(/is-locked/);
          await expect(rae).not.toHaveClass(/is-hidden/);
          await expect(rae.locator(".pr-seat-fighter")).toHaveText("Tidefin");
          expect(await rae.locator(`.pr-seat-art ${PADLOCK}`).count()).toBe(0);
          expect(await rae.locator(`.pr-state ${PADLOCK}`).count()).toBe(1);
          expect(misaligned(await measure(page))).toEqual([]);
          await snap(page, info, `room-alignment-locked-${size.name}`);
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

// An open seat's plus sits on its dashed circle's middle (owner, 7 Dec: a
// typed "+" sat about 2 px low in Anton). Its ink and the circle's, each
// from the seat drawn with and without it, at 2x to see half a pixel.
for (const size of [SIZES[2], SIZES[1]])
  test(`an open seat's plus sits in its circle's middle at ${size.name}`, async ({
    browser,
  }) => {
    test.setTimeout(90_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: !!size.phone,
      hasTouch: !!size.phone,
      deviceScaleFactor: 2,
    });
    try {
      const page = await context.newPage();
      const errors = await openHub(page);
      await page.evaluate(() => {
        const w = window as any;
        w.__room("pvp", { mode: "teams", phase: "lobby" });
        w.__snap.players = w.__snap.players.slice(0, 1);
      });
      await openPlayPanel(page);
      await pickRoomMode(page, "teams");
      await createRoom(page);
      await expect
        .poll(async () => {
          await page.evaluate(() => (window as any).__push());
          return page.locator(".pick-room .room-seat.is-open").count();
        })
        .toBeGreaterThan(0);
      await page.evaluate(() => document.fonts.ready);
      await settle(page);
      const seat = page.locator(".pick-room .room-seat.is-open").first();
      const plus = seat.locator(".room-plus");
      const shot = async () => (await seat.screenshot()).toString("base64");
      const all = await shot();
      await plus.evaluate(
        (e) => ((e as HTMLElement).style.color = "transparent"),
      );
      const ring = await shot();
      await plus.evaluate(
        (e) => ((e as HTMLElement).style.borderColor = "transparent"),
      );
      const bare = await shot();
      const off = await page.evaluate(
        async (shots) => {
          const read = async (src: string) => {
            const img = new Image();
            img.src = `data:image/png;base64,${src}`;
            await img.decode();
            const c = document.createElement("canvas");
            c.width = img.width;
            c.height = img.height;
            const x = c.getContext("2d")!;
            x.drawImage(img, 0, 0);
            return x.getImageData(0, 0, c.width, c.height);
          };
          const [A, B, C] = await Promise.all(shots.map(read));
          /** The middle of what differs between two pictures. */
          const middle = (P: ImageData, Q: ImageData) => {
            let l = 1e9,
              r = -1,
              t = 1e9,
              b = -1;
            for (let y = 0; y < P.height; y++)
              for (let x = 0; x < P.width; x++) {
                const i = (y * P.width + x) * 4;
                const d =
                  Math.abs(P.data[i] - Q.data[i]) +
                  Math.abs(P.data[i + 1] - Q.data[i + 1]) +
                  Math.abs(P.data[i + 2] - Q.data[i + 2]);
                if (d > 40) {
                  l = Math.min(l, x);
                  r = Math.max(r, x);
                  t = Math.min(t, y);
                  b = Math.max(b, y);
                }
              }
            return { x: (l + r + 1) / 2, y: (t + b + 1) / 2, w: r - l + 1 };
          };
          const p = middle(A, B),
            c = middle(B, C);
          // Device pixels to CSS pixels.
          return {
            dx: (p.x - c.x) / 2,
            dy: (p.y - c.y) / 2,
            w: p.w,
            ring: c.w,
          };
        },
        [all, ring, bare],
      );
      expect(off.w, "the plus is drawn").toBeGreaterThan(8);
      expect(off.ring, "the circle is drawn").toBeGreaterThan(off.w);
      expect(Math.abs(off.dx), `plus ${off.dx},${off.dy}`).toBeLessThanOrEqual(
        0.5,
      );
      expect(Math.abs(off.dy), `plus ${off.dx},${off.dy}`).toBeLessThanOrEqual(
        0.5,
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
