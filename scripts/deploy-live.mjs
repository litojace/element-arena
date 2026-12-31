// Puts main live on Render: the game server, then the game's page.
//
// Render no longer deploys on each merge to main (owner, 31 Dec 2026: each
// deploy of the two services costs about 6 pipeline minutes, and some days
// had 20 or more). Merges gather, and this puts them live together
// (.github/workflows/deploy-live.yml; docs/static-frontend.md, "Deploys are
// gathered"). A service is built only when a file that reaches players
// changed since its live commit.
//
//   node scripts/deploy-live.mjs [--commit <sha>] [--dry-run]
//
// In CI: RENDER_API_KEY, GH_TOKEN, GH_REPO. The commit is main's newest
// unless given. Exit 1 when a deploy fails: the old version then stays live.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

/**
 * The server goes first: it runs new migrations before it starts, and a new
 * page can need the new server.
 */
export const SERVICES = [
  { name: "element-arena", id: "srv-db6h8trl550s73ass0tg" },
  { name: "2D-POKEMON", id: "srv-dbhs7suc6qcc73eprc0g" },
];

/** GitHub's compare lists at most this many files. */
export const COMPARE_LIMIT = 300;

/** Whether a changed file can reach players (Render's build filter). */
export const reachesPlayers = (file) =>
  !/^(docs|tests|apps\/site|\.github)\//.test(file) && !/\.md$/.test(file);

/**
 * Whether a service has something to deploy: `compare` is GitHub's answer
 * for its live commit against the wanted one (`{ status, files }`).
 */
export function deployDue({ status, files }) {
  if (status === "identical")
    return { due: false, why: "this commit is live already" };
  if (status !== "ahead")
    return { due: false, why: `the live commit is not older (${status})` };
  const names = files.flatMap((f) =>
    f.previous_filename ? [f.filename, f.previous_filename] : [f.filename],
  );
  const reaching = names.filter(reachesPlayers);
  if (reaching.length)
    return { due: true, why: `changed: ${reaching.slice(0, 5).join(", ")}` };
  // A full list may have left the one that matters out.
  if (files.length >= COMPARE_LIMIT)
    return { due: true, why: "too many changed files to list" };
  return { due: false, why: "only docs, tests, the website or CI changed" };
}

/** What a deploy's status means: still going, live, or failed. */
export function outcome(status) {
  if (status === "live") return "live";
  // A newer deploy of the same service took over.
  if (status === "deactivated") return "live";
  return /failed|canceled/.test(status) ? "failed" : "going";
}

async function render(path, body) {
  const res = await fetch(`https://api.render.com/v1${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      authorization: `Bearer ${process.env.RENDER_API_KEY}`,
      "content-type": "application/json",
    },
    body: body && JSON.stringify(body),
  });
  if (!res.ok)
    throw new Error(`Render answered ${res.status} to ${path.split("?")[0]}`);
  return res.json();
}

const gh = (path) =>
  JSON.parse(execFileSync("gh", ["api", path], { encoding: "utf8" }));

async function liveCommit(service) {
  const list = await render(
    `/services/${service.id}/deploys?status=live&limit=1`,
  );
  const commit = list[0]?.deploy?.commit?.id;
  if (!commit) throw new Error(`${service.name} has no live deploy`);
  return commit;
}

async function deploy(service, commitId) {
  const { id } = await render(`/services/${service.id}/deploys`, { commitId });
  if (!id) throw new Error(`${service.name}: Render gave no deploy id`);
  // The server lets matches in progress end first, up to 5 minutes.
  const deadline = Date.now() + 25 * 60_000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 15_000));
    const { status } = await render(`/services/${service.id}/deploys/${id}`);
    const now = outcome(status);
    if (now === "live") return;
    if (now === "failed")
      throw new Error(`${service.name}: deploy ${id} ended as ${status}`);
  }
  throw new Error(`${service.name}: deploy ${id} is not live after 25 minutes`);
}

async function main(args) {
  if (!process.env.RENDER_API_KEY)
    throw new Error("RENDER_API_KEY is not set (a repository secret)");
  const repo = process.env.GH_REPO;
  const at = args.indexOf("--commit");
  const wanted = gh(
    `repos/${repo}/commits/${at >= 0 ? args[at + 1] : "main"}`,
  ).sha;
  for (const service of SERVICES) {
    const live = await liveCommit(service);
    const { due, why } = deployDue(
      gh(`repos/${repo}/compare/${live}...${wanted}`),
    );
    const from = `${live.slice(0, 9)} → ${wanted.slice(0, 9)}`;
    if (!due) console.log(`${service.name}: nothing to deploy, ${why}`);
    else if (args.includes("--dry-run"))
      console.log(`${service.name}: would deploy ${from} (${why})`);
    else {
      console.log(`${service.name}: deploying ${from} (${why})`);
      await deploy(service, wanted);
      console.log(`${service.name}: live`);
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href)
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
