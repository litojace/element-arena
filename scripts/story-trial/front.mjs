/**
 * Trial only: the client as built, on 4291 + OFFSET, with its /api and
 * /socket.io passed on to serve.ts's game server.
 *
 *   OFFSET=20 FETCHED=<file> node scripts/story-trial/front.mjs [dist]
 *
 * FETCHED gets one line for each file a browser asks for: when, which, bytes.
 */
import { appendFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import http from "node:http";
import net from "node:net";
import { extname, join } from "node:path";

const OFFSET = Number(process.env.OFFSET ?? 0);
const GAME = { port: 3001 + OFFSET, host: "127.0.0.1" };
const DIST = process.argv[2] ?? "apps/client/dist";
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".m4a": "audio/mp4",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

function toGame(ask, answer) {
  const up = http.request(
    { ...GAME, path: ask.url, method: ask.method, headers: ask.headers },
    (got) => {
      answer.writeHead(got.statusCode, got.headers);
      got.pipe(answer);
    },
  );
  up.on("error", () => answer.destroy());
  answer.on("close", () => up.destroy());
  ask.pipe(up);
}

async function file(ask, answer) {
  const path = decodeURIComponent(ask.url.split("?")[0]).replace(/\.\./g, "");
  try {
    const bytes = await readFile(
      join(DIST, path === "/" ? "index.html" : path),
    );
    if (process.env.FETCHED)
      appendFileSync(
        process.env.FETCHED,
        `${JSON.stringify({ at: new Date().toISOString().slice(11, 19), path, bytes: bytes.length })}\n`,
      );
    answer
      .writeHead(200, {
        "content-type":
          TYPES[extname(path) || ".html"] ?? "application/octet-stream",
        "cache-control": path.startsWith("/assets/")
          ? "public, max-age=31536000, immutable"
          : "no-cache",
      })
      .end(bytes);
  } catch {
    answer.writeHead(404).end();
  }
}

const server = http.createServer((ask, answer) =>
  /^\/(api|socket\.io)/.test(ask.url)
    ? toGame(ask, answer)
    : void file(ask, answer),
);
server.on("upgrade", (ask, socket, head) => {
  const up = net.connect(GAME.port, GAME.host, () => {
    const lines = [`${ask.method} ${ask.url} HTTP/1.1`];
    for (let i = 0; i < ask.rawHeaders.length; i += 2)
      lines.push(`${ask.rawHeaders[i]}: ${ask.rawHeaders[i + 1]}`);
    up.write(`${lines.join("\r\n")}\r\n\r\n`);
    up.write(head);
    up.pipe(socket).pipe(up);
  });
  up.on("error", () => socket.destroy());
  socket.on("error", () => up.destroy());
});
server.listen(4291 + OFFSET, "127.0.0.1");
