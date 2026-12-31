import { describe, expect, it } from "vitest";
import { usedDefs } from "../../apps/client/src/champion-redesign/used-defs";

const gradient = (id: string) =>
  `<linearGradient id="${id}"><stop offset="0" stop-color="#fff"/></linearGradient>`;

describe("usedDefs", () => {
  it("keeps only the gradients and clips a drawing points to", () => {
    const clip = `<clipPath id="cut"><path d="M0 0H9V9Z"/></clipPath>`;
    const defs = `<defs>${gradient("fur")}${gradient("tail")}${clip}</defs>`;
    expect(
      usedDefs(defs, `<g clip-path="url(#cut)"><path fill="url(#fur)"/></g>`),
    ).toBe(`<defs>${gradient("fur")}${clip}</defs>`);
  });

  it("keeps what a kept gradient takes its stops from", () => {
    const heir = `<radialGradient id="heir" href="#base"/>`;
    const defs = `<defs>${heir}${gradient("base")}${gradient("other")}</defs>`;
    expect(usedDefs(defs, `<path fill="url(#heir)"/>`)).toBe(
      `<defs>${heir}${gradient("base")}</defs>`,
    );
  });

  it("ends a self-closing gradient where it closes, not at the next one", () => {
    const heir = `<linearGradient id="heir" href="#base"/>`;
    const defs = `<defs>${gradient("base")}${heir}${gradient("fur")}</defs>`;
    expect(usedDefs(defs, `<path fill="url(#fur)"/>`)).toBe(
      `<defs>${gradient("fur")}</defs>`,
    );
  });

  it("leaves other definitions alone, with what they use", () => {
    const filter = `<filter id="glow"><feGaussianBlur stdDeviation="2"/></filter>`;
    const defs = `<defs>${filter}${gradient("gone")}</defs>`;
    expect(usedDefs(defs, "<path/>")).toBe(`<defs>${filter}</defs>`);
  });

  it("drops an empty block", () => {
    expect(usedDefs(`<defs>${gradient("gone")}</defs>`, "<path/>")).toBe("");
  });
});
