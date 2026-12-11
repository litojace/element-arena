// A few typed rules that catch real bugs (docs/code-health-plan.md, step G3
// and section 6, "ESLint: a few rules, measured"). Not a style guide:
// Prettier formats, and the noisy rules stay off on purpose.
import tseslint from "typescript-eslint";

export default tseslint.config(
  // Built output (git-ignored, but ESLint doesn't read .gitignore): its
  // copied disable comments name rules only the sources load.
  { ignores: ["**/dist/**"] },
  {
    files: [
      "apps/client/src/**/*.ts",
      "apps/server/src/**/*.ts",
      "packages/shared/src/**/*.ts",
    ],
    ignores: ["**/*.d.ts"],
    extends: [tseslint.configs.base],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      // A promise nobody awaits fails silently: write `void` when that is meant.
      "@typescript-eslint/no-floating-promises": "error",
      // An async function where a plain callback is expected. Arguments are
      // left out for now: the server's Express routes are async and wrapped
      // in route(), which catches.
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { arguments: false } },
      ],
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  {
    // The server's phases and room states: every case handled, or a default.
    files: ["apps/server/src/**/*.ts"],
    rules: {
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: true },
      ],
    },
  },
);
