import { expect, it } from "vitest";
import { choiceCard } from "../../apps/client/src/ui/choice-card";

const words = (text: string) =>
  choiceCard({ data: "", art: "", name: "Bastion", text });

it("keeps a figure and its unit on one line", () => {
  expect(words("guards you for 3 s when")).toContain("for 3\u00a0s when");
  expect(words("che bạn 3 giây khi")).toContain("3\u00a0giây khi");
  expect(words("Alcance: +1.2 m.")).toContain("+1.2\u00a0m.");
});
it("leaves a figure before a word of its own alone", () => {
  expect(words("up to 6 shots")).toContain("6 shots");
  expect(words("deals 12 more")).toContain("12 more");
});
