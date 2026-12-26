// Whose costumes the pictures show: the trial's three, or CHAMPIONS=<id,…>.
import type { CharacterId } from "@arena/shared";

export const COSTUMED = (
  process.env.CHAMPIONS ?? "voltkit,tidefin,glacelle"
).split(",") as CharacterId[];
export const COSTUMES = COSTUMED.map((id) => `${id}-hon-viet`);
