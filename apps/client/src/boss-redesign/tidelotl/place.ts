// Where a feature of Tidelotl's head shows in each view (kit/on-skin.ts).
import { onSkin } from "../kit/on-skin";
import { HEAD, HEAD_VIEWS } from "./shape";

export const { skinAt, onHead, skinAlong } = onSkin(HEAD, HEAD_VIEWS);
