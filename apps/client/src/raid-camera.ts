import type { RaidState, RaidWarning } from "../../../packages/shared/src/raid";
import { arenaViewport, PHONE_PVP_ZOOM } from "./arena-viewport";
import type { CameraView } from "./follow-camera";

/**
 * How much further than the court the whole-court view reaches, over it and
 * under it (world px): who stands by its top edge has a head to show, and a
 * computer's skill row covers the bottom of the view.
 */
export interface CourtSpan {
  above: number;
  below: number;
}
const COURT_ONLY: CourtSpan = { above: 0, below: 0 };

/** Fit the entire raid below its HUD, uniformly and without following a raider. */
export function raidCameraView(
  width: number,
  height: number,
  hudBottom = 0,
  { above, below }: CourtSpan = COURT_ONLY,
): CameraView {
  width = Math.max(1, width);
  height = Math.max(1, height);
  const top = Math.max(0, Math.min(height - 1, hudBottom));
  const zoom = Math.min(width / 1600, (height - top) / (900 + above + below));
  return {
    x: 800,
    y: 450 + (below - above) / 2 - top / (2 * zoom),
    zoomX: zoom,
    zoomY: zoom,
    fighterX: 1,
    fighterY: 1,
  };
}

/** How far the view leans from the raider toward the boss (0: none, 1: centred on it). */
export const RAID_BOSS_PULL = 0.35;
/** The raider stays inside this share of the visible half-width/height. */
const RAIDER_MARGIN = 0.62;
/** The same up and down, while the boss wears something you must read (headroom). */
const RAIDER_MARGIN_READING = 0.8;
type Point = { x: number; y: number };
/**
 * The boss, how far over its feet something must stay readable (none: 0),
 * and the room it needs each side of it (CONTROL_PAD by default); world px.
 */
export type RaidCameraBoss = Point & { headroom?: number; room?: number };
const clamp = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, n));

/**
 * How much of the screen the touch controls cover at each side (game px):
 * the joystick's right edge from the left, the skill buttons' left edge from
 * the right. Measured when the battle is laid out (never per frame).
 */
export interface ControlSides {
  left: number;
  right: number;
}
const NO_SIDES: ControlSides = { left: 0, right: 0 };
/**
 * The controls' sides until they are laid out (a match's first frames):
 * measured again at most every `every` ms, never every frame, and the first
 * full measure (both sides) handed to `keep`.
 */
export function controlSidesRetry(
  measure: () => ControlSides,
  keep: (sides: ControlSides) => void,
  every = 250,
) {
  let at = -Infinity,
    last = NO_SIDES;
  return (now: number): ControlSides => {
    if (now - at < every) return last;
    at = now;
    last = measure();
    if (last.left > 0 && last.right > 0) keep(last);
    return last;
  };
}
/** Room kept between your raider and the controls (world px, about a fighter's half-width). */
const CONTROL_PAD = 55;

/**
 * The camera centres (world x) that put `p` on screen between the controls
 * at this zoom, with `room` (world px, CONTROL_PAD by default) to spare.
 */
export function clearBand(
  p: number,
  zoom: number,
  width: number,
  sides: ControlSides,
  room = CONTROL_PAD,
): [number, number] {
  const pad = room * zoom;
  return [
    p - (width / 2 - sides.right - pad) / zoom,
    p + (width / 2 - sides.left - pad) / zoom,
  ];
}
/**
 * Warnings that land as a circle on their spot (x, y), often several at once
 * and chasing you a step further each (Shade Pounce): where they land near
 * you must show, clear of the touch controls, to be dodged.
 */
const LANDING_CIRCLES: ReadonlySet<string> = new Set(["pounce"]);
/** A landing circle this near your raider (world px) is yours to dodge. */
export const THREAT_REACH = 300;
/** Room kept between such a circle's centre and the controls (world px): its paw mark (22) and the camera's last few px of easing. */
const THREAT_PAD = 40;

