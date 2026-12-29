/** A drawing without one of its groups: the one that begins with `opening`,
 *  to its own end, whatever groups are in it. */
export function cutGroup(svg: string, opening: string) {
  const from = svg.indexOf(opening);
  if (from < 0) throw new Error(`cutGroup: no ${opening} in the drawing`);
  const tags = /<g\b[^>]*?(\/?)>|<\/g>/g;
  tags.lastIndex = from;
  let deep = 0;
  for (let tag = tags.exec(svg); tag; tag = tags.exec(svg)) {
    if (tag[0] === "</g>") deep--;
    else if (!tag[1]) deep++;
    if (deep === 0) return svg.slice(0, from) + svg.slice(tags.lastIndex);
  }
  throw new Error(`cutGroup: ${opening} has no end`);
}
