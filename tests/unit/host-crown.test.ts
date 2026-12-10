import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hostCrown } from "../../apps/client/src/host-crown";

// The host's crown is one look everywhere (owner, 6 Dec 2026: "icon chủ
// phòng mới làm xong áp dụng toàn game lun nha kể cả lobby"): every screen
// draws it with hostCrown(), styled once (themes/poster/badges.css).
const SRC = join(__dirname, "../../apps/client/src");
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : p.endsWith(".ts") ? [p] : [];
  });

describe("the host's crown", () => {
  it("is drawn by hostCrown() on every screen, never as its own markup", () => {
    const own = files(SRC)
      .filter((p) => !p.endsWith("host-crown.ts"))
      .filter((p) =>
        /class="(?:room|lobby|party|rooms)-crown/.test(readFileSync(p, "utf8")),
      )
      .map((p) => p.slice(SRC.length + 1));
    expect(own).toEqual([]);
  });

  it("is read aloud with a label, and hidden beside words without one", () => {
    expect(hostCrown({ label: "Host", cls: "room-crown" })).toBe(
      '<i class="host-crown room-crown" role="img" aria-label="Host" title="Host">♛</i>',
    );
    expect(hostCrown()).toBe('<i class="host-crown" aria-hidden="true">♛</i>');
    expect(hostCrown({ label: 'A "B"' })).toContain(
      'aria-label="A &quot;B&quot;"',
    );
  });

  it("is bare gold in Poster: no block behind it", () => {
    const css = readFileSync(join(SRC, "themes/poster/badges.css"), "utf8");
    const rule = css.slice(css.indexOf(".host-crown"));
    const body = rule.slice(rule.indexOf("{"), rule.indexOf("}"));
    expect(body).toContain("background: none");
    expect(body).toContain("color: var(--gold)");
    expect(body).toContain("box-shadow: none");
  });
});
