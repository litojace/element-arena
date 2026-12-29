// The moon in a story comic: what the comic has the baku do (a face, a yawn, a
// nod over what it is given, a lift of its nightcap) as the moon does it. It
// never leaves its cloud, so what the baku does with its trunk and paws the
// moon does with its whole crescent. Looks only.
import type {
  SnoozakuCue,
  SnoozakuExpr,
  SnoozakuMouth,
  SnoozakuPose,
} from "../../boss-snoozaku";
import type { MoonEyes, MoonMouth } from "./moods";
import { ASLEEP, moonStance, type MoonStance } from "./stance";

const EYES: Record<SnoozakuExpr, MoonEyes> = {
  idle: "awake",
  glare: "peek",
  wide: "wide",
  hurt: "hurt",
  dizzy: "dizzy",
  closed: "asleep",
  annoyed: "peek",
  furious: "furious",
};
const MOUTHS: Record<SnoozakuMouth, MoonMouth> = {
  smile: "smile",
  o: "o",
  // A yawn, as round as its snore.
  open: "snore",
  grit: "grump",
  flat: "pout",
  sleep: "smile",
  pout: "pout",
  snarl: "grump",
  roar: "roar",
};
/** Its crescent tips less than a head nods. */
const TIPS = 0.6;

/** How it lies when a comic says so: awake through and through, or asleep on
 *  its best dreams, never a bad one it wasn't told to have. */
export function storyStance(
  cue: SnoozakuCue & { gilded?: boolean },
  told: Partial<SnoozakuPose>,
): MoonStance {
  const S = moonStance(cue),
    nap = cue.nap ?? 0,
    asleep = nap >= ASLEEP,
    cap = told.cap ?? 0;
  return {
    ...S,
    eyes: asleep ? "asleep" : EYES[told.expr ?? "idle"],
    mouth: asleep ? "smile" : MOUTHS[told.mouth ?? "smile"],
    snores: nap,
    stir: 1,
    rock:
      S.rock + (told.roll ?? 0) + (told.nod ?? 0) * TIPS + (told.pitch ?? 0),
    hop: S.hop + Math.max(0, told.headUp ?? 0),
    wide: S.wide + (told.sx ?? 1) - 1,
    tall: S.tall + (told.sy ?? 1) - 1,
    cap: { ...S.cap, turn: S.cap.turn + cap, slip: 0 },
    lit: Math.max(S.lit, told.capGlow ?? 0),
    stars: told.stars ?? 0,
  };
}
