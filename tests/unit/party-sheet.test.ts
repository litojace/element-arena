import { describe, expect, it } from "vitest";
import { partySheetMarkup, readyOf } from "../../apps/client/src/party-sheet";

// The Party sheet (Lobby → the party bar): who can join, the ready check.
const lead = "11111111-1111-4111-8111-111111111111",
  pal = "22222222-2222-4222-8222-222222222222",
  bo = "33333333-3333-4333-8333-333333333333";
const party = (extra = {}) => ({
  code: "PARTY8",
  leader: lead,
  members: [
    { id: lead, name: "Lead", character: "voltkit" },
    { id: pal, name: "Pal", character: "tidefin" },
    { id: bo, name: "Bo", character: "lumoth", away: true },
  ],
  room: null,
  invites: [],
  ...extra,
});

describe("the Party sheet", () => {
  it("lets the leader pick who can join and start a ready check", () => {
    const html = partySheetMarkup(party({ privacy: "open" }), lead);
    expect(html).toContain("Your party · 3/4");
    expect(html).toMatch(/aria-pressed="true" data-ui-party-privacy="open"/);
    expect(html).not.toMatch(/data-ui-party-privacy="[a-z]+" disabled/);
    expect(html).toContain('data-party-sheet="ready-check"');
    expect(html).toContain("Friends join straight from their Friends list.");
    expect(html).toContain("Reconnecting");
    expect(html).toContain("Lead (you)");
  });
  it("shows a member the setting without letting them change it", () => {
    const html = partySheetMarkup(party(), pal);
    // No privacy yet: "ask", the default.
    expect(html).toMatch(/aria-pressed="true" data-ui-party-privacy="ask"/);
    expect(html.match(/data-ui-party-privacy="[a-z]+" disabled/g)).toHaveLength(
      3,
    );
    expect(html).not.toContain('data-party-sheet="ready-check"');
    expect(html).toContain("The leader chooses.");
  });
  it("shows each answer to a ready check, and no answer as not ready once over", () => {
    const on = party({
      check: { until: 1, answers: { [lead]: true, bo: false }, done: false },
    });
    expect(readyOf(on, lead)).toBe(true);
    expect(readyOf(on, pal)).toBeNull();
    const html = partySheetMarkup(on, lead);
    expect(html).toContain("Waiting…");
    expect(html).toContain("Checking…");
    const over = party({
      check: { until: 1, answers: { [lead]: true }, done: true },
    });
    expect(readyOf(over, pal)).toBe(false);
    expect(partySheetMarkup(over, lead)).toContain("Not ready");
    expect(readyOf(party(), pal)).toBeUndefined();
  });
});
