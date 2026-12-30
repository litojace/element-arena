import type { View } from "../camera";
import type { Hero } from "../hero/hero";
import { CHAT } from "./lines";
import type { Talk } from "./talk";

/** A chat with him: he turns to the player, the camera comes close, he says his next line. */
export class Chat {
  private next = 0;
  private on = false;

  constructor(
    private hero: Hero,
    private view: View,
    private talk: Talk,
  ) {}

  ask() {
    this.on = true;
    this.view.close(true);
    this.talk.say(CHAT[this.next++ % CHAT.length]!);
  }

  /** The player has something else to do. */
  leave() {
    if (!this.on) return;
    this.on = false;
    this.view.close(false);
    this.talk.hush();
  }

  update(walking: boolean) {
    if (!this.on) return;
    this.hero.face(this.view.camera.position, 0.1);
    if (walking || !this.talk.now) this.leave();
  }
}
