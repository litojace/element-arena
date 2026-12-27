/**
 * The numbers on a filmed raid boss (bare-fight.ts), for a picture as narrow as
 * a phone's: four fighters land eight hits a second on it, and at the game's own
 * place they all lie on its face, one over the other. Here each fighter's come
 * up at a place of its own, one at a time, three at once at most, and none
 * touching another: the newest stands, and what it takes over from fades.
 */
import type { Patches } from "../../app-store/preview/battles";

/** The second of a boss that is two (raid-storm-twins.ts). It stands to the right
 * of the first, so its numbers come up on its other side: `right` turned round. */
const SECOND = "raid-crackle";
/** Whether a hit is on the boss, as the client asks it. */
const ON_BOSS = `(event.target?.startsWith("raid-boss") || event.target === "${SECOND}")`;

/** World units right of the game's own place and down from it, by seat. */
export type Aside = Readonly<
  Record<string, readonly [right: number, down: number]>
>;
/** So many at once can be read. */
export const AT_ONCE = 3;
/** An ultimate's hit, not one of a fighter's plain blows. */
export const BIG = 40;
/** How long one takes to go when another takes over (ms): two frames. */
const GOES = 66;

/** How far one rises till it can't be read (world units; scene-events.ts). */
export const RISES = 36;

/**
 * What the client runs as a number comes up: `event` is its hit, `label` the
 * number, `right` how far aside, `this` the fight's scene. What a fighter itself
 * lost stands, and so does a big hit's: a small one that would touch either is
 * not shown, and any other gives way to the newest.
 */
export const TAKES_OVER = `{
      const onBoss = ${ON_BOSS};
      // Where the film wants it: open-fight.ts keeps other words off the edges.
      if (onBoss) label.x = event.x + right;
      const of = onBoss ? event.source + event.target : event.target ?? event.owner;
      const up = (window.__filmNumbers ?? []).filter((n) => n.label.active);
      const mine = label.getBounds();
      const touches = (n) => {
        const old = n.label.getBounds();
        return mine.x < old.x + old.width && old.x < mine.x + mine.width &&
          mine.y - ${RISES} < old.y + old.height && old.y < mine.y + mine.height;
      };
      const stands = (n) => !n.onBoss || n.value >= ${BIG};
      if (onBoss && up.some((n) => stands(n) && (n.of === of && n.onBoss || touches(n))))
        label.setVisible(false);
      else {
        const others = up.filter((n) => !(n.of === of && n.onBoss === onBoss));
        const small = others.filter((n) => !stands(n));
        const stay = others.filter(
          (n) => stands(n) || (!touches(n) && small.indexOf(n) >= others.length - ${AT_ONCE - 1}),
        );
        for (const { label: old } of up.filter((n) => !stay.includes(n))) {
          this.tweens.killTweensOf(old);
          this.tweens.add({ targets: old, alpha: 0, duration: ${GOES}, onComplete: () => old.destroy() });
        }
        window.__filmNumbers = [...stay, { of, onBoss, value: event.value ?? 0, label }];
      }
    }`;

/** The patches of battle/scene-events.ts, as the client is served. */
export const onTheBoss = (aside: Aside): Patches[string] => [
  [
    "const label = kit.addBattleText(\n      this,\n      event.x,\n      event.y - 45,",
    `const [out, down] = ${ON_BOSS} ? ${JSON.stringify(aside)}[event.source] ?? [0, 0] : [0, 0];
    const right = event.target === "${SECOND}" ? -out : out;
    const label = kit.addBattleText(
      this,
      event.x + right,
      event.y + down - 45,`,
    "where the number of a hit comes up",
  ],
  [
    "y: reducedMotion ? event.y - 45 : event.y - 95,",
    "y: event.y + down - (reducedMotion ? 45 : 95),",
    "where the number of a hit rises to",
  ],
  [
    ".setOrigin(0.5).setDepth(45);\n    if (strikes(event)) rideSlide(this, event, label);\n    this.tweens.add({\n      targets: label,\n      y:",
    `.setOrigin(0.5).setDepth(45);
    ${TAKES_OVER}
    if (strikes(event)) rideSlide(this, event, label);
    this.tweens.add({
      targets: label,
      y:`,
    "the numbers it takes over from",
  ],
];
