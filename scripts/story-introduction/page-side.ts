/**
 * What the demo's pages run (the specs import it there through the
 * harness's Vite server). Nothing here ships: the client never imports it.
 */
import "./lobby-designs.css";
import "./picker.css";
import "./premiere.css";
import "./small-card.css";
import { recorder } from "../comic-clip/page-side";
import { openPremiere } from "./premiere";
export { showDesign } from "./lobby-designs";
export { storyFirst } from "./picker";
export { hearsTheNote, resultsLine } from "./signs";
export { showSmallCard } from "./small-card";
export { speakDemo } from "./words";
export { soundtrack, stepAnimations } from "../comic-clip/page-side";
/** The premiere, its sounds written down for the film. */
export const premiere = () => openPremiere(recorder);
