// How long a film is, in seconds: ours from the .mp4 itself, YouTube's from
// its answer. The runner has no ffprobe, and the header is easy to read.

/** The box of this type between two offsets of an MP4, or null. */
function box(view, type, start, end) {
  let at = start;
  while (at + 8 <= end) {
    const name = String.fromCharCode(
      ...[4, 5, 6, 7].map((i) => view.getUint8(at + i)),
    );
    let head = 8;
    let size = view.getUint32(at);
    if (size === 1 && at + 16 <= end) {
      head = 16;
      size = Number(view.getBigUint64(at + 8));
    } else if (size === 0) size = end - at;
    if (size < head || at + size > end) return null;
    if (name === type) return { start: at + head, end: at + size };
    at += size;
  }
  return null;
}

/** An MP4's length from its movie header (moov/mvhd), or null. */
export function filmSeconds(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const moov = box(view, "moov", 0, bytes.byteLength);
  const header = moov && box(view, "mvhd", moov.start, moov.end);
  if (!header) return null;
  // Version 1 has 64-bit times before the scale and a 64-bit length.
  const long = view.getUint8(header.start) === 1;
  const at = header.start + (long ? 20 : 12);
  if (at + (long ? 12 : 8) > header.end) return null;
  const scale = view.getUint32(at);
  const length = long
    ? Number(view.getBigUint64(at + 4))
    : view.getUint32(at + 4);
  return scale && length ? length / scale : null;
}

/** YouTube's length (PT1M48S) in seconds; null while it has none. */
export function youtubeSeconds(text) {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(
    text ?? "",
  );
  if (!m) return null;
  const [d, h, min, s] = m.slice(1).map((n) => Number(n ?? 0));
  return ((d * 24 + h) * 60 + min) * 60 + s || null;
}
