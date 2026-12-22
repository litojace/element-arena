// The moment of a fight a boss is measured at, as typed after a tool's name:
// phase[:ascendant][:gilded][:low][:4copies][:wind-up], "2:slam" winding up a slam.
import type { Moment } from "./page/cost";

export function momentOf(when: string): Moment {
  const [phase, ...rest] = when.split(":");
  return {
    phase: Number(phase) as Moment["phase"],
    variant: rest.includes("ascendant") ? "ascendant" : undefined,
    gilded: rest.includes("gilded"),
    low: rest.includes("low"),
    copies: Number(rest.find((word) => word.endsWith("copies"))?.[0] ?? 0),
    windUp: rest.find(
      (word) => !/^(ascendant|gilded|low|\dcopies)$/.test(word),
    ) as Moment["windUp"],
  };
}
