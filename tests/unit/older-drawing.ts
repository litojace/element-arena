import { afterEach, beforeEach } from "vitest";
import "../../apps/client/src/skins/tailored";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";

/**
 * For the tests around it, draws these skins as they were before their
 * tailored costumes. The game still draws them so on a champion brought back
 * as it was in version 1, and in a review.
 */
export function drawOlder(...skins: string[]) {
  beforeEach(() => skins.forEach((skin) => previewUntailored(skin, true)));
  afterEach(() => skins.forEach((skin) => previewUntailored(skin, false)));
}
