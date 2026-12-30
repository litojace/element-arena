import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { drawingCode } from "../../scripts/series/drawing-code";

const root = mkdtempSync(join(tmpdir(), "drawing-code-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("the code a film's page draws from", () => {
  it("is all that the page imports, and no tool beside it", () => {
    mkdirSync(join(root, "film"));
    const write = (path: string, text: string) =>
      writeFileSync(join(root, "film", path), text);
    write("page.ts", 'import { arm } from "./arm"; console.log(arm);');
    write("arm.ts", 'import url from "./paw.png?url"; export const arm = url;');
    write("paw.png", "a picture");
    write("tool.ts", "console.log(1);");
    const files = drawingCode(root, "film/page.ts");
    expect(files).toEqual(
      expect.arrayContaining(["film/arm.ts", "film/page.ts", "film/paw.png"]),
    );
    expect(files).not.toContain("film/tool.ts");
  });
});
