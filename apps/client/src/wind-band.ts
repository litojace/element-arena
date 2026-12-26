/**
 * Where a sand band's arrows sit along it (their points' x). The shift runs
 * either way (a band blowing left counts down), so it wraps with a true
 * modulo: JavaScript's % keeps the sign and would put arrows off the band.
 */
export function windChevrons(
  r: { x: number; w: number },
  shift: number,
): number[] {
  const span = r.w - 60,
    xs: number[] = [];
  for (let x = 70; x < r.w - 40; x += 170)
    xs.push(r.x + 30 + ((((x + shift) % span) + span) % span));
  return xs;
}