/** The landing circles within THREAT_REACH of `raider`, nearest first. */
export function raidThreatsNear(
  warnings: readonly Pick<RaidWarning, "kind" | "x" | "y">[],
  raider: Point,
): Point[] {
  const away = (w: Point) => Math.hypot(w.x - raider.x, w.y - raider.y);
  return warnings
    .filter((w) => LANDING_CIRCLES.has(w.kind) && away(w) <= THREAT_REACH)
    .sort((a, b) => away(a) - away(b))
    .map((w) => ({ x: w.x, y: w.y }));
}

/** Is this screen x (game px) under the joystick's or the skill buttons' column? */
export function underControls(x: number, width: number, sides: ControlSides) {
  return (
    (sides.left > 0 && x < sides.left) ||
    (sides.right > 0 && x > width - sides.right)
  );
}
/** The court's edges may scroll past the screen's edges this far (screen px), so a raider at a wall can still stand clear of the controls. */
export function apronFor(sides: ControlSides, zoom: number): ControlSides {
  const pad = CONTROL_PAD * zoom;
  return {
    left: sides.left ? sides.left + pad : 0,
    right: sides.right ? sides.right + pad : 0,
  };
}

/**
 * How far past the court's walls a phone's follow camera may look (world
 * px). Every raid arena paints its world out past the walls (world-art/),
 * and the Spire has its sky, so the view no longer stops dead at the court's
 * edge: a raider by a wall stays nearer the middle of the screen, with room
 * to see what's coming and clear of the screen's edge and controls.
 */
export const RAID_OVERSCROLL = 120;

/**
 * A landscape phone's steady raid zoom: halfway (in scale) between the
 * whole-court overview and a PvP match's zoom (PHONE_PVP_ZOOM), so a boss's
 * casts round your raider stay in sight, never as far out as the whole
 * court nor as close as PvP (owner, 16 Dec 2026: "ko xa quá cũng ko nên quá
 * gần như pvp để còn thấy được chiêu của boss"). Measured with bots on every
 * boss (docs/raid-viewport.md): the way out of each warning that reaches you
 * is in view at 844×390, 852×393, 932×430 and 667×375. Earlier the court
 * covered the space below the HUD (owner, 20 Nov 2026: the whole court made
 * fighters tiny) and pulled out to the whole court for court-wide casts.
 */
export function raidFollowZoom(width: number, height: number, top: number) {
  const overview = raidCameraView(width, height, top).zoomX;
  const pvp = arenaViewport(width, height, true).zoomX * PHONE_PVP_ZOOM;
  return Math.max(overview, Math.sqrt(overview * pvp));
}

/**
 * Keep a camera centre (world) near the court at this zoom: the view may
 * reach RAID_OVERSCROLL past the court's edges (plus the apron at the sides),
 * the court's top edge never goes up under the HUD, and where the court is
 * smaller than the view it is centred in the space below the HUD.
 */
function clampCentre(
  c: Point,
  zoom: number,
  width: number,
  height: number,
  top: number,
  /** Screen px the court's left/right edges may scroll in from the screen's. */
  apron: ControlSides = NO_SIDES,
): Point {
  const halfW = width / zoom / 2;
  // The visible world below the HUD, as a centre and half-height.
  const halfVis = (height - top) / zoom / 2,
    lift = top / zoom / 2;
  // The painted world past the walls fills whatever shows there.
  const over = RAID_OVERSCROLL;
  const xLo = halfW - apron.left / zoom - over,
    xHi = 1600 - halfW + apron.right / zoom + over;
  const x = xLo <= xHi ? clamp(c.x, xLo, xHi) : 800;
  const yLo = halfVis - over,
    yHi = 900 - halfVis + over;
  const visY = yLo <= yHi ? clamp(c.y + lift, yLo, yHi) : 450;
  return { x, y: visY - lift };
}

