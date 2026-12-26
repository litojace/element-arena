import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    // The sweeps over every costume take 4 to 8 s alone, and twice that on a
    // busy machine.
    testTimeout: 30_000,
    hookTimeout: 10000,
  },
});
