import { flat, group, line, path } from "../../../../champion-redesign/kit";

/** A crystal's four faces: the pane that shines, the lit one, the plain one, the far one. */
export interface CrystalTones {
  glint: string;
  lit: string;
  base: string;
  deep: string;
  ink: string;
}
/** One six-sided crystal standing on (0, 0), `tall` and `wide`, leaning by `lean` degrees. */
export const crystal = (
  { glint, lit, base, deep, ink }: CrystalTones,
  [x, y]: readonly [x: number, y: number],
  tall: number,
  wide: number,
  lean = 0,
) => {
  const h = wide / 2,
    shoulder = -tall * 0.68;
  return group(
    path(
      `M${-h} 0L${-h * 1.05} ${shoulder}L${-h * 0.1} ${-tall}L${h * 1.05} ${shoulder}L${h} 0Z`,
      base,
      ` stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"`,
    ) +
      flat(
        `M${-h * 0.86} 0L${-h * 0.9} ${shoulder}L${-h * 0.1} ${-tall + 1.4}L${-h * 0.2} ${shoulder * 0.96}V0Z`,
        lit,
      ) +
      flat(
        `M${h * 0.4} 0L${h * 0.42} ${shoulder * 0.96}L${-h * 0.1} ${-tall + 1.4}L${h * 0.92} ${shoulder}L${h * 0.86} 0Z`,
        deep,
      ) +
      line(`M${-h * 0.56} ${-tall * 0.14}V${shoulder * 0.86}`, glint, 1.2, 0.9),
    `translate(${x} ${y}) rotate(${lean})`,
  );
};
