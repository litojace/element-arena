import { execSync } from "node:child_process";
import type { Page } from "@playwright/test";
const within = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p.then((v) => JSON.stringify(v), (e) => `error ${String(e).slice(0, 120)}`), new Promise<string>((r) => setTimeout(() => r("NO ANSWER"), ms))]);
const chrome = () =>
  execSync(`ps -eo pid,ppid,stat,rss,cputimes,wchan:24,args | grep -E "chrome|headless" | grep -v grep | sed -E 's/--(user-data-dir|field-trial-handle|disable-[a-z-]+|enable-[a-z-]+|crashpad)[^ ]*//g' | cut -c1-230`).toString();
/** DIAG: what the browser is doing when a touch went unanswered. */
export async function dump(page: Page, label: string) {
  const say = (k: string, v: unknown) => console.log(`DIAG ${label} | ${k}: ${v}`);
  say("time", new Date().toISOString());
  say("page's state", await within(page.evaluate(() => ({ vis: document.visibilityState, now: Math.round(performance.now()), nodes: document.querySelectorAll("*").length, canvases: document.querySelectorAll("canvas").length })), 5000));
  say("page's next frame", await within(page.evaluate(() => new Promise((r) => requestAnimationFrame(r))), 8000));
  const browser = page.context().browser()!;
  say("contexts open", browser.contexts().length);
  say("a new page's next frame", await within((async () => { const c = await browser.newContext(); const p = await c.newPage(); await p.setContent("<b>hi</b>"); const t = await p.evaluate(() => new Promise((r) => requestAnimationFrame(r))); await c.close(); return t; })(), 15000));
  const cdp = await browser.newBrowserCDPSession();
  say("processes", await within(cdp.send("SystemInfo.getProcessInfo"), 5000));
  await new Promise((r) => setTimeout(r, 4000));
  say("processes 4 s later", await within(cdp.send("SystemInfo.getProcessInfo"), 5000));
  say("ps", "\n" + chrome());
  say("threads busy or waiting", "\n" + execSync(`for p in $(pgrep -f "type=(gpu-process|renderer)"); do echo "pid $p $(tr '\\0' ' ' < /proc/$p/cmdline | grep -oE 'type=[a-z-]+')"; for t in /proc/$p/task/*; do echo "$(cat $t/comm) $(cut -d' ' -f3 $t/stat 2>/dev/null) $(sudo -n cat $t/wchan 2>/dev/null)"; done | sort | uniq -c | sort -rn | head -40; done`, { shell: "/bin/bash" }).toString());
}
