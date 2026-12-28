/** Which water to draw while the owner picks (goes once one is chosen):
 * "now" as the game has it, "a" drawn ripples, "b" a living surface. */
export type WaterLook = "now" | "a" | "b";
export const waterLook = (): WaterLook =>
  (window as unknown as { __waterLook?: WaterLook }).__waterLook ?? "a";
