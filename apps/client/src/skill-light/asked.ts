/**
 * Whether skills are drawn with their light: for every player, at every
 * graphics level (lamp.ts draws less of it on Low and with Reduce motion).
 * To compare, `?light=0` in the address leaves it out, or `ea-skill-light` =
 * "off" saved on this device; `?light=1` shows it whatever is saved.
 */
const SETTING_KEY = "ea-skill-light";

let on: boolean | undefined;
export function lightsOn(): boolean {
  return (on ??= askedFor());
}
/** Turns it on or off for this page; undefined: as asked for. */
export function setLightsOn(now: boolean | undefined) {
  on = now;
}
function askedFor(): boolean {
  try {
    const asked = new URLSearchParams(location.search).get("light");
    if (asked === "0" || asked === "1") return asked === "1";
    return localStorage.getItem(SETTING_KEY) !== "off";
  } catch {
    // Storage is blocked, or there is no page: as if nothing was asked for.
    return true;
  }
}
