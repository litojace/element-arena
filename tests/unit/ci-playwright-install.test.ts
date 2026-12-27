import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";

/*
 * The visual jobs' browser install (scripts/ci-playwright-install.sh), with
 * stand-ins for sudo, npx, dpkg and pkill: a hung try ends at its limit with
 * everything it started, what it left is mended, and the next one goes on.
 */
const SCRIPT = resolve("scripts/ci-playwright-install.sh");
let dir: string;

/** A command of ours, first on the PATH, noting each call in `calls`. */
function standIn(name: string, body: string) {
  const file = join(dir, "bin", name);
  writeFileSync(
    file,
    `#!/usr/bin/env bash\necho "${name} $*" >>"${dir}/calls"\n${body}\n`,
  );
  chmodSync(file, 0o755);
}
/** npx: on its nth call it does the nth of these (then "exit 0"). */
function npx(...turns: string[]) {
  const cases = turns.map((turn, i) => `${i + 1}) ${turn} ;;`).join("\n");
  standIn(
    "npx",
    `n=$(grep -c "^npx" "${dir}/calls")\ncase $n in\n${cases}\n*) exit 0 ;;\nesac`,
  );
}
/** A child that outlives a plain kill of its parent, then a wait for it. */
const HANG = () =>
  `bash -c 'sleep 2.5; touch "${dir}/outlived"' & trap "" TERM; wait; sleep 30`;

function run(limits = "1s 1s 1s") {
  const r = spawnSync("bash", [SCRIPT], {
    encoding: "utf8",
    timeout: 20_000,
    env: {
      ...process.env,
      PATH: `${join(dir, "bin")}:${process.env.PATH}`,
      APT_SOURCES: join(dir, "sources"),
      INSTALL_LIMITS: limits,
      INSTALL_GRACE: "0.3s",
    },
  });
  const calls = readFileSync(join(dir, "calls"), "utf8")
    .split("\n")
    .filter((line) => line && !line.startsWith("sudo"));
  return { status: r.status, out: r.stdout + r.stderr, calls };
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "ci-install-"));
  mkdirSync(join(dir, "bin"));
  mkdirSync(join(dir, "sources"));
  writeFileSync(join(dir, "calls"), "");
  standIn("sudo", 'exec "$@"');
  standIn("dpkg", "exit 0");
  standIn("pkill", "exit 1");
  npx();
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const DEPS = "npx playwright install-deps chromium";
const BROWSER = "npx playwright install chromium";
const MEND = [
  "pkill -KILL -x apt-get|dpkg",
  "dpkg --force-confold --configure -a",
];

it("installs the packages, then the browser, once", () => {
  const { status, calls } = run();
  expect(status).toBe(0);
  expect(calls).toEqual([DEPS, BROWSER]);
});

it("stops a hung package install with all it started, mends, and tries again", async () => {
  npx(HANG());
  const { status, calls, out } = run();
  expect(status, out).toBe(0);
  expect(calls).toEqual([DEPS, ...MEND, DEPS, BROWSER]);
  expect(out).toContain("try 1 of 3 failed (exit 137, limit 1s)");
  // Its child would have written this by now.
  await new Promise((r) => setTimeout(r, 2_000));
  expect(existsSync(join(dir, "outlived"))).toBe(false);
});

it("stops a hung browser download too", () => {
  npx("exit 0", HANG());
  const { status, calls, out } = run();
  expect(status, out).toBe(0);
  expect(calls).toEqual([DEPS, BROWSER, ...MEND, DEPS, BROWSER]);
});

it("tries again after a plain failure, and with packages dpkg can't mend", () => {
  standIn("dpkg", "exit 1");
  npx("exit 100");
  const { status, calls, out } = run();
  expect(status, out).toBe(0);
  expect(calls).toEqual([DEPS, ...MEND, DEPS, BROWSER]);
});

it("fails once every try has", () => {
  npx("exit 100", "exit 100", "exit 100");
  const { status, out } = run();
  expect(status).toBe(1);
  expect(out).toContain("try 3 of 3 failed (exit 100, limit 1s)");
});

it("drops Microsoft's apt sources and no others", () => {
  const source = (name: string) => join(dir, "sources", name);
  writeFileSync(source("edge.list"), "deb https://packages.microsoft.com/x\n");
  writeFileSync(source("ubuntu.sources"), "URIs: http://archive.ubuntu.com\n");
  expect(run().status).toBe(0);
  expect(existsSync(source("edge.list"))).toBe(false);
  expect(existsSync(source("ubuntu.sources"))).toBe(true);
});
