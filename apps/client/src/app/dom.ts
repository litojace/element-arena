/*
 * The page's two small helpers (docs/code-health-plan.md, step D6): an
 * element by id, and text made safe for markup. Moved out of main.ts as they
 * were.
 */

export const $ = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
export const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
