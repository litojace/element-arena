/**
 * The results' stage: the court from its front with whoever stands on it.
 * It is made whole while the match loads, waits unseen through the fight,
 * and is shown as the match ends (stage-keeper.ts), so nothing is painted
 * or fetched in view. This folder comes with the battle kit (battle-kit.ts):
 * it paints with the arenas' own painters.
 */
import type { Snapshot } from "@arena/shared";
import { lowGraphics } from "../../graphics-quality";
import { t } from "../../i18n";
import { esc } from "../../ui/components";
import { viewportSize } from "../../viewport-size";
import type { Cast, CastMember } from "../end/view";
import { StageActor } from "./actor";
import { BossPictures } from "./boss-pictures";
import { groundPicture } from "./ground";
import { softGround } from "./soft-ground";
import type { StagePlan } from "../screen/stage-plan";

/** Canvas pixels per CSS px for the ground: soft paint gains nothing past 2. */
const MOST_DENSITY = 2;
const groundDensity = () =>
  lowGraphics() ? 1 : Math.min(MOST_DENSITY, devicePixelRatio || 1);

const nextFrame = () => new Promise((r) => requestAnimationFrame(r));
/** The order the podium's steps stand in, left to right. */
const STEPS = [2, 1, 3];

/** The podium's step for a place: its number, and whose it is. */
const step = (place: number, m: CastMember) =>
  `<span class="rx-step is-${place}${m.you ? " is-you" : ""}"><i>${place}</i><small>${esc(m.you ? t("hub.seat.you") : m.name)}</small></span>`;
/** Whoever has no step stands beside it. */
const beside = (place: number, m: CastMember) =>
  `<small class="rx-beside">${place} · ${esc(m.you ? t("hub.seat.you") : m.name)}</small>`;

/** The results have faded in over the court by then, on a slow phone too. */
const FADED_IN_MS = 600;

export class ResultsStage {
  readonly element = document.createElement("div");
  private readonly scene = document.createElement("div");
  private readonly podium = document.createElement("div");
  private actors = new Map<string, StageActor>();
  private boss?: BossPictures;
  private groundKey = "";
  /** The court's picture, and its soft copy behind the words. */
  private grounds: HTMLCanvasElement[] = [];
  private work: (() => void | Promise<void>)[] = [];
  private working = false;
  private disposed = false;
  /** When the results come on (performance.now), once the match is over. */
  private shownAt?: number;
  /** Who has the stage alone, until its victory scene is over. */
  private soloist?: StageActor;

  constructor() {
    this.element.className = "rx-stage is-waiting";
    this.element.setAttribute("aria-hidden", "true");
    this.scene.className = "rx-scene";
    this.podium.className = "rx-podium";
    this.element.innerHTML = '<div class="rx-shade"></div>';
    this.scene.append(this.podium);
    this.element.append(this.scene);
    document.body.append(this.element);
  }

  /** Makes what `plan` needs and it doesn't have yet. */
  prepare(plan: StagePlan, s: Snapshot) {
    this.element.dataset.kind = plan.kind;
    this.scene.style.setProperty("--n", String(plan.together));
    this.scene.dataset.count = String(plan.together);
    this.scene.classList.toggle("has-boss", !!plan.boss);
    this.syncGround(plan, s);
    this.syncActors(plan);
    this.syncBoss(plan);
    void this.run();
  }
  private syncGround(plan: StagePlan, s: Snapshot) {
    const size = {
        ...viewportSize(),
        density: groundDensity(),
      },
      key = JSON.stringify([plan.ground, size]);
    if (key === this.groundKey) return;
    this.groundKey = key;
    const { canvas, steps } = groundPicture(s, size),
      soft = softGround(canvas),
      before = this.grounds;
    this.grounds = [canvas, soft.canvas];
    // Under the ones before, which go once these are painted.
    this.element.prepend(...this.grounds);
    this.work.push(...steps, soft.paint, () => {
      for (const old of before) old.remove();
    });
  }
  private syncActors(plan: StagePlan) {
    const before = this.actors;
    this.actors = new Map();
    plan.actors.forEach((actor, i) => {
      const fresh = new StageActor(actor),
        kept = before.get(actor.id);
      if (kept?.key === fresh.key) {
        before.delete(actor.id);
        this.actors.set(actor.id, kept);
        return;
      }
      this.actors.set(actor.id, fresh);
      this.place(fresh, i % plan.together);
      if (plan.kind === "podium") fresh.element.dataset.place = String(i + 1);
      this.scene.append(fresh.element);
      this.work.push(() => fresh.prepare());
    });
    for (const gone of before.values()) gone.dispose();
  }
  private syncBoss({ boss }: StagePlan) {
    if (this.boss?.is(boss)) return;
    this.boss?.dispose();
    this.boss = boss && new BossPictures(boss.id, boss.gilded);
    if (this.boss) this.scene.prepend(...this.boss.elements);
  }
  private place({ element }: StageActor, i: number) {
    element.style.setProperty("--i", String(i));
  }

