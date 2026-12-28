import { execSync, spawn, type ChildProcess } from "node:child_process";
import { existsSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
/** TEMPORARY, never merged: main's code served beside this branch's, so one
 *  machine and one browser compare the two. */
const MAIN = "67b726c6dc16685c29c44de7d1b67252de1bb296";
const PORT = 4699;
export const MAIN_URL = `http://localhost:${PORT}`;
let server: ChildProcess | undefined;
const answers = () =>
  fetch(MAIN_URL).then(
    (r) => r.ok,
    () => false,
  );

export async function serveMain() {
  if (await answers()) return;
  const dir = `${tmpdir()}/main-code`;
  const run = (c: string) => execSync(c, { stdio: "inherit" });
  if (!existsSync(dir)) {
    run(
      `git cat-file -e ${MAIN} 2>/dev/null || git fetch --no-tags --depth=1 origin ${MAIN}`,
    );
    run(`git worktree add --detach ${dir} ${MAIN}`);
    symlinkSync(resolve("node_modules"), `${dir}/node_modules`);
  }
  server = spawn(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `import { createServer } from "vite"; const s = await createServer({ configFile: "tests/visual/vite.config.ts", cacheDir: "${dir}-cache" }); await s.listen();`,
    ],
    {
      cwd: dir,
      env: { ...process.env, VISUAL_PORT: String(PORT) },
      stdio: "inherit",
    },
  );
  for (let i = 0; i < 120 && !(await answers()); i++)
    await new Promise((r) => setTimeout(r, 500));
  if (!(await answers())) throw new Error("main's code is not served");
}
export const stopMain = () => server?.kill();
