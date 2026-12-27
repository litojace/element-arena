/** The game's own premiere with its sounds written down: the page side. */
import { openPremiere } from "../../apps/client/src/story/premiere/premiere";
import { recorder } from "../comic-clip/page-side";

export { soundtrack, stepAnimations } from "../comic-clip/page-side";
export function premiere() {
  openPremiere(recorder, () => true).catch((e: unknown) => console.error(e));
}
