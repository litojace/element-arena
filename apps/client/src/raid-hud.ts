/**
 * The boss HUD at the top of a raid: name, phase, health with its damage
 * trail and rite marks, the stagger (or brazier / light relay) meter, the
 * callout and the clock. Storm Twins add one bar per twin.
 *
 * Snapshots arrive about 15 times a second. The HUD's structure only changes
 * with the boss (and, for the Storm Twins, the twins), so it is built once
 * per boss and later snapshots write only the text, attributes, classes and
 * widths that changed. The callout keeps its `role="status"` element, so a
 * screen reader announces a new cue instead of a region being swapped out.
 */
import { challengeOf, shownFloor } from "./spire/weekly/challenge";
import { weeklyRuleName } from "./spire/weekly/words";
import { healthTrail } from "./raid-health-trail";
import { twinBars, type TwinBarView } from "./storm-twins-controls";
import { raidCue } from "./raid-presentation";
import { prismRelayHold } from "../../../packages/shared/src/raid";
import { locale, t } from "./i18n";
import { raidBossTitle } from "./raid-words";
import type { Fighter, Snapshot } from "@arena/shared";
import {
  spireCue,
  spireFloorProgress,
  spireHudLine,
  spireWaveLabel,
} from "./spire-battle";
import { setHudText } from "./hud-dom";
import {
  tryMark,
  tryMarkLabel,
  tryState,
  type TryState,
} from "./spire/second-try";
import { keeperCount, keeperCue, keeperTitle } from "./story/keeper-phase";
import { stageLabel } from "./story/stage-label";
import {
  storyCaptainName,
  storyFloor,
  type StoryFloor,
} from "./story/story-floor";
import { recentStoryLine } from "./story/story-lines";

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const time = (s: number) =>
  `${Math.floor(s / 60)}:${Math.floor(s % 60)
    .toString()
    .padStart(2, "0")}`;

/**
 * A Spire floor's HUD title in the player's language, in capitals ("THE
 * SPIRE · FLOOR 7", the week's rule in a challenge, or the floor and its
 * elite). Worded once per floor: the HUD is painted with every snapshot.
 */
type SpireClimb = NonNullable<NonNullable<Snapshot["raid"]>["spire"]>;
const spireTitles = new Map<string, string>();
function spireTitle(climb: SpireClimb, elite?: string) {
  const floor = shownFloor(climb),
    rule = challengeOf(climb)?.rule,
    key = `${rule ?? ""}|${floor}|${elite ?? ""}`;
  let title = spireTitles.get(key);
  if (title === undefined) {
    title = (
      elite
        ? t("spire.floorTitle", { floor, name: elite })
        : rule
          ? weeklyRuleName(rule)
          : t("spire.kicker", { floor })
    ).toLocaleUpperCase(locale());
    spireTitles.set(key, title);
  }
  return title;
}

/** A story stage's own title: its captain's name, else the stage's. */
const storyTitle = (floor: StoryFloor, { story }: Snapshot, me: Fighter) =>
  (
    storyCaptainName(floor, me.character) ??
    stageLabel(story!.stageId, story!.encore)
  ).toLocaleUpperCase(locale());

/** Phase thresholds on the health bar (rite choices open there). */
const MARKS = [67, 33] as const;
const TWIN_COLOURS = ["#ffe18b", "#8edfff"] as const;

export interface RaidHudView {
  /** What the HUD's structure depends on: rebuilt when this changes. */
  key: string;
  stormTwins: boolean;
  title: string;
  phase: number;
  health: number;
  trail: number;
  stagger: number;
  staggerLabel: string;
  cue: string;
  elapsed: string;
  twins: TwinBarView[];
  /** A story phase's count fills the bar in place of the boss's health. */
  count?: { label: string };
  /**
   * The Spire: its line ("Floor 7 · Wave 2/3 · 2 Echoes") replaces the phase.
   * A wave floor's bar is the floor's progress, one slice per wave, labelled
   * "Wave 2/3" (not a health bar: it fills as the Echoes fall).
   */
  spire?: {
    line: string;
    bar: "floor" | "elite" | "boss";
    wave?: number;
    waves?: number;
    label?: string;
    /** The climb's second try: waiting or spent (none in a story stage). */
    secondTry?: TryState;
  };
}

