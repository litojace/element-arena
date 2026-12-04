// Order matters: the fake API and the Plaza answer before the client starts.
import "./motion-asked";
import "./title-skip";
import "./fake-api";
import "./plaza-sim";
import "./rooms";
// As index.html: boot.ts loads the player's language, then main.ts.
import "../../../apps/client/src/boot";
