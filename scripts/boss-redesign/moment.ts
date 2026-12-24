// The moment of a fight a boss is measured at, as typed after a tool's name:
// phase[:ascendant][:gilded][:low][:4copies][:-pieces][:stranded][:diving][:wind-up], "2:slam" winding up a slam,
// "3:-^over" without its pieces named like that.
import type { Moment } from "./page/cost";

export function momentOf(when: string): Moment {
  const [phase, ...rest] = when.split(":");
  return {
    phase: Number(phase) as Moment["phase"],
    variant: rest.includes("ascendant") ? "ascendant" : undefined,
    gilded: rest.includes("gilded"),
    low: rest.includes("low"),
    stranded: rest.includes("stranded"),
    diving: rest.includes("diving"),
    copies: Number(rest.find((word) => word.endsWith("copies"))?.[0] ?? 0),
    without: rest.find((word) => word.startsWith("-"))?.slice(1),
    windUp: rest.find(
      (word) =>
        !/^(ascendant|gilded|low|stranded|diving|\dcopies|-.*)$/.test(word),
    ) as Moment["windUp"],
  };
}