/** Everything the HUD shows for this snapshot. Moves the damage trails along. */
export function raidHudView(state: Snapshot, me: Fighter): RaidHudView {
  const climb = state.raid?.spire;
  if (climb && climb.kind !== "boss") return spireHudView(state, me);
  const r = state.raid!,
    boss = state.players.find((p) => p.id === r.bossId),
    stormTwins = r.boss === "storm-twins";
  const twins = stormTwins ? twinBars(state) : [];
  const health = Math.max(
    0,
    Math.min(
      100,
      ((stormTwins
        ? state.players
            .filter((p) => p.raidBoss)
            .reduce((sum, p) => sum + Math.max(0, p.hp), 0)
        : (boss?.hp ?? 0)) /
        r.maxHp) *
        100,
    ),
  );
  const exposed = r.exposedUntil > state.time;
  const lit =
    r.boss === "emberwing"
      ? (r.braziers ?? []).filter((b) => b.litUntil > state.time).length
      : 0;
  let title = raidBossTitle(r).toUpperCase();
  if (r.gilded) title = t("raid.hud.gilded", { boss: title });
  if (
    !stormTwins &&
    (exposed || r.staggerUntil > state.time || r.permanentGround)
  )
    title = t("raid.hud.exposed", { title });
  if ((r.enrage ?? 0) > 0) title = t("raid.hud.furious", { title });
  // A story Keeper's phase: the boss holds, and the phase's line is the callout.
  title = keeperTitle(r, title);
  const count = keeperCount(r);
  return {
    key: `${r.boss}|${twins.map((x) => `${x.id}:${x.name}`).join(",")}`,
    stormTwins,
    title,
    phase: r.phase,
    health,
    trail: healthTrail(`raid:${r.boss}`, health),
    stagger:
      r.boss === "emberwing"
        ? r.permanentGround || exposed
          ? 100
          : r.airborne
            ? (lit / 3) * 100
            : r.stagger
        : r.boss === "prismatail"
          ? exposed
            ? 100
            : Math.min(
                100,
                ((r.lightHold ?? 0) / prismRelayHold(r.phase, r.partySize)) *
                  100,
              )
          : r.staggerUntil > state.time
            ? 100
            : r.stagger,
    staggerLabel:
      r.boss === "emberwing"
        ? r.permanentGround
          ? t("raid.hud.paperTorn")
          : r.airborne
            ? t("raid.hud.airborne", { n: lit })
            : exposed
              ? t("raid.hud.grounded")
              : t("raid.hud.stagger")
        : r.boss === "prismatail"
          ? exposed
            ? t("raid.hud.heartExposed")
            : t("raid.hud.relay")
          : r.staggerUntil > state.time
            ? t("raid.hud.staggerOpen")
            : t("raid.hud.stagger"),
    cue:
      keeperCue(state, me.id) ??
      recentStoryLine(r.message ?? "", state.time) ??
      raidCue(state, me.id),
    elapsed: time(r.elapsed),
    twins,
    // The Spire's boss floor: the raid's boss bar, the floor and its clock.
    ...(climb
      ? {
          key: `spire|boss|${climb.secondTry ? "try|" : ""}${r.boss}|${twins.map((t) => t.id).join(",")}`,
          cue:
            climb.clearedAt !== undefined
              ? spireCue(state)
              : raidCue(state, me.id),
          elapsed: time(Math.max(0, climb.limit - r.elapsed)),
          spire: {
            line: `Floor ${climb.floor} · Phase ${r.phase}/3`,
            bar: "boss" as const,
            secondTry: tryState(climb.secondTry),
          },
        }
      : {}),
    // One bar, whoever holds: the Storm Twins' two make room for it.
    ...(count
      ? {
          key: `story|${r.boss}`,
          stormTwins: false,
          twins: [],
          health: count.percent,
          trail: count.percent,
          count: { label: count.label },
        }
      : {}),
  };
}

/**
 * The Spire's HUD: wave floors show the floor's progress (no boss); the
 * elite keeps a boss bar and its stagger.
 */
