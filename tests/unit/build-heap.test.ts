import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

// Render gives Node a heap of about 2 GB, and the client's build needs more:
// tsc peaks at 2.4 GB and Vite at 2.2 GB (30 Dec 2026), so both died there
// with "JavaScript heap out of memory". The script asks for the room itself,
// last, so that no smaller NODE_OPTIONS set outside wins.
const { scripts } = JSON.parse(
  readFileSync(
    path.resolve(__dirname, "../../apps/client/package.json"),
    "utf8",
  ),
) as { scripts: Record<string, string> };

it("every client build gives Node 4 GB", () => {
  expect(scripts.bundle).toMatch(
    /^export NODE_OPTIONS="\$NODE_OPTIONS --max-old-space-size=4096" && /,
  );
  for (const build of ["build", "build:ios", "build:android"])
    expect(scripts[build], build).toMatch(
      /^npm run bundle( -- --mode (ios|android))?$/,
    );
});