  /** One piece of work a frame, then the fighters asleep until the end. */
  private async run() {
    if (this.working) return;
    this.working = true;
    this.element.classList.remove("is-asleep");
    while (!this.disposed && !this.ready()) {
      // It counts as waiting until it is done (`ready`).
      await this.work[0]?.();
      this.work.shift();
      await nextFrame();
    }
    this.working = false;
    if (this.shownAt !== undefined || this.disposed) return;
    for (const a of this.actors.values()) a.sleep();
    this.element.classList.add("is-asleep");
  }
  ready() {
    return (
      !this.work.length &&
      [...this.actors.values()].every((a) => a.ready()) &&
      (this.boss?.ready() ?? true)
    );
  }
  /** Its ground hides the whole court: painted, and faded in. */
  covers(now: number) {
    return (
      this.shownAt !== undefined &&
      now - this.shownAt > FADED_IN_MS &&
      !this.work.length
    );
  }
  /** How far it is, for whoever waits (arena-wait.ts). */
  mark() {
    const ready = [...this.actors.values()].filter((a) => a.ready()).length;
    return `${this.work.length}:${ready}`;
  }

  /** The match is over: everyone where they ended up, moving `after` ms on. */
  show(cast: Cast, into: Element, after = 0) {
    this.shownAt ??= performance.now() + after;
    this.element.classList.remove("is-waiting", "is-asleep");
    into.prepend(this.element);
    const members = cast.kind === "podium" ? cast.places : cast.members,
      here = new Set(members.map((m) => m.id));
    for (const [id, a] of this.actors) a.element.hidden = !here.has(id);
    this.scene.style.setProperty("--n", String(members.length));
    this.scene.dataset.count = String(members.length);
    this.setSoloist(members);
    members.forEach((m, i) => this.stand(m, i, cast, after));
    this.drawPodium(cast);
    if (cast.kind === "side" && cast.boss) this.boss?.show(cast.boss.beaten);
  }
  /** In a group, a winner's scene plays first with nobody in its way. */
  private setSoloist(members: CastMember[]) {
    const first = members[0],
      lead = first && this.actors.get(first.id),
      alone = members.length > 1 && first.mood === "win" && lead?.hasScene();
    this.soloist = alone ? lead : undefined;
    this.markSolo();
  }
  private markSolo() {
    this.scene.classList.toggle("is-solo", !!this.soloist);
    for (const a of this.actors.values())
      a.element.classList.toggle("is-soloist", a === this.soloist);
  }
  /** The scene is over: the others come in and its winner joins them. */
  private gather(early = false) {
    const lead = this.soloist;
    if (!lead) return;
    this.soloist = undefined;
    const move = () => this.markSolo();
    if (early || lead.isStill()) lead.fadeTo(move);
    else lead.stepTo(move);
  }
  /** A tap: everyone in their place now. */
  finish() {
    this.gather(true);
  }
  private stand(m: CastMember, i: number, cast: Cast, after: number) {
    const a = this.actors.get(m.id);
    if (!a) return;
    const { element } = a,
      members = cast.kind === "podium" ? cast.places : cast.members;
    this.place(a, i);
    element.classList.toggle("is-you", m.you && members.length > 1);
    if (cast.kind === "podium") element.dataset.place = String(i + 1);
    else delete element.dataset.place;
    a.play(m.mood, {
      after,
      place: i,
      // Alone, a winner is as large as its whole victory scene fits.
      room:
        members.length === 1 || a === this.soloist
          ? this.scene.clientWidth
          : undefined,
      over: a === this.soloist ? () => this.gather() : undefined,
    });
  }
  private drawPodium(cast: Cast) {
    if (cast.kind !== "podium") return this.podium.replaceChildren();
    const at = (n: number) => cast.places[n - 1];
    this.podium.innerHTML =
      STEPS.map((n) => (at(n) ? step(n, at(n)) : "")).join("") +
      cast.places
        .slice(STEPS.length)
        .map((m, i) => beside(STEPS.length + 1 + i, m))
        .join("");
  }

  /** Unseen again: another match is on. */
  hide() {
    if (this.shownAt === undefined) return;
    this.shownAt = undefined;
    this.soloist = undefined;
    this.markSolo();
    for (const a of this.actors.values()) a.sleep();
    this.element.classList.add("is-waiting", "is-asleep");
    document.body.append(this.element);
  }
  dispose() {
    this.disposed = true;
    for (const a of this.actors.values()) a.dispose();
    this.boss?.dispose();
    this.element.remove();
  }
}
