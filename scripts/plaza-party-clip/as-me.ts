import { AudioManager, callPitch } from "../../apps/client/src/audio";

const w = window as any,
  { id, name, avatar } = w.__me;
w.__avatar = avatar;
const answered = window.fetch;
window.fetch = async (input, init) => {
  const url = String(input instanceof Request ? input.url : input),
    reply = await answered(input, init);
  if (!/\/api\/account(\?|$)/.test(url)) return reply;
  return Response.json({
    ...(await reply.json()),
    id,
    displayName: name,
  });
};

w.__sounds = [];
const { sfx, holdMusic } = AudioManager.prototype;
AudioManager.prototype.sfx = function (call, sound) {
  if (call && sound)
    w.__sounds.push({
      at: performance.now(),
      sound,
      volume: call.volume,
      rate: callPitch(call),
    });
  return sfx.call(this, call, sound);
};
AudioManager.prototype.holdMusic = function (held, by) {
  w.__sounds.push({ at: performance.now(), held, by });
  return holdMusic.call(this, held, by);
};
