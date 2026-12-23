/**
 * The TikTok covers on the 2.0 cast (docs/instagram.md, "Champions 2.0"):
 * scripts/tiktok/make-covers.ts with the 2.0 designs switched on first, so
 * figures.ts draws them. Output: docs/tiktok/ as usual (local only).
 */
import { showCast } from "../../tests/visual/harness/casts";

showCast("polished");
await import("../tiktok/make-covers");