/** How gently the view glides into and out of a dream's whole court (ms, the ease's time constant). */
export const DREAM_GLIDE_MS = 600;
/** The warnings that are a dream: their answer is on the rune pads. */
const DREAMS: ReadonlySet<string> = new Set([
  "dream-sequence",
  "twin-dream",
  "dream-tide",
]);

/**
 * Is a dream on? Snoozaku's rune pads are then the whole fight, laid out to
 * be read clear of the dream panel and the touch controls in the whole-court
 * view, so a phone shows the whole court for the dream (9 to 14 s), easing
 * out once and back in once. Every other cast keeps the steady zoom.
 */
export function raidDreaming(
  raid: Pick<RaidState, "dream" | "warnings">,
  now: number,
) {
  return (
    (!!raid.dream && raid.dream.until > now) ||
    raid.warnings.some((w) => DREAMS.has(w.kind))
  );
}

/** The camera centres (world x) that keep the raider in the view's middle share, clear of the controls. */
function raiderBand(
  x: number,
  zoom: number,
  width: number,
  sides: ControlSides,
  room?: number,
): [number, number] {
  const reach = (width / zoom / 2) * RAIDER_MARGIN;
  const [lo, hi] = clearBand(x, zoom, width, sides, room);
  return [Math.max(lo, x - reach), Math.min(hi, x + reach)];
}
/** And up and down: `vy` as near as keeps them in the middle share. */
const nearRaider = (
  vy: number,
  y: number,
  halfVis: number,
  margin = RAIDER_MARGIN,
) => clamp(vy, y - halfVis * margin, y + halfVis * margin);

/** A still stage lets the raider go this near the view's top and foot. */
const STAGE_MARGIN = 0.85;
/** And this near the controls (world px): the far side of the stage needs the room. */
const STAGE_PAD = 20;
/** How far out of the stage the view still holds you and all of it together (world px): a gust's whole push. Further off, it follows you. */
const STAGE_REACH = 220;
/** Room over a stage for the name tag of an ally at its top (CSS px): two lines and their health bar, less the ring they stand in. */
export const STAGE_TAG = 64;

/**
 * A part of the court a Keeper's phase plays on, to be seen whole (world
 * px; story/keepers/), with room over it for the name tag of whoever stands
 * at its top (`tag`, game px).
 */
export interface RaidStage {
  left: number;
  top: number;
  right: number;
  bottom: number;
  tag: number;
}

/**
 * A phase's stage whole, in the middle of what the HUD and the touch
 * controls leave clear, at the steady zoom or as far out as it needs: with
 * a raider blown out of it (STAGE_REACH) too. One who walks away from it is
 * still kept in sight, as ever.
 */
export function raidStageView(
  width: number,
  height: number,
  top: number,
  steadyZoom: number,
  stage: RaidStage,
  raider: Point,
  sides: ControlSides = NO_SIDES,
): Point & { zoomX: number } {
  const wide = width - sides.left - sides.right,
    tall = height - top - stage.tag;
  const from = clamp(
      raider.x - STAGE_PAD,
      stage.left - STAGE_REACH,
      stage.left,
    ),
    to = clamp(raider.x + STAGE_PAD, stage.right, stage.right + STAGE_REACH);
  const zoom = Math.max(
    raidCameraView(width, height, top).zoomX,
    Math.min(steadyZoom, wide / (to - from), tall / (stage.bottom - stage.top)),
  );
  // The stage's middle on the clear part's: how far that is off the screen's.
  const asideX = (sides.left - sides.right) / 2 / zoom,
    asideY = (top + stage.tag) / 2 / zoom,
    lift = top / zoom / 2;
  const [lo, hi] = raiderBand(raider.x, zoom, width, sides, STAGE_PAD);
  const x = (stage.left + stage.right) / 2 - asideX,
    y = (stage.top + stage.bottom) / 2 - asideY;
  return {
    ...clampCentre(
      {
        x: lo <= hi ? clamp(x, lo, hi) : raider.x,
        y:
          nearRaider(
            y + lift,
            raider.y,
            (height - top) / zoom / 2,
            STAGE_MARGIN,
          ) - lift,
      },
      zoom,
      width,
      height,
      top,
      apronFor(sides, zoom),
    ),
    zoomX: zoom,
  };
}

