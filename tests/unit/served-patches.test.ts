import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { transformWithEsbuild } from "vite";
import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";

/*
 * Visual specs that rewrite a client file as the dev server serves it
 * (`page.route(/\/apps\/client\/src\/main\.ts…/, …)` and a `.replace` at a
 * text marker) stop working, silently or hours later in a CI shard, when a
 * move takes the marked code or the names they inject out of that file
 * (#1302: `predict` left main.ts in step D6 of docs/code-health-plan.md,
 * section 10). This finds every such patch and checks, against the file as
 * served (types stripped by esbuild, as Vite does):
 *
 * - each marker is in the file exactly once (a replace patches the first);
 * - each name the injected code uses is declared or imported in the file.
 *
 * A marker or injection the parse can't resolve to a fixed string (a regex,
 * a replacer function) is left out: see `unresolved` below.
 */

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const VISUAL = join(ROOT, "tests/visual");

/** Names the injected code may use without the file declaring them. */
const GLOBALS = new Set([
  "window",
  "location",
  "navigator",
  "HTMLElement",
  "HTMLCanvasElement",
  "globalThis",
  "document",
  "performance",
  "console",
  "Date",
  "Math",
  "JSON",
  "Object",
  "Array",
  "Promise",
  "Number",
  "String",
  "Event",
  "Set",
  "Map",
  "setTimeout",
  "requestAnimationFrame",
  "undefined",
]);

type Patch = {
  spec: string;
  line: number;
  /** The client file, from apps/client/src. */
  file: string;
  markers: string[];
  /** Markers written as a regular expression. */
  patterns: RegExp[];
  injected: string[];
};

