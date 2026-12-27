/**
 * Voltkit, who is not peeking: three ways to be far too near a box. Each is
 * a body drawn for that one action, in the champions' own pen, under the
 * rig's live head; tail and scarf are the rig's too.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import { CELL, CELL_SCALE } from "../engine/figures";
import { put, rasterize, type Picture } from "../engine/paint";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";

export type AtTheBox = "ear-to-the-wall" | "over-the-lid" | "on-tiptoe";

const INK = `stroke="#64431b" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"`;
const DEFS = `<defs><linearGradient id="fur" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".45" stop-color="#ffcb47"/><stop offset="1" stop-color="#d9a83a"/></linearGradient><linearGradient id="paw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd566"/><stop offset="1" stop-color="#ffefc0"/></linearGradient><linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2ae3c"/><stop offset="1" stop-color="#c8963a"/></linearGradient><linearGradient id="cape" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf2"/><stop offset="1" stop-color="#ffe3a0"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#7ff3ff"/><stop offset="1" stop-color="#7ff3ff" stop-opacity=".1"/></radialGradient></defs>`;
const shape = (d: string, fill: string) =>
  `<path d="${d}" fill="${fill}" ${INK}/>`;
/** A limb: one soft tube along a line, inked round. */
const limb = (d: string, wide: number, fill = "#ffd158") =>
  `<path d="${d}" fill="none" stroke="#64431b" stroke-width="${wide + 2.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`;
const creases = (d: string) =>
  `<path d="${d}" fill="none" ${INK} stroke-opacity=".55"/>`;

/** One pose, in the room's own units, with the box where the scene has it. */
interface Pose {
  /** The rig's head: where its neck is, and how far it leans. */
  neck: { x: number; y: number; turn: number };
  tail?: { x: number; y: number; turn: number };
  scarf?: { x: number; y: number; turn: number };
  /** Its left ear only: the other is in the drawing. */
  oneEar?: "left" | "right";
  /** Behind the box; before it, under the head; and over the head. */
  behind?: string;
  under?: string;
  over?: string;
}
const POSES: Record<AtTheBox, Pose> = {
  "ear-to-the-wall": {
    neck: { x: 554, y: 531, turn: 0.2 },
    tail: { x: 486, y: 504, turn: -0.75 },
    oneEar: "left",
    under: `${limb("M508 534C516 546 522 556 518 563L506 564", 8, "#d9a63c")}
${shape("M554 546C542 526 526 506 508 496C494 488 478 492 473 505C469 518 476 532 489 540C508 551 530 558 546 558C558 558 560 554 554 546Z", "url(#fur)")}
${limb("M486 524C500 530 512 546 507 560L492 563.5", 12.5)}
${limb("M532 549C529 558 530 566 534 573", 7.5)}
${limb("M548 552C560 560 570 562 581 559", 8, "#ffdc7c")}${shape("M578 550C583 547 588 550 588 556C588 563 586 569 580 568C574 567 572 554 578 550Z", "url(#paw)")}${creases("M582 554.5L586 554M582.5 559.5L587 559.5")}
<g transform="translate(586.5 493) rotate(-90) scale(1.2)"><path d="M-15 -4.5C-15 -10 -7 -13 2 -13C11 -13 16.5 -8.5 16.5 -4.2C16.5 -1 13 -.3 8 -.3L-11 -.4C-14 -.8 -15 -2 -15 -4.5Z" fill="url(#fur)" ${INK}/><path d="M-9 -4C-8 -8 -3 -9.5 2 -9.5C8 -9.5 12.5 -7 12.5 -4C12.5 -2.5 -9 -2 -9 -4Z" fill="#fff9e4"/></g>`,
  },
  "over-the-lid": {
    neck: { x: 607, y: 474.5, turn: -0.17 },
    oneEar: "right",
    behind: shape(
      "M576 470C562 476 556 492 556 520L650 520C650 492 644 476 632 470Z",
      "url(#fur)",
    ),
    over: `<g transform="translate(-4 0)">${shape("M580 434C569 427 556 435 551 448C546 463 545 484 551 491C556 497 564 494 568 484C573 472 589 441 580 434Z", "url(#fur)")}<path d="M574 440C567 437 559 445 556 455C553 465 551.5 479 555 485C559 489 562 483 564.5 475C568 465 580 444 574 440Z" fill="#fff9e4"/><ellipse cx="563" cy="462" rx="5" ry="14" transform="rotate(14 563 462)" fill="url(#glow)"/></g>
${shape("M568 491C568 485.5 586 485.5 586 491L585.5 502C585 507.5 569 507.5 568.5 502Z", "url(#paw)")}${creases("M574.4 502.5V505.6M579.8 502.5V505.6")}
${shape("M626 491C626 485.5 644 485.5 644 491L643.5 502C643 507.5 627 507.5 626.5 502Z", "url(#paw)")}${creases("M632.4 502.5V505.6M637.8 502.5V505.6")}`,
  },
  "on-tiptoe": {
    neck: { x: 511, y: 510, turn: 0.12 },
    tail: { x: 475, y: 531, turn: 0.12 },
    scarf: { x: 507, y: 515, turn: 0.45 },
    under: `${limb("M494 540C499 548 500 553 501 559", 8, "#d9a63c")}${shape("M497 557C503 555 511 558 512 562C512 565.5 503 566 498 564.5Z", "#d9a63c")}
${shape("M514 508C500 501 480 510 470 524C463 537 471 548 485 546C502 543 518 535 523 521C525 513 521 510 514 508Z", "url(#fur)")}<path d="M521 515C521 528 508 539 492 544.5C501 536 507 526 514 517Z" fill="#fff5d6"/>
${limb("M481 536C485 546 487 551 488 558", 10)}${shape("M483 556C490 553 499 557 500 562C500 566 490 566.5 484 565Z", "url(#paw)")}
${limb("M502 515C489 512 477 514 468 519", 8)}${shape("M460 519C458 513 465 509 470 513C475 516 474 524 468 525C464 526 461 523 460 519Z", "url(#paw)")}`,
  },
};
const PAPER = { x: 440, y: 420, w: 240, h: 170 } as const;
/** What a head carries. */
const HEAD: readonly Part[] = ["head", "eyes", "flame"];
const EARS: readonly Part[] = ["earFar", "ears"];

