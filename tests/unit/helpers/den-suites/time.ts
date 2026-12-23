// Time for the tests that live minutes in every den.
import { vi } from "vitest";

/** Up to 11 s here with every worker busy, and CI takes twice as long. */
const LIMIT_MS = 60_000;

/** Call it once at the top of a file that replays lives. */
export const givesLivesTime = () => vi.setConfig({ testTimeout: LIMIT_MS });
