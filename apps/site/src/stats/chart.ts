// The stats page's chart: a bar for each day's visitors, today's in its own
// colour, the best day and today with their numbers on.
import { count, fmt, shortDay } from "./format";
import type { Day } from "./types";

const SVG = "http://www.w3.org/2000/svg";
/** Fewer days than this would leave a bar or two alone on the plot. */
const MIN_DAYS = 7;
const MAX_BAR = 30;
/** Room one day's label needs under the bars ("Dec 22"). */
const LABEL_ROOM = 58;
const LEFT = 34;
const TOP = 24;
const BOTTOM = 28;

/** A tidy top for the y axis, with a whole number half way up. */
export function niceMax(n: number) {
  if (n <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 4, 6, 8, 10].find((m) => m * p >= n)! * p;
}

/** The days worth a bar: from the first day counted on, a week at least. */
export function shownDays(days: Day[], firstDay: string | null) {
  const first = days.findIndex((d) => firstDay !== null && d.day >= firstDay);
  const from = first < 0 ? days.length : first;
  return days.slice(Math.max(0, Math.min(from, days.length - MIN_DAYS)));
}

/** The best day's index; the latest of equals, -1 when nobody came. */
export function bestDay(days: Day[]) {
  const best = Math.max(0, ...days.map((d) => d.visitors));
  return best ? days.map((d) => d.visitors).lastIndexOf(best) : -1;
}

function add(
  parent: Element,
  tag: string,
  attrs: Record<string, string | number>,
  text = "",
) {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  parent.append(node);
  return node;
}

function tooltip() {
  const tip = document.createElement("div");
  tip.className = "stats-tip";
  tip.hidden = true;
  const day = document.createElement("span");
  const visitors = document.createElement("b");
  const views = document.createElement("span");
  tip.append(day, visitors, views);
  const fill = (d: Day) => {
    day.textContent = shortDay(d.day, { weekday: "short", year: "numeric" });
    visitors.textContent = count(d.visitors, "visitor");
    views.textContent = count(d.views, "view");
  };
  return { tip, fill };
}

/** Draws `days` (the last is today) at the box's own width, so its words
 * stay 13 px on a phone too. */
export function chart(el: HTMLElement, days: Day[]) {
  el.replaceChildren();
  const W = Math.max(260, Math.round(el.clientWidth || 640));
  const H = Math.round(Math.min(270, Math.max(190, W * 0.34)));
  const plotW = W - LEFT;
  const plotH = H - TOP - BOTTOM;
  const base = TOP + plotH;
  const last = days.length - 1;
  const best = bestDay(days);
  const max = niceMax(Math.max(0, ...days.map((d) => d.visitors)));
  const total = days.reduce((s, d) => s + d.visitors, 0);
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "group");
  svg.setAttribute(
    "aria-label",
    `Visitors a day from ${shortDay(days[0].day)} to ${shortDay(days[last].day)}: ${fmt(total)} in all.`,
  );
  for (const v of [0, max / 2, max]) {
    const y = base - (v / max) * plotH;
    add(svg, "line", {
      x1: LEFT,
      x2: W,
      y1: y,
      y2: y,
      class: v ? "grid" : "base",
    });
    add(svg, "text", { x: LEFT - 8, y: y + 4, class: "ylab" }, fmt(v));
  }

  const step = plotW / days.length;
  const barW = Math.min(MAX_BAR, Math.max(1, step - Math.min(3, step * 0.25)));
  const centre = (i: number) => LEFT + (i + 0.5) * step;
  const { tip, fill } = tooltip();
  days.forEach((d, i) => {
    const h = (d.visitors / max) * plotH;
    const g = add(svg, "g", {
      class: i === last ? "bar is-today" : "bar",
      tabindex: 0,
      role: "img",
      "aria-label": `${shortDay(d.day, { year: "numeric" })}: ${count(d.visitors, "visitor")}, ${count(d.views, "view")}`,
    });
    // The hit area: the whole column, taller and wider than the bar.
    add(g, "rect", {
      x: LEFT + i * step,
      y: TOP,
      width: step,
      height: plotH,
      class: "hit",
    });
    if (h > 0)
      add(g, "rect", {
        x: centre(i) - barW / 2,
        y: base - h,
        width: barW,
        height: h,
        class: "fill",
      });
    const showTip = () => {
      fill(d);
      tip.hidden = false;
      // Over its column, kept inside the chart.
      const box = el.getBoundingClientRect();
      const x = (centre(i) / W) * box.width;
      const half = tip.offsetWidth / 2;
      tip.style.left = `${Math.min(Math.max(x, half), box.width - half)}px`;
      g.classList.add("on");
    };
    const hideTip = () => {
      tip.hidden = true;
      g.classList.remove("on");
    };
    g.addEventListener("pointerenter", showTip);
    g.addEventListener("pointerleave", hideTip);
    g.addEventListener("focus", showTip);
    g.addEventListener("blur", hideTip);
  });

  // Numbers on today's bar and the best day's, unless the two would touch.
  const numbered = [last];
  if (best >= 0 && (last - best) * step >= 30) numbered.push(best);
  for (const i of numbered)
    add(
      svg,
      "text",
      {
        x: centre(i),
        y: base - (days[i].visitors / max) * plotH - 7,
        class: i === last ? "cap is-today" : "cap",
      },
      fmt(days[i].visitors),
    );

  // Days under the bars, evenly back from today.
  const every = Math.ceil(LABEL_ROOM / step);
  for (let i = last; i >= 0; i -= every) {
    if (centre(i) - LABEL_ROOM / 2 < 0) break;
    const today = i === last;
    // Today's stays inside a narrow last column's right edge.
    const x = Math.min(centre(i), W - 19);
    add(
      svg,
      "text",
      { x, y: H - 7, class: today ? "xlab is-today" : "xlab" },
      today ? "Today" : shortDay(days[i].day),
    );
  }
  el.append(svg, tip);
}
