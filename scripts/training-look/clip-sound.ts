import type { Page } from "@playwright/test";
import { writeFileSync } from "node:fs";

/**
 * The game's own sound, as the player hears it: what it sends to the
 * speakers goes to a recorder too. Call before the page opens; the returned
 * function writes the sound and says when it began (seconds, as the
 * screencast's clock), or that there was none.
 */
export async function recordSound(page: Page) {
  await page.addInitScript(() => {
    const w = window as any,
      Real = window.AudioContext,
      connect = AudioNode.prototype.connect as any,
      outs = new WeakMap<BaseAudioContext, AudioNode>();
    AudioNode.prototype.connect = function (this: AudioNode, ...to: any[]) {
      const out = outs.get(this.context);
      if (out && to[0] === this.context.destination) connect.call(this, out);
      return connect.apply(this, to);
    } as any;
    window.AudioContext = class extends Real {
      constructor(options?: AudioContextOptions) {
        super(options);
        if (w.__sound) return;
        const out = this.createMediaStreamDestination(),
          recorder = new MediaRecorder(out.stream, {
            audioBitsPerSecond: 160_000,
          }),
          parts: Blob[] = [];
        outs.set(this, out);
        recorder.ondataavailable = (e) => parts.push(e.data);
        recorder.onstart = () => (w.__sound.began = Date.now() / 1000);
        w.__sound = { recorder, parts };
        recorder.start();
      }
    };
  });
  return async (file: string): Promise<number | undefined> => {
    const sound = await page.evaluate(async () => {
      const s = (window as any).__sound;
      if (!s?.began) return undefined;
      await new Promise((done) => {
        s.recorder.onstop = done;
        s.recorder.stop();
      });
      const bytes = new Uint8Array(await new Blob(s.parts).arrayBuffer());
      let text = "";
      for (const byte of bytes) text += String.fromCharCode(byte);
      return { began: s.began as number, data: btoa(text) };
    });
    if (!sound) return undefined;
    writeFileSync(file, Buffer.from(sound.data, "base64"));
    return sound.began;
  };
}
