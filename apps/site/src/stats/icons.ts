// The stats page's icons, one 24 × 24 path each, filled with the colour set
// on the box they stand in. index.html asks for one with data-icon="<name>".

const PATHS = {
  sun: "M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10zM11 1.5h2v3.6h-2zM11 18.9h2v3.6h-2zM1.5 11h3.6v2H1.5zM18.9 11h3.6v2h-3.6zM3.9 5.3l1.4-1.4l2.6 2.6l-1.4 1.4zM16.1 17.5l1.4-1.4l2.6 2.6l-1.4 1.4zM3.9 18.7l2.6-2.6l1.4 1.4l-2.6 2.6zM16.1 6.5l2.6-2.6l1.4 1.4l-2.6 2.6z",
  people:
    "M8.5 3.5a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM1.5 20.5c0-4.4 3-7 7-7s7 2.6 7 7zM17 5.2a3.1 3.1 0 1 0 0 6.2a3.1 3.1 0 0 0 0-6.2zM17.5 20.5c0-2.9-.9-5.2-2.5-6.9c4.3-.6 7.5 2.3 7.5 6.9z",
  eye: "M12 4.5c5 0 8.8 3.2 10.8 7.5c-2 4.3-5.8 7.5-10.8 7.5S3.2 16.3 1.2 12C3.2 7.7 7 4.5 12 4.5zM12 7.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9zM12 10a2 2 0 1 1 0 4a2 2 0 0 1 0-4z",
  phone:
    "M7 1.5h10a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2zM7.5 4.5v12.5h9V4.5zM12 18.3a1.2 1.2 0 1 0 0 2.4a1.2 1.2 0 0 0 0-2.4z",
  search:
    "M10 2a8 8 0 1 0 4.7 14.5l5.2 5.2l2.1-2.1l-5.2-5.2A8 8 0 0 0 10 2zM10 5a5 5 0 1 1 0 10a5 5 0 0 1 0-10z",
  heart:
    "M12 21C6.5 16.8 2 13.2 2 8.6C2 5.5 4.4 3.3 7.2 3.3c1.9 0 3.7 1 4.8 2.7c1.1-1.7 2.9-2.7 4.8-2.7C19.6 3.3 22 5.5 22 8.6c0 4.6-4.5 8.2-10 12.4z",
  arrow: "M3 10.3h11.2L9.6 5.7L12 3.3L20.7 12L12 20.7l-2.4-2.4l4.6-4.6H3z",
  game: "M7.5 6h9c3.5 0 6 3.5 6 8.5c0 3-1.3 4.5-3 4.5c-2 0-3-2.5-4.5-3.5H9C7.5 16.5 6.5 19 4.5 19c-1.7 0-3-1.5-3-4.5C1.5 9.5 4 6 7.5 6zM7 8.5v1.7H5.3v2H7v1.7h2v-1.7h1.7v-2H9V8.5zM16.5 8.5a1.3 1.3 0 1 0 0 2.6a1.3 1.3 0 0 0 0-2.6zM14.2 11.4a1.3 1.3 0 1 0 0 2.6a1.3 1.3 0 0 0 0-2.6z",
  page: "M5 2h9l5 5v15H5zM8 10v2h8v-2zM8 14v2h8v-2zM8 18v1.5h5V18z",
  home: "M12 2.5L23 12h-3v9.5h-5.5V15h-5v6.5H4V12H1z",
  globe:
    "M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0-20zM11 4.8v5.7H7.6C7.9 7.9 9.2 5.7 11 4.8zM13 4.8c1.8.9 3.1 3.1 3.4 5.7H13zM5.6 10.5H4.2a8 8 0 0 1 2.7-4.6a12 12 0 0 0-1.3 4.6zM18.4 10.5a12 12 0 0 0-1.3-4.6a8 8 0 0 1 2.7 4.6zM4.2 13.5h1.4a12 12 0 0 0 1.3 4.6a8 8 0 0 1-2.7-4.6zM7.6 13.5H11v5.7c-1.8-.9-3.1-3.1-3.4-5.7zM13 13.5h3.4c-.3 2.6-1.6 4.8-3.4 5.7zM18.4 13.5h1.4a8 8 0 0 1-2.7 4.6a12 12 0 0 0 1.3-4.6z",
} as const;
export type IconName = keyof typeof PATHS;

const SVG = "http://www.w3.org/2000/svg";

export function icon(name: IconName): SVGSVGElement {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", PATHS[name]);
  path.setAttribute("fill-rule", "evenodd");
  svg.append(path);
  return svg;
}

/** Draws the icons the page's own markup asks for. */
export function drawIcons(root: ParentNode) {
  for (const el of root.querySelectorAll<HTMLElement>("[data-icon]"))
    el.replaceChildren(icon(el.dataset.icon as IconName));
}
