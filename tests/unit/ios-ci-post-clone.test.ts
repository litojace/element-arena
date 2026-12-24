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
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

// Xcode Cloud's setup script, run whole with fake `curl`, `shasum`, `npm`,
// `sleep` and `xcodebuild`. Homebrew stopped three builds on 22 Dec 2026, so
// Node comes from nodejs.org, checked before it runs.
const SCRIPT = fileURLToPath(
  new URL(
    "../../apps/client/ios/App/ci_scripts/ci_post_clone.sh",
    import.meta.url,
  ),
);

const VERSION = "v22.23.5";

/** What one download gives: nothing, a damaged file, or a Node. */
type Download = "fails" | "damaged" | { node: string };

let dir: string;

const command = (path: string, body: string) => {
  writeFileSync(path, `#!/bin/bash\n${body}\n`);
  chmodSync(path, 0o755);
};

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "ci-post-clone-"));
  mkdirSync(join(dir, "bin"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function run(downloads: Download[], machine = "arm64") {
  const log = join(dir, "calls.log");
  const say = (line: string) => `echo "${line}" >> "${log}"`;
  const arch = machine === "x86_64" ? "x64" : machine;
  const name = `node-${VERSION}-darwin-${arch}`;
  const tries = downloads.map((download, i) => {
    if (download === "fails") return `${i + 1}) exit 22 ;;`;
    const root = join(dir, `try-${i + 1}`);
    mkdirSync(join(root, name, "bin"), { recursive: true });
    command(
      join(root, name, "bin/node"),
      download === "damaged" ? "exit 1" : `echo ${download.node}`,
    );
    command(join(root, name, "bin/npm"), say("npm $*"));
    const damage = download === "damaged" ? `; touch "${dir}/damaged"` : "";
    return `${i + 1}) tar -czf "$out" -C "${root}" ${name}${damage} ;;`;
  });
  command(
    join(dir, "bin/curl"),
    `for arg; do [ "$last" = -o ] && out="$arg"; last="$arg"; done
${say("curl $last")}
rm -f "${dir}/damaged"
case "$(grep -c '^curl' "${log}")" in
${tries.join("\n")}
esac`,
  );
  command(
    join(dir, "bin/shasum"),
    `read -r sum file; ${say("shasum $sum")}; [ -s "$file" ] && [ ! -e "${dir}/damaged" ]`,
  );
  command(join(dir, "bin/uname"), `echo ${machine}`);
  command(join(dir, "bin/brew"), say("brew $*"));
  command(join(dir, "bin/sleep"), say("sleep $*"));
  command(join(dir, "bin/xcodebuild"), say("xcodebuild"));
  // Another Node on the Mac: the script must not build with it.
  command(join(dir, "bin/node"), "echo v24.1.0");
  command(join(dir, "bin/npm"), say("the Mac's own npm $*"));
  const result = spawnSync("bash", [SCRIPT], {
    encoding: "utf8",
    env: {
      PATH: `${join(dir, "bin")}:/usr/bin:/bin`,
      TMPDIR: dir,
      CI_PRIMARY_REPOSITORY_PATH: dir,
    },
  });
  const calls = existsSync(log)
    ? readFileSync(log, "utf8").trim().split("\n")
    : [];
  const after = (start: string) =>
    calls
      .filter((call) => call.startsWith(start))
      .map((call) => call.slice(start.length));
  return {
    status: result.status,
    output: result.stdout + result.stderr,
    calls,
    downloads: after("curl "),
    checksums: after("shasum "),
    npm: after("npm "),
  };
}

const GOOD = { node: VERSION };
const BUILD = ["ci --include=dev --no-audit --no-fund", "run ios:build"];

describe("Xcode Cloud's ci_post_clone.sh", () => {
  it("gets Node from nodejs.org once, and builds the game with it", () => {
    const { status, downloads, npm, calls } = run([GOOD]);
    expect(status).toBe(0);
    expect(downloads).toEqual([
      `https://nodejs.org/dist/${VERSION}/node-${VERSION}-darwin-arm64.tar.gz`,
    ]);
    expect(npm).toEqual(BUILD);
    expect(calls.some((call) => call.startsWith("brew"))).toBe(false);
  });

  it("takes the Intel download, with its own checksum, on an Intel Mac", () => {
    const arm = run([GOOD]);
    rmSync(join(dir, "calls.log"));
    const intel = run([GOOD], "x86_64");
    expect(intel.status).toBe(0);
    expect(intel.downloads[0]).toContain("-darwin-x64.tar.gz");
    expect(intel.checksums[0]).toMatch(/^[0-9a-f]{64}$/);
    expect(arm.checksums[0]).toMatch(/^[0-9a-f]{64}$/);
    expect(intel.checksums[0]).not.toBe(arm.checksums[0]);
  });

  it("tries again after a broken download or a wrong checksum", () => {
    const { status, downloads, npm } = run(["fails", "damaged", GOOD]);
    expect(status).toBe(0);
    expect(downloads).toHaveLength(3);
    expect(npm).toEqual(BUILD);
  });

  it("stops after three tries, saying why, before npm", () => {
    const { status, output, downloads, npm } = run(["fails", "fails", "fails"]);
    expect(status).toBe(1);
    expect(downloads).toHaveLength(3);
    expect(output).toContain(`could not get Node.js ${VERSION}`);
    expect(npm).toEqual([]);
  });

  it("doesn't build with another Node than the one it asked for", () => {
    const other = { node: "v24.1.0" };
    const { status, npm } = run([other, other, other]);
    expect(status).toBe(1);
    expect(npm).toEqual([]);
  });

  it("stays executable in git, or Xcode Cloud skips it", () => {
    const listed = spawnSync("git", ["ls-files", "-s", SCRIPT], {
      encoding: "utf8",
      cwd: fileURLToPath(new URL("../..", import.meta.url)),
    });
    expect(listed.stdout.slice(0, 6)).toBe("100755");
  });
});