export function spireHudView(state: Snapshot, me: Fighter): RaidHudView {
  const r = state.raid!,
    s = r.spire!,
    elite =
      s.kind === "elite"
        ? state.players.find((p) => p.id === s.eliteId)
        : undefined;
  const story = storyFloor(state);
  // A story captain on its way: its bar stands full, not a floor's progress.
  const boss = !!elite || (!!story?.captain && s.clearedAt === undefined);
  const health = elite
    ? Math.max(
        0,
        Math.min(100, (Math.max(0, elite.hp) / Math.max(1, r.maxHp)) * 100),
      )
    : boss
      ? 100
      : spireFloorProgress(state);
  return {
    key: `spire|${s.secondTry ? "try|" : ""}${s.kind}|${boss ? "elite" : `floor|${s.waves}`}`,
    stormTwins: false,
    title: story ? storyTitle(story, state, me) : spireTitle(s, elite?.name),
    phase: 1,
    health,
    trail: healthTrail(boss ? `spire:elite` : `spire:floor`, health),
    stagger: r.staggerUntil > state.time ? 100 : r.stagger,
    staggerLabel:
      r.staggerUntil > state.time
        ? t("spire.hud.reeling")
        : t("raid.hud.stagger"),
    cue: spireCue(state),
    elapsed: time(Math.max(0, s.limit - r.elapsed)),
    twins: [],
    spire: boss
      ? {
          line: spireHudLine(state),
          bar: "elite",
          secondTry: tryState(s.secondTry),
        }
      : {
          line: spireHudLine(state),
          secondTry: tryState(s.secondTry),
          bar: "floor",
          wave: Math.min(s.waves, Math.max(1, s.wave)),
          waves: s.waves,
          label: spireWaveLabel(state),
        },
  };
}

/** The HUD's structure for a boss: values are filled in by `paintRaidHud`. */
function skeleton(view: RaidHudView) {
  const twins = view.stormTwins
    ? `<div class="raid-twin-health">${view.twins
        .map((tw, i) => {
          const name = escape(tw.name);
          return `<div class="raid-twin-bar" style="--twin-color:${TWIN_COLOURS[i ? 1 : 0]}"><div><b>${name}</b><span data-hud="t${i}-status"></span></div><div class="raid-twin-track" role="progressbar" aria-label="${escape(t("raid.twins.health", { twin: tw.name }))}" aria-valuemin="0" aria-valuemax="100" data-hud="t${i}-track"><i class="raid-boss-trail" data-hud="t${i}-trail"></i><i class="raid-boss-fill" data-hud="t${i}-fill"></i><span class="raid-boss-pct" aria-hidden="true" data-hud="t${i}-pct"></span></div><div class="raid-twin-stagger" title="${escape(t("raid.twins.stagger", { twin: tw.name }))}"><i data-hud="t${i}-stagger"></i></div></div>`;
        })
        .join("")}</div>`
    : "";
  const spire = view.spire;
  const floor = spire?.bar === "floor";
  // A bar that fills as you go, not a boss's health running out.
  const fills = floor || !!view.count;
  const bar = floor
    ? "Floor progress"
    : escape(t(view.count ? "story.keeper.count" : "raid.hud.health"));
  // A wave floor's bar: a divider where each wave's slice ends.
  const waveMarks = floor
    ? Array.from(
        { length: Math.max(0, (spire.waves ?? 0) - 1) },
        (_, i) =>
          `<span class="raid-health-mark spire-wave-mark" style="left:${(((i + 1) / spire.waves!) * 100).toFixed(3)}%" aria-hidden="true" data-hud="wave${i}"></span>`,
      ).join("")
    : "";
  return `<div class="raid-boss-heading">${spire?.secondTry ? tryMark() : ""}<b data-hud="title"></b><span class="raid-boss-phase" data-hud="phase"></span></div>${twins}<div class="raid-boss-health${floor ? " is-spire-floor" : view.count ? " is-story-count" : ""}" role="progressbar" aria-label="${bar}" aria-valuemin="0" aria-valuemax="100" data-hud="health"><i class="raid-boss-trail" data-hud="trail"></i><i class="raid-boss-fill" data-hud="fill"></i>${waveMarks}${fills || (spire && spire.bar !== "boss") ? "" : MARKS.map((mark, i) => `<span class="raid-health-mark" style="left:${mark}%" aria-hidden="true" data-hud="mark${i}"></span>`).join("")}<span class="raid-boss-pct" aria-hidden="true" data-hud="pct"></span></div><div class="raid-stagger"${view.stormTwins || fills ? " hidden" : ""}><i data-hud="stagger"></i><span data-hud="stagger-label"></span></div><div class="raid-status-row"><p class="raid-callout" role="status" data-hud="cue"></p><div class="raid-elapsed" role="timer" aria-label="${spire ? "Time left on this floor" : escape(t("raid.hud.elapsed"))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg><b data-hud="elapsed"></b></div></div>`;
}