export async function paintAtTheBox() {
  const pictures = new Map<string, Picture>();
  for (const [name, pose] of Object.entries(POSES))
    for (const layer of ["behind", "under", "over"] as const)
      if (pose[layer])
        pictures.set(
          `${name} ${layer}`,
          await rasterize(name, DEFS + pose[layer], PAPER, 7),
        );

  /** These parts of the rig, with the joint of one of them put at a place. */
  function lay(
    studio: Studio,
    p: Placed,
    parts: readonly Part[],
    joint: Part,
    at: { x: number; y: number; turn: number },
    half?: "left" | "right",
  ) {
    const { c, figures } = studio,
      cell = figures.cellOf(p.id),
      from = figures.joint(p.id, joint),
      s = studio.sizeOf(p) / CELL_SCALE,
      wide = half ? cell.width / 2 : cell.width,
      skip = half === "right" ? wide : 0;
    figures.drawOnly(parts);
    c.save();
    c.translate(at.x, at.y);
    c.rotate(at.turn - (joint === "head" ? from.turn : 0));
    c.scale(s, s);
    c.translate(-from.x * CELL_SCALE, -from.y * CELL_SCALE);
    c.drawImage(
      figures.canvas,
      ...[cell.x + skip, cell.y, wide, cell.height],
      ...([skip - CELL.width / 2, -CELL.ground, wide, cell.height] as const),
    );
    c.restore();
  }
  const drawn = (studio: Studio, name: string) => {
    const picture = pictures.get(name);
    if (picture) put(studio.c, picture);
  };
  return {
    behind: (studio: Studio, pose: AtTheBox) => drawn(studio, `${pose} behind`),
    before(studio: Studio, p: Placed, name: AtTheBox) {
      const pose = POSES[name];
      if (pose.tail) lay(studio, p, ["tail"], "tail", pose.tail);
      drawn(studio, `${name} under`);
      if (pose.scarf) lay(studio, p, ["scarf"], "scarf", pose.scarf);
      lay(studio, p, EARS, "head", pose.neck, pose.oneEar);
      lay(studio, p, HEAD, "head", pose.neck);
      drawn(studio, `${name} over`);
      studio.figures.drawAgain();
    },
  };
}
