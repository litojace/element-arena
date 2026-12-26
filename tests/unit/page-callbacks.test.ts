import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

/**
 * What `page.evaluate` is handed runs in the browser, where nothing the spec
 * imports exists: calling it there fails only when the script is run, and the
 * typecheck doesn't see it. Such a value goes in as the callback's argument.
 */
const FOLDER = join(__dirname, "../../scripts/costumes-2-0/game");
const IN_PAGE = new Set(["evaluate", "evaluateHandle", "waitForFunction"]);

function importedIn(source: ts.SourceFile): Set<string> {
  const names = new Set<string>();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    const clause = statement.importClause;
    if (!clause || clause.isTypeOnly) continue;
    if (clause.name) names.add(clause.name.text);
    const bindings = clause.namedBindings;
    if (bindings && ts.isNamespaceImport(bindings))
      names.add(bindings.name.text);
    if (bindings && ts.isNamedImports(bindings))
      for (const one of bindings.elements)
        if (!one.isTypeOnly) names.add(one.name.text);
  }
  return names;
}
/** The imports a page's callback calls or reads, as `name (line n)`. */
export function importsInPage(name: string, text: string): string[] {
  const source = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true),
    imported = importedIn(source),
    found: string[] = [];
  const inCallback = (node: ts.Node): void => {
    if (ts.isTypeNode(node)) return;
    const property =
      (ts.isPropertyAccessExpression(node.parent) &&
        node.parent.name === node) ||
      (ts.isPropertyAssignment(node.parent) && node.parent.name === node);
    if (ts.isIdentifier(node) && !property && imported.has(node.text))
      found.push(
        `${node.text} (line ${source.getLineAndCharacterOfPosition(node.getStart()).line + 1})`,
      );
    ts.forEachChild(node, inCallback);
  };
  const visit = (node: ts.Node): void => {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      IN_PAGE.has(node.expression.name.text) &&
      node.arguments[0]
    )
      inCallback(node.arguments[0]);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe("the costume scripts' page callbacks", () => {
  it("sees an import used in a page, and not one handed to it", () => {
    const spec = (body: string) =>
      `import { costumeOf } from "../champions";\n${body}`;
    expect(
      importsInPage("a.ts", spec("page.evaluate((id) => costumeOf(id), id);")),
    ).toEqual(["costumeOf (line 2)"]);
    expect(
      importsInPage("b.ts", spec("page.evaluate((s) => s, costumeOf(id));")),
    ).toEqual([]);
  });
  for (const file of readdirSync(FOLDER).filter((f) => f.endsWith(".ts")))
    it(`${file} calls nothing it imports there`, () => {
      expect(
        importsInPage(file, readFileSync(join(FOLDER, file), "utf8")),
      ).toEqual([]);
    });
});
