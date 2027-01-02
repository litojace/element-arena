// Throwaway: what a crash file (a minidump, as the Android emulator's and
// Chromium's crash handlers write) says: the signal, the thread that failed
// and the calls on its stack, by library and nearest exported name.
//   node scripts/android/crash-stack.mjs <folder or .dmp>
import { execFileSync } from "node:child_process";
import {
  closeSync,
  existsSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  statSync,
} from "node:fs";
import { basename, join } from "node:path";

const STREAM = {
  threads: 3,
  modules: 4,
  exception: 6,
  names: 24,
  notes: 0x43500001,
};
const RIP = 0xf8;
const RSP = 0x98;
const NEAR = 0x3000;
/** The notes worth a line: why the process went. The rest only by name. */
const SAYS_WHY = /msg|message|abort|hang|assert|signal|reason|gpu|gles|vulkan/i;
const tool = (cmd, ...args) => {
  try {
    return execFileSync(cmd, args, {
      encoding: "utf8",
      maxBuffer: 512 << 20,
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return "";
  }
};

/** Every crash file under a folder, the newest last. */
export function dumpsIn(path) {
  if (!existsSync(path)) return [];
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path, { recursive: true })
    .map((name) => join(path, String(name)))
    .filter((file) => file.endsWith(".dmp"))
    .sort((a, b) => statSync(a).mtimeMs - statSync(b).mtimeMs);
}

/** A library as the dump saw it, with its own code ranges and names, read
 *  from the file on disk when one is asked about. */
function library({ base, size, path }) {
  let code, names, file;
  const load = () => {
    if (code) return;
    code = tool("readelf", "-lW", path)
      .split("\n")
      .map((line) =>
        /LOAD\s+0x(\w+)\s+0x(\w+)\s+0x\w+\s+0x(\w+)\s+0x\w+\s+(.{3})/.exec(
          line,
        ),
      )
      .filter((m) => m?.[4].includes("E"))
      .map((m) => ({
        offset: parseInt(m[1], 16),
        at: parseInt(m[2], 16),
        bytes: parseInt(m[3], 16),
      }));
    if (code.length) file = openSync(path, "r");
  };
  const readNames = () =>
    (names ??= [
      ...tool("nm", "-C", "--defined-only", path).split("\n"),
      ...tool("nm", "-DC", "--defined-only", path).split("\n"),
    ]
      .map((line) => /^(\w+) [tTwWiuV] (.+)$/.exec(line))
      .filter(Boolean)
      .map((m) => ({ at: parseInt(m[1], 16), name: m[2] }))
      .sort((a, b) => a.at - b.at));
  const segment = (at) => {
    load();
    return code.find((c) => at >= c.at && at < c.at + c.bytes);
  };
  return {
    name: basename(path),
    holds: (address) => address >= base && address < base + BigInt(size),
    /** Whether the address is just behind a call: a place a call returns to. */
    returnsTo(address) {
      const at = Number(address - base);
      const s = segment(at);
      if (!s || at - s.at < 7) return false;
      const b = Buffer.alloc(7);
      readSync(file, b, 0, 7, s.offset + (at - s.at) - 7);
      if (b[2] === 0xe8) return true;
      // call through a register or memory: ff /2, two to seven bytes long.
      return [5, 4, 3, 1, 0].some(
        (i) => b[i] === 0xff && ((b[i + 1] >> 3) & 7) === 2,
      );
    },
    describe(address) {
      const at = Number(address - base);
      const list = readNames();
      let low = 0;
      let high = list.length;
      while (low < high) {
        const mid = (low + high) >> 1;
        if (list[mid].at <= at) low = mid + 1;
        else high = mid;
      }
      // A stripped library names few of its functions: one far before the
      // address is another function's.
      const near = list[low - 1];
      const name =
        near && at - near.at < NEAR
          ? ` ${near.name.slice(0, 110)}+0x${(at - near.at).toString(16)}`
          : "";
      return `${basename(path)}+0x${at.toString(16)}${name}`;
    },
    close: () => file !== undefined && closeSync(file),
  };
}

/** The crash handler's own notes (Crashpad's annotations), by name. Never a
 *  search of the dump for words: a stack holds the process's environment, and
 *  this prints into a public log. */
function notes(d, at) {
  if (at === undefined) return [];
  const utf8 = (rva) =>
    d.toString("utf8", rva + 4, rva + 4 + d.readUInt32LE(rva));
  // A list's entries, from where a {size, place} pair at `p` says it is.
  const entries = (p, bytes, read) => {
    const list = d.readUInt32LE(p + 4);
    if (!d.readUInt32LE(p) || !list) return [];
    return Array.from({ length: d.readUInt32LE(list) }, (_, i) =>
      read(list + 4 + i * bytes),
    );
  };
  const pairs = (p) =>
    entries(p, 8, (e) => [
      utf8(d.readUInt32LE(e)),
      utf8(d.readUInt32LE(e + 4)),
    ]);
  const objects = (p) =>
    entries(p, 12, (e) => [
      utf8(d.readUInt32LE(e)),
      utf8(d.readUInt32LE(e + 8)),
    ]);
  return [
    ...pairs(at + 36),
    ...entries(at + 44, 12, (e) => d.readUInt32LE(e + 8)).flatMap((info) => [
      ...pairs(info + 12),
      ...objects(info + 20),
    ]),
  ];
}

/** The lines to print about one crash file. */
export function readDump(path) {
  const d = readFileSync(path);
  if (d.toString("latin1", 0, 4) !== "MDMP")
    throw new Error(`crash-stack: ${path} is not a minidump`);
  const streams = new Map();
  for (let i = 0, p = d.readUInt32LE(12); i < d.readUInt32LE(8); i++, p += 12)
    streams.set(d.readUInt32LE(p), d.readUInt32LE(p + 8));
  const text = (rva) =>
    d.toString("utf16le", rva + 4, rva + 4 + d.readUInt32LE(rva));
  const list = (type, bytes, read) => {
    const at = streams.get(type);
    if (at === undefined) return [];
    return Array.from({ length: d.readUInt32LE(at) }, (_, i) =>
      read(at + 4 + i * bytes),
    );
  };
  const libraries = list(STREAM.modules, 108, (p) =>
    library({
      base: d.readBigUInt64LE(p),
      size: d.readUInt32LE(p + 8),
      path: text(d.readUInt32LE(p + 20)),
    }),
  );
  const names = new Map(
    list(STREAM.names, 12, (p) => [
      d.readUInt32LE(p),
      text(Number(d.readBigUInt64LE(p + 4))),
    ]),
  );
  const threads = list(STREAM.threads, 48, (p) => ({
    id: d.readUInt32LE(p),
    stackAt: d.readBigUInt64LE(p + 24),
    stackBytes: d.readUInt32LE(p + 32),
    stack: d.readUInt32LE(p + 36),
    context: d.readUInt32LE(p + 44),
  }));
  const owner = (address) => libraries.find((l) => l.holds(address));
  const calls = (thread, context, most) => {
    const rip = d.readBigUInt64LE(context + RIP);
    const rsp = d.readBigUInt64LE(context + RSP);
    const found = [owner(rip)?.describe(rip) ?? `0x${rip.toString(16)}`];
    const from = rsp > thread.stackAt ? Number(rsp - thread.stackAt) : 0;
    for (
      let o = from;
      o + 8 <= thread.stackBytes && found.length < most;
      o += 8
    ) {
      const word = d.readBigUInt64LE(thread.stack + o);
      const lib = owner(word);
      if (lib?.returnsTo(word)) found.push(lib.describe(word));
    }
    return found;
  };
  const lines = [
    `${basename(path)}, ${d.length} bytes, ${threads.length} threads`,
  ];
  const at = streams.get(STREAM.exception);
  const failed = at === undefined ? undefined : d.readUInt32LE(at);
  if (at !== undefined) {
    const address = d.readBigUInt64LE(at + 24);
    lines.push(
      `signal ${d.readUInt32LE(at + 8)} at 0x${address.toString(16)}, thread ${failed} "${names.get(failed) ?? "?"}"`,
    );
  }
  for (const thread of threads.filter((t) => t.id === failed))
    calls(thread, d.readUInt32LE(at + 164), 40).forEach((c, i) =>
      lines.push(`  #${i} ${c}`),
    );
  lines.push("the other threads:");
  for (const thread of threads.filter((t) => t.id !== failed))
    lines.push(
      `  ${thread.id} "${names.get(thread.id) ?? "?"}": ${calls(thread, thread.context, 6).join(" < ")}`.slice(
        0,
        900,
      ),
    );
  for (const [key, value] of notes(d, streams.get(STREAM.notes)))
    lines.push(
      SAYS_WHY.test(key)
        ? `note ${key}: ${value.slice(0, 400)}`
        : `note ${key} (not shown)`,
    );
  libraries.forEach((l) => l.close());
  return lines;
}

if (process.argv[1]?.endsWith("crash-stack.mjs"))
  for (const file of dumpsIn(process.argv[2]))
    console.log(readDump(file).join("\n"));