interface Mounted {
  hud: HTMLElement;
  key: string;
  /** The HUD's first child when built: another owner replacing it shows here. */
  first: Element | null;
  parts: Map<string, HTMLElement>;
  /** Last value written per part and property. */
  written: Map<string, string>;
}
let mounted: Mounted | undefined;

function write(
  m: Mounted,
  part: string,
  property: string,
  value: string,
): void {
  const id = `${part} ${property}`;
  if (m.written.get(id) === value) return;
  const el = m.parts.get(part);
  if (!el) return;
  m.written.set(id, value);
  if (property === "text") setHudText(el, value);
  else if (property === "width") el.style.width = value;
  // A meter's share (0–100) for its transform (style.css): no layout.
  else if (property === "fill") el.style.setProperty("--fill", value);
  else if (property === "passed") el.classList.toggle("is-passed", !!value);
  else el.setAttribute(property, value);
}

/**
 * Show the view in the HUD element. Builds the structure when the element,
 * the boss or the twins changed (or other code replaced the insides), and
 * otherwise touches only what changed. Returns whether it was rebuilt.
 */
export function paintRaidHud(hud: HTMLElement, view: RaidHudView): boolean {
  let m = mounted;
  const rebuild =
    !m ||
    m.hud !== hud ||
    m.key !== view.key ||
    hud.firstElementChild !== m.first;
  if (rebuild) {
    hud.innerHTML = skeleton(view);
    const parts = new Map<string, HTMLElement>();
    for (const el of Array.from(
      hud.querySelectorAll<HTMLElement>("[data-hud]"),
    ))
      parts.set(el.dataset.hud!, el);
    m = mounted = {
      hud,
      key: view.key,
      first: hud.firstElementChild,
      parts,
      written: new Map(),
    };
  }
  m = m!;
  write(m, "title", "text", view.title);
  write(
    m,
    "phase",
    "text",
    view.spire?.line ?? t("raid.hud.phase", { n: view.phase }),
  );
  write(
    m,
    "phase",
    "aria-label",
    view.spire?.line ?? t("raid.hud.phaseLabel", { n: view.phase }),
  );
  view.twins.forEach((t, i) => {
    write(m, `t${i}-status`, "text", t.status);
    write(m, `t${i}-track`, "aria-valuenow", `${Math.round(t.percent)}`);
    write(m, `t${i}-trail`, "width", `${t.trail}%`);
    write(m, `t${i}-fill`, "width", `${t.percent}%`);
    write(m, `t${i}-pct`, "text", `${Math.ceil(t.percent)}%`);
    write(m, `t${i}-stagger`, "fill", `${t.stagger}`);
  });
  const rounded = Math.round(view.health);
  write(m, "health", "aria-valuenow", `${rounded}`);
  write(
    m,
    "health",
    "aria-valuetext",
    view.spire?.bar === "floor"
      ? `${view.spire.label}: ${rounded}% of the floor beaten.`
      : view.count
        ? view.count.label
        : view.spire
          ? `${rounded}% health.`
          : t("raid.hud.healthText", { n: rounded }),
  );
  write(m, "trail", "width", `${view.trail}%`);
  write(m, "fill", "width", `${view.health}%`);
  MARKS.forEach((_, i) =>
    write(m, `mark${i}`, "passed", view.phase > i + 1 ? "1" : ""),
  );
  // A wave floor's bar counts waves, not health.
  for (let i = 0; i < (view.spire?.waves ?? 1) - 1; i++)
    write(m, `wave${i}`, "passed", (view.spire?.wave ?? 1) > i + 1 ? "1" : "");
  write(
    m,
    "pct",
    "text",
    view.count?.label ?? view.spire?.label ?? `${Math.ceil(view.health)}%`,
  );
  write(m, "stagger", "fill", `${view.stagger}`);
  write(m, "stagger-label", "text", view.staggerLabel);
  write(m, "cue", "text", view.cue);
  write(m, "cue", "title", view.cue);
  write(m, "elapsed", "text", view.elapsed);
  const secondTry = view.spire?.secondTry;
  if (secondTry) {
    write(m, "try", "data-try", secondTry);
    write(m, "try", "aria-label", tryMarkLabel(secondTry));
  }
  return rebuild;
}

/** Forget the built HUD (tests; a fresh element is rebuilt anyway). */
export function resetRaidHud() {
  mounted = undefined;
}
