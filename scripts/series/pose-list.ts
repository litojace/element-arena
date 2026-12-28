/** The poses pose-sheet.mts shows, each with its Vietnamese label: what an arm
 *  of the cast may do in this film (engine/arm-poses.ts). */
import { OFFERED_NUT, posesOf } from "./engine/arm-poses";
import type { ArmPart, ArmPose } from "./engine/arms";
import type { Armed } from "./engine/resting";
import type { Bones } from "./engine/skeleton";
import type { Shown } from "./pose-page";
import type { PoseScene } from "./pose-scenes";

export const CAST = ["voltkit", "pyranda", "mossloth"] as const;
export interface Entry {
  /** Its file's name. */
  name: string;
  label: string;
  shown: Shown;
}
const arm = (part: ArmPart, bones: Bones): ArmPose => ({ arm: part, bones });
const both = (left: Bones, right = left) => [
  arm("armL", left),
  arm("armR", right),
];

/** Those of one champion: the game's own body first in each view. */
export function entriesOf(id: Armed): Entry[] {
  const { front: ahead, side: aside } = posesOf(id),
    { belly } = ahead;
  const front = (
    name: string,
    label: string,
    arms: ArmPose[],
    more: Partial<Shown> = {},
  ): Entry => ({
    ...{ name: `front-${name}`, label },
    shown: { id, facing: "down", arms, empty: true, ...more },
  });
  const side = (
    name: string,
    label: string,
    arms: ArmPose[],
    more: Partial<Shown> = {},
  ): Entry => ({
    ...{ name: `side-${name}`, label },
    shown: { id, facing: "left", arms, ...more },
  });
  const scene = (
    of: PoseScene,
    label: string,
    facing: Shown["facing"],
    arms: ArmPose[] = [],
  ): Entry => ({
    ...{ name: `scene-${of}`, label },
    shown: { id, facing, arms, empty: true, scene: of },
  });
  const inScenes: Record<Armed, Entry[]> = {
    voltkit: [
      scene("earOnLid", "Áp tai lên nắp thùng", "down"),
      scene("hush", "Ra dấu suỵt", "down"),
      scene("clings", "Ôm sào", "down"),
      scene("boxOnHead", "Đội thùng", "down", both(ahead.balances)),
    ],
    pyranda: [
      scene("offers", "Chìa hạt dẻ dưới mũi Voltkit", "down", [
        { ...arm("armL", ahead.offers), nut: OFFERED_NUT },
        arm("armR", ahead.hangs),
      ]),
    ],
    mossloth: [
      scene("raps", "Gõ vào thùng", "right", both(aside.farHangs, aside.raps)),
    ],
  };
  const own = { own: true, empty: false };
  return [
    front("game", "MẪU: thân của game, nhìn trước", [], own),
    front("hangs", "Buông xuôi", both(ahead.hangs)),
    front(
      "belly",
      id === "pyranda" ? "Hai tay ôm hạt dẻ trước bụng" : "Hai tay trước bụng",
      both(id === "pyranda" ? ahead.nut : belly),
      { empty: false },
    ),
    front("hip", "Chống hông", both(ahead.hip)),
    front("lid", "Đặt hai tay lên nắp thùng", both(ahead.lid)),
    front("out", "Đưa một tay ra", both(ahead.out, belly)),
    front("up", "Giơ hai tay cạnh đầu", both(ahead.up)),
    front("startled", "Giật mình", both(ahead.startled)),
    front("sits", "Ngồi, tay trên đùi", both(ahead.lap), { sits: true }),
    front("bag", "Ôm túi hạt dẻ", both(belly), { bag: true }),
    side("game", "MẪU: thân của game, nhìn ngang", [], own),
    side("hangs", "Đứng yên", both(aside.farHangs, aside.hangs)),
    side("steps", "Đi: tay gần đưa trước", both(aside.farBehind, aside.ahead)),
    side("swings", "Đi: tay xa đưa trước", both(aside.farAhead, aside.behind)),
    side("runs", "Chạy", both(aside.farAhead, aside.runs)),
    side("points", "Chỉ tay", both(aside.points, aside.hangs)),
    side("holds", "Ôm túi hạt dẻ", both(aside.farHolds, aside.holds), {
      bag: true,
    }),
    side("sits", "Ngồi", both(aside.farLap, aside.lap), { sits: true }),
    ...inScenes[id],
  ];
}
