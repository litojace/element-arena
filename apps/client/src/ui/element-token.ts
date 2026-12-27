/** An element's colour token (ui/tokens.css), from its name ("Earth"). */
export const elementToken = (element: string) =>
  `var(--el-${element.toLowerCase()})`;
