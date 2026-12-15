// Sheet-only: lets a real battle draw a round-2 Founder aura concept. The
// sheet spec patches collection-fx.ts to call this for "founder-aura-a/b/c".
import { CONCEPTS } from "./aura-concepts";

(globalThis as any).__founderConcept = (
  g: any,
  id: string,
  now: number,
  reduced: boolean,
  front: any,
  flat: number,
) => {
  const draw = CONCEPTS[id as keyof typeof CONCEPTS];
  if (!draw) return false;
  draw(
    { g, front, x: 0, y: 0, t: reduced ? 0 : now, reduced, flat, lift: 0 },
    now,
    true,
  );
  return true;
};
(globalThis as any).__founderConceptReady = true;
