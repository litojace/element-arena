/** What every Details table says of a fighter: name, champion, color. */
import { CHARACTERS, type Fighter } from "@arena/shared";
import type { TableRow } from "./view";

export const rowOf = (
  p: Fighter,
  myId: string,
): Omit<TableRow, "tags" | "cells"> => ({
  id: p.id,
  name: p.name,
  you: p.id === myId,
  sub: CHARACTERS[p.character].name,
  color: `#${CHARACTERS[p.character].color.toString(16).padStart(6, "0")}`,
});
