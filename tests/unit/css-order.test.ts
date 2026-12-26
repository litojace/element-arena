import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import ts from "typescript";

// The order the game's stylesheets load in is part of how it looks: a rule
// in a later sheet beats an equal rule in an earlier one. Vite injects each
// module's CSS when the module's import is reached (in development) and
// bundles it in that same order (in the build), so moving code between
// files can reorder the cascade without touching any CSS: C5b and C5c
// (#1226, #1227) moved three sheets that way, and C8a moved three more
// until it was caught (a title cut on a 568 px phone). This keeps the order
// the page loads its sheets in fixed (css-order.txt), so it only changes on
// purpose: a PR that adds, removes or reorders a stylesheet updates the
// list (CSS_ORDER_UPDATE=1 npx vitest run tests/unit/css-order.test.ts) and
// the change shows in its diff.
//
// The order is read from the static import graph: boot.ts's imports, then
// main.ts's (boot.ts imports main.ts after the language is ready). A
// module's imports evaluate in source order, each one fully before the
// next, and a stylesheet loads at its first import: a depth-first walk that
// records each .css the first time it is reached. Screens loaded on demand
// (import()) bring their sheets later, after these. Checked against the
// order a browser loads them in (the dev server's <style> tags): the same
// 50 sheets in the same order (13 Dec 2026).
const SRC = resolve("apps/client/src");
const LIST = join(dirname(new URL(import.meta.url).pathname), "css-order.txt");

const resolveImport = (from: string, spec: string): string | null => {
  // Packages: none of ours brings a stylesheet.
  if (!spec.startsWith(".")) return null;
  const base = resolve(dirname(from), spec);
  if (spec.endsWith(".css")) return base;
  for (const ending of ["", ".ts", ".tsx", "/index.ts"]) {
    const path = base + ending;
    if (existsSync(path) && statSync(path).isFile()) return path;
  }
  return null;
};

/** A module's imports that run, in source order (type-only ones are erased). */
const importsOf = (file: string): string[] => {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const specs: string[] = [];
  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement)) {
      const clause = statement.importClause;
      if (clause?.isTypeOnly) continue;
      const named = clause?.namedBindings;
      const onlyTypes =
        clause &&
        !clause.name &&
        named &&
        ts.isNamedImports(named) &&
        named.elements.length > 0 &&
        named.elements.every((e) => e.isTypeOnly);
      if (onlyTypes) continue;
      specs.push((statement.moduleSpecifier as ts.StringLiteral).text);
    } else if (
      ts.isExportDeclaration(statement) &&
      statement.moduleSpecifier &&
      !statement.isTypeOnly
    )
      specs.push((statement.moduleSpecifier as ts.StringLiteral).text);
  }
  return specs;
};

/** The stylesheets in the order the game loads them, relative to src/. */
export function stylesheetOrder(): string[] {
  const visited = new Set<string>();
  const sheets: string[] = [];
  const visit = (file: string) => {
    visited.add(file);
    for (const spec of importsOf(file)) {
      const dep = resolveImport(file, spec);
      if (!dep) continue;
      if (dep.endsWith(".css")) {
        if (!sheets.includes(dep)) sheets.push(dep);
      } else if (!visited.has(dep)) visit(dep);
    }
  };
  visit(join(SRC, "boot.ts"));
  visit(join(SRC, "main.ts"));
  return sheets.map((sheet) => relative(SRC, sheet));
}

describe("stylesheet order", () => {
  it("loads the game's stylesheets in the order css-order.txt lists", () => {
    const order = stylesheetOrder();
    if (process.env.CSS_ORDER_UPDATE) {
      writeFileSync(LIST, order.join("\n") + "\n");
      return;
    }
    const expected = readFileSync(LIST, "utf8").trim().split("\n");
    expect(order).toEqual(expected);
  });
});
