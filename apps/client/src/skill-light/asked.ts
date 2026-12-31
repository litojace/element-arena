/**
 * Whether skills are drawn with their light. Off until the owner has tried it
 * on a phone: `?light=1` in the address asks for it, or `ea-skill-light` =
 * "on" saved on this device.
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
    return (
      new URLSearchParams(location.search).get("light") === "1" ||
      localStorage.getItem(SETTING_KEY) === "on"
    );
  } catch {
    // Storage is blocked, or there is no page: as if nothing was asked for.
    return false;
  }
}
