/**
 * The client's network packages for the clip: the real Socket.IO, to the
 * clip's own server, and the harness's sign-in as whoever the page is
 * (window.__me).
 */
import { io as connect } from "../../node_modules/socket.io-client/dist/socket.io.esm.min.js";
import { AuthClient as HarnessAuth } from "../../tests/visual/harness/stubs";
export { registerSW } from "../../tests/visual/harness/stubs";

const w = window as any;
export const io = (_url: unknown, options: object) =>
  (w.__sock = connect({ ...options, transports: ["websocket"] }));
export class AuthClient {
  constructor() {
    const auth: any = new HarnessAuth(),
      session = {
        access_token: w.__me.token,
        refresh_token: "r",
        user: { id: w.__me.id, is_anonymous: false },
      };
    return Object.assign(auth, {
      getSession: async () => ({ data: { session } }),
      refreshSession: async () => ({ data: { session }, error: null }),
    });
  }
}