/**
 * Where the follow camera aims: the raider (and where they're heading),
 * leaning toward the boss, but never so far that the raider nears the edge.
 * On a phone the raider always stands clear of the joystick and the skill
 * buttons (the court may scroll past the screen's edge for it); then each
 * landing circle near them (`threats`, nearest first: raidThreatsNear) and
 * the boss, each where it fits with what came before.
 */
export function raidFollowCentre(
  width: number,
  height: number,
  top: number,
  zoom: number,
  raider: Point,
  ahead: Point,
  boss?: RaidCameraBoss,
  sides: ControlSides = NO_SIDES,
  threats: readonly Point[] = [],
): Point {
  const lift = top / zoom / 2;
  const halfVis = (height - top) / zoom / 2;
  const fx = raider.x + ahead.x,
    fy = raider.y + ahead.y;
  // The point the visible area (below the HUD) centres on.
  let vx = boss ? fx + (boss.x - fx) * RAID_BOSS_PULL : fx;
  let vy = boss ? fy + (boss.y - fy) * RAID_BOSS_PULL : fy;
  let [lo, hi] = raiderBand(raider.x, zoom, width, sides);
  // A chase of circles lands away from the boss, the side the lean pushes
  // toward the screen's edge: keep where each lands clear of the controls.
  for (const t of threats) {
    const [tlo, thi] = clearBand(t.x, zoom, width, sides, THREAT_PAD);
    if (Math.max(lo, tlo) <= Math.min(hi, thi)) {
      lo = Math.max(lo, tlo);
      hi = Math.min(hi, thi);
    }
  }
  if (boss) {
    // The boss clear of the controls too, where that keeps the raider clear.
    const [blo, bhi] = clearBand(boss.x, zoom, width, sides, boss.room);
    if (Math.max(lo, blo) <= Math.min(hi, bhi)) vx = clamp(vx, blo, bhi);
  }
  vx = lo <= hi ? clamp(vx, lo, hi) : raider.x;
  // What a story's Keeper wears over its head, below the HUD.
  if (boss?.headroom) vy = Math.min(vy, boss.y - boss.headroom + halfVis);
  vy = nearRaider(
    vy,
    raider.y,
    halfVis,
    boss?.headroom ? RAIDER_MARGIN_READING : RAIDER_MARGIN,
  );
  return clampCentre(
    { x: vx, y: vy - lift },
    zoom,
    width,
    height,
    top,
    apronFor(sides, zoom),
  );
}

export interface RaidCameraFocus extends Point {
  vx: number;
  vy: number;
}

/**
 * The raid camera. Desktop, portrait, reduced motion and the whole-court
 * setting: the fixed overview (raidCameraView). Landscape phones: one steady
 * zoom on your raider (raidFollowZoom), leaning toward the boss, that a
 * boss's cast never changes (owner, 16 Dec 2026: "nên giữ một mức zoom vào
 * tướng của mình nhẹ nhàng ... tránh zoom out toàn cảnh khi boss xài chiêu
 * vì có thể gây confusing"). It used to pull out to the whole court for
 * every court-wide warning and mechanic, and back in after; now only a
 * dream does (raidDreaming), and a story Keeper's phase that asks for its
 * stage in view (raidStageView). Between chapters and at the end, with nobody
 * to follow, it holds where it was. Presentation only: combat stays in
 * world coordinates.
 */
