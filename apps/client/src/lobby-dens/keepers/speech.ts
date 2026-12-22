/**
 * What a Keeper says when tapped (docs/den-keepers.md): one bubble beside
 * its head, on the side with more room, inside the row's own band. The top
 * bar is right above their heads and the fighters right below their feet,
 * so a bubble over or under them would hide one of those.
 */
import { DEN_SPOTS, HIT, ROW_ENDS } from "./spots";
import type { DenId } from "../../../../../packages/shared/src/lobby-dens";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";

/** Between the bubble and the Keeper, and the bubble's widest. */
const GAP = 4,
  WIDEST = 230;

export function speechBubble(box: HTMLElement, line: HTMLElement) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hush = () => {
    clearTimeout(timer);
    line.hidden = true;
  };
  const say = (keeper: HTMLElement, den: DenId, text: string, ms: number) => {
    const at = DEN_SPOTS[den].at[keeper.dataset.keeper as RaidBossId],
      own = keeper.getBoundingClientRect(),
      all = box.getBoundingClientRect(),
      unit = own.width / HIT.w;
    const before = (at.x - HIT.w / 2 - ROW_ENDS.left) * unit - GAP,
      after = (ROW_ENDS.right - at.x - HIT.w / 2) * unit - GAP,
      right = after >= before;
    line.textContent = text;
    line.classList.remove("is-popping");
    line.classList.toggle("is-right", right);
    line.style.maxWidth = `${Math.floor(Math.min(WIDEST, right ? after : before))}px`;
    line.hidden = false;
    const w = line.offsetWidth;
    const centre = right
      ? own.right - all.left + GAP + w / 2
      : own.left - all.left - GAP - w / 2;
    line.style.left = `${Math.round(centre)}px`;
    line.style.top = `${Math.round(own.top - all.top + (own.height - line.offsetHeight) / 2)}px`;
    line.classList.add("is-popping");
    clearTimeout(timer);
    timer = setTimeout(hush, ms);
  };
  return { say, hush };
}
