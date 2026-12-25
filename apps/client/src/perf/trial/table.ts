import { locale } from "../../i18n";
import type { Pace, TrialSchedule } from "./schedule";
import { switchesFor } from "./switches";

/** The read-outs' look (perf-overlay.ts), over everything. */
const PANEL: Partial<CSSStyleDeclaration> = {
  position: "fixed",
  zIndex: "calc(var(--z-system) - 1)",
  background: "#0d1117",
  color: "#e8f0ff",
  font: "10px/1.35 ui-monospace, Menlo, Consolas, monospace",
  whiteSpace: "pre",
  borderRadius: "8px",
};

const WIDE = 25,
  num = (n: number, width: number, digits = 0) =>
    n.toFixed(digits).padStart(width);
const columns = ({ fps, stutter, work }: Pace) =>
  `${num(fps, 5, 1)} ${num(stutter * 100, 4)}% ${num(work, 5, 1)}`;

const signed = (n: number) => `${n < 0 ? "" : "+"}${n.toFixed(1)}`;
/** The mean gain, and the lowest and highest when measured again. */
function gained(gains: readonly number[]) {
  const mean = gains.reduce((sum, n) => sum + n, 0) / gains.length;
  if (gains.length < 2) return `${signed(mean)} (once)`;
  return `${signed(mean)} (${signed(Math.min(...gains))} to ${signed(Math.max(...gains))}, ${gains.length}×)`;
}

/** At this pace the screen holds the frames back, not the phone: rows here
 * can't be ranked against each other. */
const AT_THE_CAP = 59;

/** The whole table as text: one line a switch, the normal pace beside it. */
export function trialTable(run: TrialSchedule, about: string) {
  const lines = [
    about,
    `${"".padEnd(WIDE)}  fps stut  work | normal beside it | gain`,
  ];
  for (const { standing, pace, each } of run.byStanding())
    lines.push(
      `${`normal, ${standing} standing`.padEnd(WIDE)}${columns(pace)}   (${each[0]!.toFixed(1)} to ${each.at(-1)!.toFixed(1)}, ${each.length}×)`,
    );
  const verdicts = new Map(run.verdicts().map((v) => [v.id, v]));
  for (const { id, label } of switchesFor("all")) {
    if (!run.ids.includes(id)) continue;
    const v = verdicts.get(id);
    if (!v) {
      lines.push(`${label.padEnd(WIDE)}  not reached`);
      continue;
    }
    lines.push(
      `${label.padEnd(WIDE)}${columns(v.off)} |${columns(v.normal)} | ${gained(v.gains)}${v.off.fps >= AT_THE_CAP ? " at the cap" : ""}`,
    );
  }
  return lines.join("\n");
}

/** What is off right now, at the left edge, so nobody takes it for a bug. */
export class TrialLabel {
  private readonly el = document.createElement("div");
  constructor() {
    Object.assign(this.el.style, PANEL, {
      left: "calc(var(--safe-left, 0px) + 6px)",
      top: "34%",
      padding: "3px 6px",
      pointerEvents: "none",
    });
    document.body.append(this.el);
  }
  show(text: string) {
    if (this.el.textContent === text) return;
    this.el.textContent = text;
    this.el.hidden = !text;
  }
  remove() {
    this.el.remove();
  }
}

/** For the tester, who needn't read the table: only testers see it, so two
 * languages do. */
const ask = () =>
  locale() === "vi"
    ? "Chụp màn hình bảng này rồi gửi lại nha."
    : "Take a screenshot of this table and send it back.";

let shown: HTMLElement | undefined;
/** The table over any screen, to screenshot, until closed (or the next
 * match's fight begins under it). */
export function showTrialTable(text: string) {
  hideTrialTable();
  const box = document.createElement("div"),
    words = document.createElement("p"),
    close = document.createElement("button");
  box.className = "trial-table";
  Object.assign(box.style, PANEL, {
    left: "50%",
    top: "50%",
    transform: "translate(-50%, -50%)",
    padding: "10px 12px",
    maxHeight: "calc(100% - 12px)",
    overflow: "auto",
  });
  box.textContent = text;
  close.type = "button";
  close.textContent = "Close";
  Object.assign(close.style, {
    display: "block",
    minWidth: "88px",
    minHeight: "44px",
    margin: "8px auto 0",
    font: "inherit",
  });
  close.onclick = hideTrialTable;
  words.textContent = ask();
  Object.assign(words.style, {
    margin: "6px 0 0",
    textAlign: "center",
    color: "inherit",
    font: "700 15px/1.4 var(--font-body)",
  });
  box.append(words, close);
  document.body.append(box);
  shown = box;
}
export function hideTrialTable() {
  shown?.remove();
  shown = undefined;
}
