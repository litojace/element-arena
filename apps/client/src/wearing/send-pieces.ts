import type {
  WearAnswer,
  WearPiece,
} from "../../../../packages/shared/src/wearing";
import { ApiProblem, refused } from "../net/api-problem";
import { choicePatience, patiently } from "../net/patience";

/** What the server says is worn, from either way of asking. */
export type WornAnswer = Pick<
  WearAnswer,
  "economy" | "progress" | "pets" | "dens"
>;
export interface SendDeps {
  ask(path: string, body: unknown, leaving: boolean): Promise<unknown>;
  /** These are saved, and this is what is worn now. */
  saved(pieces: readonly WearPiece[], answer: WornAnswer): void;
  sleep?: (ms: number) => Promise<void>;
}

/** The route for one piece, on a server without /api/wear (before 2.0). */
export function routeFor(piece: WearPiece): [path: string, body: unknown] {
  switch (piece.kind) {
    case "skin":
      return [
        "/api/shop/equip",
        {
          champion: piece.champion,
          skin: piece.skin,
          ...(piece.skin ? { stage: piece.stage } : {}),
        },
      ];
    case "look":
      return ["/api/raids/equip", { slot: piece.slot, item: piece.item }];
    case "pet":
      return ["/api/pets/choose", { species: piece.species, skin: piece.skin }];
    case "avatar":
      return ["/api/account/avatar", { avatar: piece.avatar }];
    case "title":
      return ["/api/account/title", { titleId: piece.titleId }];
    case "den":
      return ["/api/account/den", { den: piece.den }];
  }
}

/**
 * Saves pieces for the outbox: all in one request, or one by one on a
 * server that doesn't know /api/wear yet (it is asked once, then
 * remembered). Too many requests, or no answer, is tried again quietly
 * (patience.ts): wearing the same thing twice changes nothing.
 */
export function pieceSender({ ask, saved, sleep }: SendDeps) {
  let together = true;
  const send = (path: string, body: unknown, leaving: boolean) =>
    patiently(() => ask(path, body, leaving), choicePatience, sleep);

  async function oneByOne(pieces: readonly WearPiece[], leaving: boolean) {
    const problems: unknown[] = [];
    let away: unknown;
    for (const piece of pieces) {
      try {
        if (away) throw away;
        const [path, body] = routeFor(piece);
        const answer = await send(path, body, leaving);
        saved(
          [piece],
          (piece.kind === "den" ? { dens: answer } : answer) as WornAnswer,
        );
        problems.push(undefined);
      } catch (error) {
        problems.push(error);
        // No answer at all: the rest wouldn't get one either.
        if (error instanceof ApiProblem && error.status === undefined)
          away = error;
      }
    }
    return problems;
  }

  return async (
    pieces: readonly WearPiece[],
    { leaving }: { leaving: boolean },
  ): Promise<unknown[]> => {
    if (!together) return oneByOne(pieces, leaving);
    let answer: WearAnswer;
    try {
      answer = (await send("/api/wear", { pieces }, leaving)) as WearAnswer;
    } catch (error) {
      const status = error instanceof ApiProblem ? error.status : undefined;
      if (status === 404) together = false;
      // 400: a server older than one of the pieces. The others still go on.
      if (status === 404 || (status === 400 && pieces.length > 1))
        return oneByOne(pieces, leaving);
      throw error;
    }
    const problems: unknown[] = pieces.map(() => undefined);
    for (const r of answer.refused)
      problems[r.at] = refused("/api/wear", r.status, r.error, r.code);
    saved(
      pieces.filter((_, i) => problems[i] === undefined),
      answer,
    );
    return problems;
  };
}