/** The client file a route's pattern names, or undefined. */
function routedFile(pattern: string): string | undefined {
  const m = pattern.match(/apps\\\/client\\\/src\\\/(.+?\\\.ts)/);
  return m?.[1].replace(/\\\//g, "/").replace(/\\\./g, ".");
}

/** A string an expression always has, if the parse can tell. */
function stringOf(
  node: ts.Expression,
  consts: Map<string, ts.Expression>,
  depth = 0,
): string | undefined {
  if (depth > 5) return undefined;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    return node.text;
  if (ts.isTemplateExpression(node)) {
    // A substitution the parse can't read (a word the spec fills in at run
    // time) stands as a comment: fine in injected code, never a marker.
    let out = node.head.text;
    for (const span of node.templateSpans) {
      const v = stringOf(span.expression, consts, depth + 1);
      if (v === undefined) dynamic = true;
      out += (v ?? "/*?*/") + span.literal.text;
    }
    return out;
  }
  if (ts.isParenthesizedExpression(node))
    return stringOf(node.expression, consts, depth + 1);
  if (ts.isIdentifier(node)) {
    const init = consts.get(node.text);
    return init ? stringOf(init, consts, depth + 1) : undefined;
  }
  if (
    ts.isBinaryExpression(node) &&
    node.operatorToken.kind === ts.SyntaxKind.PlusToken
  ) {
    const a = stringOf(node.left, consts, depth + 1),
      b = stringOf(node.right, consts, depth + 1);
    return a !== undefined && b !== undefined ? a + b : undefined;
  }
  return undefined;
}

/** A regular expression an expression always is, if the parse can tell. */
function regexOf(
  node: ts.Expression,
  consts: Map<string, ts.Expression>,
): RegExp | undefined {
  if (ts.isIdentifier(node) && consts.get(node.text))
    return regexOf(consts.get(node.text)!, consts);
  if (!ts.isRegularExpressionLiteral(node)) return undefined;
  const m = node.text.match(/^\/(.*)\/([a-z]*)$/s)!;
  return new RegExp(m[1], m[2]);
}
/** Set by stringOf when a template had a part it couldn't read. */
let dynamic = false;
/** Patches whose marker or code the parse can't read: "spec:line". */
const unresolved: string[] = [];

/** Every client-file patch in one spec or helper file. */
function patchesIn(spec: string): Patch[] {
  const text = readFileSync(join(VISUAL, spec), "utf8");
  const sf = ts.createSourceFile(spec, text, ts.ScriptTarget.Latest, true);
  // Every `const name = <expr>` in the file, for markers kept in a name.
  const consts = new Map<string, ts.Expression>();
  const collect = (n: ts.Node) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer)
      consts.set(n.name.text, n.initializer);
    ts.forEachChild(n, collect);
  };
  collect(sf);
  const patches: Patch[] = [];
  const visit = (n: ts.Node) => {
    if (
      ts.isCallExpression(n) &&
      ts.isPropertyAccessExpression(n.expression) &&
      n.expression.name.text === "route" &&
      n.arguments.length >= 2
    ) {
      let pattern = n.arguments[0];
      if (ts.isIdentifier(pattern) && consts.get(pattern.text))
        pattern = consts.get(pattern.text)!;
      const file = ts.isRegularExpressionLiteral(pattern)
        ? routedFile(pattern.text)
        : undefined;
      if (file) {
        const patch: Patch = {
          spec,
          line: sf.getLineAndCharacterOfPosition(n.getStart()).line + 1,
          file,
          markers: [],
          patterns: [],
          injected: [],
        };
        const inHandler = (h: ts.Node) => {
          if (
            ts.isCallExpression(h) &&
            ts.isPropertyAccessExpression(h.expression)
          ) {
            const name = h.expression.name.text;
            const [first, second] = h.arguments;
            const where = `${spec}:${sf.getLineAndCharacterOfPosition(h.getStart()).line + 1}`;
            const pattern = first && regexOf(first, consts);
            if (name === "replace" && pattern && second) {
              patch.patterns.push(pattern);
              const injected = stringOf(second, consts);
              // A replacer function's code can't be read here.
              if (injected !== undefined) patch.injected.push(injected);
            } else if (name === "replace" && first && second) {
              dynamic = false;
              const marker = stringOf(first, consts);
              const markerKnown = marker !== undefined && !dynamic;
              const injected = stringOf(second, consts);
              if (!markerKnown || injected === undefined)
                unresolved.push(where);
              // Only a fixed marker says where the code lands.
              if (markerKnown) {
                patch.markers.push(marker);
                if (injected !== undefined) patch.injected.push(injected);
              }
            } else if ((name === "toMatch" || name === "test") && pattern) {
              patch.patterns.push(pattern);
            } else if ((name === "includes" || name === "toContain") && first) {
              dynamic = false;
              const marker = stringOf(first, consts);
              if (marker !== undefined && !dynamic) patch.markers.push(marker);
            }
          }
          // `body: text + "…"`: code added at the end of the file.
          if (
            ts.isPropertyAssignment(h) &&
            ts.isIdentifier(h.name) &&
            h.name.text === "body" &&
            ts.isBinaryExpression(h.initializer) &&
            h.initializer.operatorToken.kind === ts.SyntaxKind.PlusToken &&
            ts.isIdentifier(h.initializer.left)
          ) {
            const added = stringOf(h.initializer.right, consts);
            if (added !== undefined) patch.injected.push(added);
          }
          ts.forEachChild(h, inHandler);
        };
        inHandler(n.arguments[1]);
        if (
          patch.markers.length ||
          patch.patterns.length ||
          patch.injected.length
        )
          patches.push(patch);
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return patches;
}

/** Each patched client file as the dev server serves it: types stripped by
 * Vite's own esbuild step. Filled before the tests run. */
const served = new Map<string, string>();
const servedText = (file: string) => served.get(file)!;

/** Every name a file declares or imports, anywhere in it. */
const declared = new Map<string, Set<string>>();
function namesIn(file: string) {
  if (!declared.has(file)) {
    const sf = ts.createSourceFile(
      file,
      readFileSync(join(ROOT, "apps/client/src", file), "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    const names = new Set<string>();
    const visit = (n: ts.Node) => {
      const named = n as ts.Node & { name?: ts.Node };
      if (
        (ts.isVariableDeclaration(n) ||
          ts.isFunctionDeclaration(n) ||
          ts.isClassDeclaration(n) ||
          ts.isParameter(n) ||
          ts.isImportSpecifier(n) ||
          ts.isImportClause(n) ||
          ts.isNamespaceImport(n) ||
          ts.isBindingElement(n)) &&
        named.name &&
        ts.isIdentifier(named.name)
      )
        names.add(named.name.text);
      ts.forEachChild(n, visit);
    };
    visit(sf);
    declared.set(file, names);
  }
  return declared.get(file)!;
}

/** The free names injected code uses (not its own parameters or globals). */
function freeNames(code: string): string[] {
  // `$&` and `$1` in a replacement string are the matched text, not code.
  const sf = ts.createSourceFile(
    "x.js",
    code.replace(/\$[&`'0-9]/g, ""),
    ts.ScriptTarget.Latest,
    true,
  );
  const own = new Set<string>(),
    used = new Set<string>();
  const visit = (n: ts.Node) => {
    if (
      (ts.isParameter(n) || ts.isVariableDeclaration(n)) &&
      ts.isIdentifier(n.name)
    )
      own.add(n.name.text);
    if ((ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n)) && n.name)
      own.add(n.name.text);
    if (ts.isIdentifier(n)) {
      const p = n.parent;
      // A member's name, an object key or a label (`reload: () => …`
      // parsed alone) is not a name the code reads.
      const notRead =
        (ts.isPropertyAccessExpression(p) && p.name === n) ||
        (ts.isPropertyAssignment(p) && p.name === n) ||
        (ts.isLabeledStatement(p) && p.label === n);
      // A fragment (`…;if (touch.available)`) parses with empty names.
      if (!notRead && n.text) used.add(n.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return [...used].filter((n) => !own.has(n) && !GLOBALS.has(n));
}

const specFiles = readdirSync(VISUAL).filter((f) => f.endsWith(".ts"));
const patches = specFiles.flatMap(patchesIn);

describe("visual specs that patch a served client file", () => {
  beforeAll(async () => {
    for (const file of new Set(patches.map((p) => p.file))) {
      const path = join(ROOT, "apps/client/src", file);
      served.set(
        file,
        (await transformWithEsbuild(readFileSync(path, "utf8"), path)).code,
      );
    }
  });

  it("are found (the parse still sees them)", () => {
    expect(patches.length).toBeGreaterThan(20);
    expect(patches.some((p) => p.file === "main.ts")).toBe(true);
    expect(patches.some((p) => p.patterns.length)).toBe(true);
  });

  it("find each marker exactly once in the file as served", () => {
    const wrong: string[] = [];
    for (const p of patches)
      for (const marker of new Set(p.markers)) {
        const count = servedText(p.file).split(marker).length - 1;
        if (count !== 1)
          wrong.push(
            `${p.spec}:${p.line} → ${p.file}: ${JSON.stringify(marker)} found ${count}×`,
          );
      }
    expect(wrong).toEqual([]);
  });

  it("match each regular-expression marker exactly once in the file as served", () => {
    const wrong: string[] = [];
    for (const p of patches)
      for (const pattern of p.patterns) {
        const all = new RegExp(
          pattern.source,
          pattern.flags.replace("g", "") + "g",
        );
        const count = [...servedText(p.file).matchAll(all)].length;
        if (count !== 1)
          wrong.push(
            `${p.spec}:${p.line} → ${p.file}: ${pattern} matched ${count}×`,
          );
      }
    expect(wrong).toEqual([]);
  });

  it("inject only names the file declares or imports", () => {
    const wrong: string[] = [];
    for (const p of patches)
      for (const code of p.injected)
        for (const name of freeNames(code))
          if (!namesIn(p.file).has(name))
            wrong.push(`${p.spec}:${p.line} → ${p.file}: ${name}`);
    expect(wrong).toEqual([]);
  });

  it("leave no new patch unread (a regex marker or a replacer function)", () => {
    // Each one is a patch this test can't check: add one only on purpose.
    expect(unresolved.filter((u) => !UNRESOLVED_KNOWN.includes(u))).toEqual([]);
  });
});

/** Patches the parse can't read today; may only shrink. */
const UNRESOLVED_KNOWN: string[] = [];
