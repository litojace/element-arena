/// <reference lib="webworker" />
import {
  precacheAndRoute,
  cleanupOutdatedCaches,
  matchPrecache,
} from "workbox-precaching";
import { registerRoute, NavigationRoute } from "workbox-routing";
import { clientsClaim } from "workbox-core";
import { AUDIO_CACHES } from "./sounds/audio-caches";
declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
};
// The shell the game starts with, installed ahead of time (vite.config.ts
// lists it). No API, OAuth or Socket.IO traffic is ever cached.
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
clientsClaim();

/**
 * Optional content, cached the first time it is used: scripts loaded later
 * (the Plaza, the shop preview), the raid art that is not
 * precached (splash pictures, thumbnails, portraits, illustrated arenas)
 * and the music's recordings.
 * Their file names carry a content hash, so a cached copy never goes stale;
 * keeping the scripts also lets a page opened before a deploy still load its
 * own version's worlds afterwards. Each cache keeps its newest entries.
 *
 * The paintings behind the startup curtain have a cache of their own (the
 * first rule that matches a request answers it): each start downloads the
 * next start's painting (loading-art.ts), and a long session's raid art
 * must not push it out before that start shows it.
 */
const OPTIONAL = [
  {
    cache: "arena-chunks-v1",
    test: /^\/assets\/[^/]+\.js$/,
    type: "javascript",
    max: 40,
  },
  {
    cache: "arena-startup-art-v1",
    test: /^\/assets\/startup-art-[^/]+\.webp$/,
    type: "image/",
    max: 4,
  },
  // The Lobby dens' painted pictures (lobby-dens/painted/, up to about 50
  // a den): a cache of their own, big enough for every den, so a den never
  // pushes the raid art out, nor the raid art a den.
  {
    cache: "arena-dens-v1",
    test: /^\/assets\/den-[^/]+\.webp$/,
    type: "image/",
    max: 320,
  },
  // The Plaza's painted pictures (plaza/painted/, about 200: its ground
  // and its sprites, docs/plaza-paint.md): a cache of their own too.
  {
    cache: "arena-plaza-v1",
    test: /^\/assets\/plaza-[^/]+\.webp$/,
    type: "image/",
    max: 320,
  },
  // The skill and rite tiles (skill-things/painted/, about 100): their own
  // too, so that every button has its picture offline.
  {
    cache: "arena-tiles-v1",
    test: /^\/assets\/tile-[^/]+\.webp$/,
    type: "image/",
    max: 160,
  },
  // The courts modeled in Blender (courts/painted/, seven a court at most;
  // vite.config.ts puts "court-" before their names): their own too, so that
  // a match starts at once on a court seen or fetched before.
  {
    cache: "arena-courts-v1",
    test: /^\/assets\/court-[^/]+\.webp$/,
    type: "image/",
    max: 200,
  },
  // The front door's crew (welcome-deck/painted/crew/, ten) and the sky it
  // shares with the first loading screen (three): every start shows them, so
  // the raid art must not push them out. Room for a repainted set beside the
  // last one.
  {
    cache: "arena-crew-v1",
    test: /^\/assets\/(crew-[^/]+|(sky|sea|clouds)-[\w-]{8})\.webp$/,
    type: "image/",
    max: 26,
  },
  {
    cache: "arena-art-v1",
    test: /^\/assets\/[^/]+\.webp$/,
    type: "image/",
    max: 48,
  },
  // The songs, and apart from them the recorded sounds.
  ...AUDIO_CACHES,
] as const;
async function trim(name: string, max: number) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  // Oldest first (a cache lists entries in the order they were added).
  for (const request of keys.slice(0, Math.max(0, keys.length - max)))
    await cache.delete(request);
}
for (const kind of OPTIONAL)
  registerRoute(
    ({ url, request, sameOrigin }) =>
      sameOrigin && request.method === "GET" && kind.test.test(url.pathname),
    async ({ request, event }) => {
      const cache = await caches.open(kind.cache);
      const hit = await cache.match(request);
      if (hit) return hit;
      // Offline with nothing cached: the page's own error handling applies
      // (a world shows "Try again", artwork falls back).
      const response = await fetch(request);
      if (
        response.status === 200 &&
        response.type === "basic" &&
        (response.headers.get("content-type") ?? "").includes(kind.type)
      )
        event.waitUntil(
          cache
            .put(request, response.clone())
            .then(() => trim(kind.cache, kind.max))
            .catch(() => {}),
        );
      return response;
    },
  );
self.addEventListener("activate", (event) => {
  // Optional caches from older versions of this policy.
  const current = new Set<string>(OPTIONAL.map((kind) => kind.cache));
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter(
              (name) =>
                /^arena-(chunks|art|startup-art|dens|plaza|courts|crew|music)-/.test(
                  name,
                ) && !current.has(name),
            )
            .map((name) => caches.delete(name)),
        ),
      ),
  );
});

registerRoute(
  new NavigationRoute(
    async ({ request }) => {
      try {
        return await fetch(request, { cache: "no-store" });
      } catch {
        return (await matchPrecache("/offline.html")) ?? Response.error();
      }
    },
    {
      allowlist: [/^\/$/, /^\/index\.html$/],
      denylist: [/^\/api(?:\/|$)/, /^\/socket\.io(?:\/|$)/, /^\/auth(?:\/|$)/],
    },
  ),
);
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") void self.skipWaiting();
});

/**
 * Friends' messages while you're away (the server's push.ts): the
 * notification says who, never what. A newer one from the same friend
 * replaces the last (its tag). Tapping it opens the game on that friend.
 */
interface FriendPush {
  kind?: string;
  title?: string;
  body?: string;
  tag?: string;
  friend?: { id: string; name: string };
}
self.addEventListener("push", (event) => {
  let data: FriendPush = {};
  try {
    data = (event.data?.json() as FriendPush) ?? {};
  } catch {
    /* Not ours. */
  }
  // An admin's announcement (the server's AnnouncementPush): its words, as
  // the game's banner shows them; tapping opens the game.
  if (data.kind === "announcement") {
    event.waitUntil(
      self.registration.showNotification(data.title || "TussleTails", {
        body: data.body || "",
        tag: data.tag || "announcement",
        icon: "/icons/arena-192.png",
        data: {},
      }),
    );
    return;
  }
  if (data.kind !== "friend-message" || !data.friend?.id) return;
  event.waitUntil(
    self.registration.showNotification(data.title || "TussleTails", {
      body: data.body || `New message from ${data.friend.name}`,
      tag: data.tag || `friend-${data.friend.id}`,
      icon: "/icons/arena-192.png",
      data: { friend: data.friend },
    }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const friend = (event.notification.data as FriendPush | null)?.friend;
  event.waitUntil(
    (async () => {
      const tabs = (await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      })) as WindowClient[];
      // A tab already open: bring it forward on that friend.
      const tab = tabs.find((t) => t.visibilityState === "visible") ?? tabs[0];
      if (tab) {
        await tab.focus().catch(() => {});
        if (friend) tab.postMessage({ type: "open-friend", friend });
        return;
      }
      const url = friend
        ? `/?friend=${encodeURIComponent(friend.id)}&name=${encodeURIComponent(friend.name)}`
        : "/";
      await self.clients.openWindow(url);
    })(),
  );
});
