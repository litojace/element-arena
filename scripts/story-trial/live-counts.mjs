/**
 * Trial only: what a page still holds. The script goes in before the page's
 * own (weak references only, so it keeps nothing alive); `countLive` runs
 * after a garbage collection and adds up what is left, in MB where it has a
 * size, with the lines of code that made most of it.
 */
export function watchMade() {
  const made = [];
  const where = () =>
    (new Error().stack ?? "")
      .split("\n")
      .slice(3, 7)
      .map((l) => l.trim().replace(/https?:\/\/[^/]+\//, ""))
      .join(" < ");
  const keep = (kind, thing, size) =>
    made.push({ kind, ref: new WeakRef(thing), size, by: where() });
  const canvas = (c) => (c.width * c.height * 4) / 1e6;
  const create = Document.prototype.createElement;
  Document.prototype.createElement = function (name, ...rest) {
    const e = create.call(this, name, ...rest);
    if (/^canvas$/i.test(name)) keep("canvas", e, canvas);
    return e;
  };
  const picture = (i) =>
    i.complete ? (i.naturalWidth * i.naturalHeight * 4) / 1e6 : 0;
  window.Image = new Proxy(window.Image, {
    construct(C, args) {
      const i = new C(...args);
      keep("image", i, picture);
      return i;
    },
  });
  const bitmap = window.createImageBitmap;
  window.createImageBitmap = async (...args) => {
    const b = await bitmap(...args);
    keep("bitmap", b, canvas);
    return b;
  };
  window.OffscreenCanvas = new Proxy(window.OffscreenCanvas, {
    construct(C, args) {
      const c = new C(...args);
      keep("offscreen", c, canvas);
      return c;
    },
  });
  const sound = (b) => (b.length * b.numberOfChannels * 4) / 1e6;
  const Base = window.BaseAudioContext.prototype;
  const decode = Base.decodeAudioData;
  Base.decodeAudioData = function (data, good, bad) {
    return decode.call(
      this,
      data,
      (b) => {
        keep("sound decoded", b, sound);
        good?.(b);
      },
      bad,
    );
  };
  for (const name of Object.getOwnPropertyNames(Base)) {
    if (!name.startsWith("create")) continue;
    const make = Base[name];
    Base[name] = function (...args) {
      const node = make.apply(this, args);
      keep(name, node, name === "createBuffer" ? sound : () => 0);
      return node;
    };
  }
  for (const name of ["AudioContext", "OfflineAudioContext"])
    window[name] = new Proxy(window[name], {
      construct(C, args) {
        const c = new C(...args);
        keep(name, c, () => 0);
        return c;
      },
    });
  window.__made = made;
}

export function countLive() {
  const kinds = {};
  const makers = {};
  const made = window.__made;
  // In place: the page goes on adding to this very list.
  made.splice(0, made.length, ...made.filter((m) => m.ref.deref()));
  for (const m of made) {
    const mb = m.size(m.ref.deref());
    const k = (kinds[m.kind] ??= { n: 0, mb: 0 });
    k.n++;
    k.mb += mb;
    const by = (makers[`${m.kind} ${m.by}`] ??= { n: 0, mb: 0 });
    by.n++;
    by.mb += mb;
  }
  for (const k of Object.values(kinds)) k.mb = Math.round(k.mb);
  const most = Object.entries(makers)
    .sort((a, b) => b[1].mb - a[1].mb || b[1].n - a[1].n)
    .slice(0, 12)
    .map(([by, { n, mb }]) => `${n} · ${mb.toFixed(1)} MB · ${by}`);
  return { kinds, most, elements: document.querySelectorAll("*").length };
}