export class RaidCamera {
  private x = 800;
  private y = 450;
  private zoom = 0;
  private identity = "";
  /**
   * The fight's steady zoom, worked out once per fight and screen size, from
   * the first measured HUD: the HUD grows a line when a cast's callout shows,
   * and following that nudged the zoom on every cast.
   */
  private steady = { size: "", zoom: 0, measured: false };
  update(
    width: number,
    height: number,
    hudBottom: number,
    follow: boolean,
    focus: RaidCameraFocus | undefined,
    boss: RaidCameraBoss | undefined,
    key: string,
    /** Milliseconds since the last frame. */
    delta: number,
    reduced: boolean,
    /** Phones: where the touch controls sit (ControlSides). */
    sides: ControlSides = NO_SIDES,
    /** A dream is on (raidDreaming): the whole court, eased. */
    dreaming = false,
    /** Landing circles near the raider, nearest first (raidThreatsNear). */
    threats: readonly Point[] = [],
    /** A Keeper's phase holds this in view (raidStageView). */
    stage?: RaidStage,
    /** What the whole-court view holds besides the court. */
    span: CourtSpan = COURT_ONLY,
  ): CameraView {
    width = Math.max(1, width);
    height = Math.max(1, height);
    const top = Math.max(0, Math.min(height - 1, hudBottom));
    const overview = raidCameraView(width, height, top, span);
    const fresh = key !== this.identity || this.zoom <= 0;
    const size = `${width}x${height}`;
    if (
      fresh ||
      this.steady.size !== size ||
      (!this.steady.measured && top > 0)
    )
      this.steady = {
        size,
        zoom: raidFollowZoom(width, height, top),
        measured: top > 0,
      };
    const steadyZoom = this.steady.zoom;
    this.identity = key;
    const hold = !focus && !fresh;
    if (!follow || reduced || (!focus && !hold)) {
      this.x = overview.x;
      this.y = overview.y;
      this.zoom = overview.zoomX;
      return overview;
    }
    const ms = clamp(delta, 0, 100);
    const target = dreaming
      ? overview
      : focus && stage
        ? raidStageView(width, height, top, steadyZoom, stage, focus, sides)
        : focus
          ? {
              ...raidFollowCentre(
                width,
                height,
                top,
                steadyZoom,
                focus,
                {
                  x: clamp(focus.vx * 0.16, -65, 65),
                  y: clamp(focus.vy * 0.16, -65, 65),
                },
                boss,
                sides,
                threats,
              ),
              zoomX: steadyZoom,
            }
          : { x: this.x, y: this.y, zoomX: stage ? this.zoom : steadyZoom };
    if (fresh) {
      this.x = target.x;
      this.y = target.y;
      this.zoom = target.zoomX;
    } else {
      // Eased: a camera locked to the raider jerks with every step of a
      // network snapshot, and a dream's view comes and goes gently.
      // While the zoom changes (into or out of a dream), and to a phase's
      // stage, the view glides, about 2 s to settle, and pans with it;
      // otherwise it follows briskly.
      const gliding = !!stage || Math.abs(target.zoomX - this.zoom) > 1e-3;
      const blend = 1 - Math.exp(-ms / (gliding ? DREAM_GLIDE_MS : 180));
      this.x += (target.x - this.x) * blend;
      this.y += (target.y - this.y) * blend;
      this.zoom += (target.zoomX - this.zoom) * blend;
      // Settle exactly once there (a blend alone only ever gets closer).
      if (Math.abs(target.x - this.x) < 0.05) this.x = target.x;
      if (Math.abs(target.y - this.y) < 0.05) this.y = target.y;
      if (Math.abs(target.zoomX - this.zoom) < 1e-4) this.zoom = target.zoomX;
    }
    // Never further out than the whole court.
    const zoom = Math.max(this.zoom, overview.zoomX);
    const c = clampCentre(
      { x: this.x, y: this.y },
      zoom,
      width,
      height,
      top,
      apronFor(sides, zoom),
    );
    this.x = c.x;
    this.y = c.y;
    return {
      x: this.x,
      y: this.y,
      zoomX: zoom,
      zoomY: zoom,
      fighterX: 1,
      fighterY: 1,
    };
  }
}
