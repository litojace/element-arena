import type { Pace, TrialSchedule } from "./schedule";
import { TRIAL_SWITCHES } from "./switches";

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

/** The whole table as text: one line a switch, the normal pace beside it. */
export function trialTable(run: TrialSchedule, about: string) {
  const lines = [
    about,
    `${"".padEnd(WIDE)}  fps stut  work | normal beside it | gain`,
  ];
  for (const { standing, times, pace } of run.byStanding())
    lines.push(
      `${`normal, ${standing} standing`.padEnd(WIDE)}${columns(pace)}   (${times}×)`,
    );
  const verdicts = new Map(run.verdicts().map((v) => [v.id, v]));
  for (const { id, label } of TRIAL_SWITCHES) {
    const v = verdicts.get(id);
    if (!v) {
      lines.push(`${label.padEnd(WIDE)}  not reached`);
      continue;
    }
    lines.push(
      `${label.padEnd(WIDE)}${columns(v.off)} |${columns(v.normal)} | ${gained(v.gains)}`,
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

/** The table over the screen, to screenshot, until closed. */
export function showTrialTable(text: string) {
  const box = document.createElement("div"),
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
  close.onclick = () => box.remove();
  box.append(close);
  document.body.append(box);
  return box;
}
