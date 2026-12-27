import { expect, it } from "vitest";
import { termsDue } from "../../packages/shared/src/terms";

it("asks once for each version, and never without one", () => {
  const due = (version: string | null, agreed: string | null) =>
    termsDue({ version, agreed });
  expect(due(null, null)).toBe(false);
  expect(due("2027-01-15", null)).toBe(true);
  expect(due("2027-01-15", "2027-01-15")).toBe(false);
  expect(due("2027-06-01", "2027-01-15")).toBe(true);
  // A server rolled back to an older page asks nobody again.
  expect(due("2027-01-15", "2027-06-01")).toBe(false);
});
