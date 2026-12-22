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

// Xcode Cloud's setup script, run whole with fake `brew`, `npm`, `sleep` and
// `xcodebuild`: Homebrew's exit code must not decide a release (22 Dec 2026:
// it exited 1 with Node installed, and the 1.1 build stopped there).
const SCRIPT = fileURLToPath(
  new URL(
    "../../apps/client/ios/App/ci_scripts/ci_post_clone.sh",
    import.meta.url,
  ),
);

/** What one `brew install` does: its exit code, the Node it leaves, a hang. */
type BrewTry = { exit: number; node?: string; hangs?: boolean };

let dir: string;

const command = (path: string, body: string) => {
  writeFileSync(path, `#!/bin/bash\n${body}\n`);
  chmodSync(path, 0o755);
};

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "ci-post-clone-"));
  mkdirSync(join(dir, "bin"));
  mkdirSync(join(dir, "node22/bin"), { recursive: true });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function run(tries: BrewTry[]) {
  const log = join(dir, "calls.log");
  const say = (line: string) => `echo "${line}" >> "${log}"`;
  const nodeBin = join(dir, "node22/bin");
  const installs = tries.map(({ exit, node, hangs }, i) => {
    const leaves = node
      ? `printf '#!/bin/bash\\necho ${node}\\n' > "${nodeBin}/node"; chmod +x "${nodeBin}/node"; cp "${dir}/bin/npm" "${nodeBin}/npm"`
      : ":";
    // A child holds the output open, as brew's curl would.
    const hang = hangs ? "/bin/sleep 300 & wait;" : "";
    return `${i + 1}) ${hang} ${leaves}; exit ${exit} ;;`;
  });
  command(
    join(dir, "bin/brew"),
    `if [ "$1" = --prefix ]; then echo "${dir}/node22"; exit 0; fi
${say("brew $* (at once: $HOMEBREW_DOWNLOAD_CONCURRENCY)")}
case "$(grep -c '^brew install' "${log}")" in
${installs.join("\n")}
esac`,
  );
  command(join(dir, "bin/npm"), say("npm $*"));
  command(join(dir, "bin/sleep"), say("sleep $*"));
  command(join(dir, "bin/xcodebuild"), say("xcodebuild"));
  // Another Node on the Mac: the script must not take it for Homebrew's.
  command(join(dir, "bin/node"), "echo v22.0.0");
  const result = spawnSync("bash", [SCRIPT], {
    encoding: "utf8",
    env: {
      PATH: `${join(dir, "bin")}:/usr/bin:/bin`,
      CI_PRIMARY_REPOSITORY_PATH: dir,
      STEP_SECONDS: "2",
    },
  });
  const calls = existsSync(log)
    ? readFileSync(log, "utf8").trim().split("\n")
    : [];
  return {
    status: result.status,
    output: result.stdout + result.stderr,
    installs: calls.filter((call) => call.startsWith("brew install")),
    builtGame: calls.includes("npm run ios:build"),
    installedPackages: calls.some((call) => call.startsWith("npm ci")),
  };
}

const NODE = "v22.24.0";

describe("Xcode Cloud's ci_post_clone.sh", () => {
  it("installs Node once and builds the game when brew works", () => {
    const { status, installs, installedPackages, builtGame } = run([
      { exit: 0, node: NODE },
    ]);
    expect(status).toBe(0);
    expect(installs).toEqual(["brew install node@22 (at once: 1)"]);
    expect(installedPackages && builtGame).toBe(true);
  });

  it("goes on when brew exits 1 but Node 22 is installed", () => {
    const { status, output, installs, builtGame } = run([
      { exit: 1, node: NODE },
    ]);
    expect(status).toBe(0);
    expect(installs).toHaveLength(1);
    expect(output).toContain("brew exited with code 1, but Node 22 works");
    expect(builtGame).toBe(true);
  });

  it("tries again when brew exits 1 without Node", () => {
    const { status, installs, builtGame } = run([
      { exit: 1 },
      { exit: 0, node: NODE },
    ]);
    expect(status).toBe(0);
    expect(installs).toHaveLength(2);
    expect(builtGame).toBe(true);
  });

  it("stops after three tries, saying why, before npm", () => {
    const { status, output, installs, installedPackages } = run([
      { exit: 1 },
      { exit: 1 },
      { exit: 1 },
    ]);
    expect(status).toBe(1);
    expect(installs).toHaveLength(3);
    expect(output).toContain("could not install Node 22 with Homebrew");
    expect(installedPackages).toBe(false);
  });

  it("stops a brew that hangs, says so, and tries again", () => {
    const { status, output, installs, builtGame } = run([
      { exit: 0, hangs: true },
      { exit: 0, node: NODE },
    ]);
    expect(output).toContain("stopped after 2s: brew install node@22");
    expect(status).toBe(0);
    expect(installs).toHaveLength(2);
    expect(builtGame).toBe(true);
  }, 30_000);

  it("doesn't take another Node version for Node 22", () => {
    const wrong = { exit: 0, node: "v24.1.0" };
    const { status, installedPackages } = run([wrong, wrong, wrong]);
    expect(status).toBe(1);
    expect(installedPackages).toBe(false);
  });

  it("stays executable in git, or Xcode Cloud skips it", () => {
    const listed = spawnSync("git", ["ls-files", "-s", SCRIPT], {
      encoding: "utf8",
      cwd: fileURLToPath(new URL("../..", import.meta.url)),
    });
    expect(listed.stdout.slice(0, 6)).toBe("100755");
  });
});
