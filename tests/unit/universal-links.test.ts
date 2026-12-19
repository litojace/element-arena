import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AUTH_RETURNS } from "../../apps/client/src/auth-paths";

/**
 * Email links open the iPhone app (Universal Links, docs/ios-app.md): the
 * site lists the app for the links' addresses, the app claims the site,
 * and both name the same host, app and steps.
 */
const root = join(__dirname, "../..");
const read = (path: string) => readFileSync(join(root, path), "utf8");
const aasa = JSON.parse(
  read("apps/client/public/.well-known/apple-app-site-association"),
) as {
  applinks: {
    details: {
      appIDs: string[];
      components: { "/": string; "?": Record<string, string> }[];
    }[];
  };
};
const appId = /appId: "([^"]+)"/.exec(
  read("apps/client/capacitor.config.ts"),
)![1];
const site = /key: VITE_SITE_URL\s+value: (\S+)/.exec(read("render.yaml"))![1];

describe("Universal Links", () => {
  it("lists the app by its Team ID and bundle ID", () => {
    const [details] = aasa.applinks.details;
    expect(details.appIDs).toHaveLength(1);
    // A Team ID is 10 capitals or digits (Apple Developer → Membership).
    expect(details.appIDs[0]).toMatch(/^[A-Z0-9]{10}\./);
    expect(details.appIDs[0].split(".").slice(1).join(".")).toBe(appId);
  });

  it("opens the app for each email link, and nothing else", () => {
    const kinds = aasa.applinks.details[0].components.map((c) => {
      expect(c["/"]).toBe("/");
      expect(Object.keys(c["?"])).toEqual(["auth"]);
      return c["?"].auth;
    });
    // Apple's sign-in on the web comes back to the browser that asked.
    const emailKinds = AUTH_RETURNS.filter((k) => k !== "auth-callback");
    expect([...kinds].sort()).toEqual([...emailKinds].sort());
  });

  it("is claimed by the app for the site the emails link to", () => {
    const entitlements = read("apps/client/ios/App/App/App.entitlements");
    expect(entitlements).toContain(
      "<key>com.apple.developer.associated-domains</key>",
    );
    expect(entitlements).toContain(`applinks:${new URL(site).host}`);
    // The emails link to {{ .SiteURL }}: Supabase's Site URL, the same host.
    for (const file of ["confirm-signup", "reset-password", "change-email"])
      expect(read(`supabase/templates/${file}.html`)).toContain(
        'href="{{ .SiteURL }}/?auth=',
      );
  });
});
