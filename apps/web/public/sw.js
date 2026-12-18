const VERSION = "repwise-v1";
const SHELL_CACHE = `${VERSION}-shell`;
const PAGE_CACHE = `${VERSION}-pages`;
const ASSET_CACHE = `${VERSION}-assets`;
const PRIVATE_CACHE = `${VERSION}-private`;
const PREFIX = "repwise-";
const SHELL_PAGES = ["/", "/login", "/register", "/dashboard", "/workouts", "/exercises", "/metrics", "/programs", "/onboarding"];
const SHELL_ASSETS = ["/offline.html", "/manifest.webmanifest", "/pwa-icon-192.png", "/pwa-icon-512.png"];

function isHtml(response) {
  return response.ok && response.headers.get("content-type")?.includes("text/html");
}

async function cachePageAndAssets(path) {
  const response = await fetch(path, { cache: "reload" });
  if (!isHtml(response)) return;
  const cache = await caches.open(SHELL_CACHE);
  await cache.put(path, response.clone());
  const html = await response.text();
  const assets = [...html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)]
    .map((match) => match[1].replaceAll("&amp;", "&"))
    .filter((url) => url.startsWith("/_next/static/"));
  const assetCache = await caches.open(ASSET_CACHE);
  await Promise.allSettled([...new Set(assets)].map(async (url) => {
    const asset = await fetch(url);
    if (asset.ok) await assetCache.put(url, asset);
  }));
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.allSettled(SHELL_ASSETS.map(async (url) => {
      const response = await fetch(url);
      if (response.ok) await cache.put(url, response);
    }));
    await Promise.allSettled(SHELL_PAGES.map(cachePageAndAssets));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL_CACHE, PAGE_CACHE, ASSET_CACHE, PRIVATE_CACHE]);
    await Promise.all((await caches.keys())
      .filter((name) => name.startsWith(PREFIX) && !keep.has(name))
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

function userIdFromRequest(request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).sub ?? null;
  } catch {
    return null;
  }
}

async function cachedPrivateGet(request) {
  const userId = userIdFromRequest(request);
  if (!userId) return fetch(request);
  const key = new URL(request.url);
  key.searchParams.set("__repwise_user", userId);
  const cache = await caches.open(PRIVATE_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok && response.type !== "opaque") {
      await cache.put(key.href, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(key.href);
    if (cached) return cached;
    throw error;
  }
}

async function cachedPage(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    return await cache.match(request)
      ?? await (await caches.open(SHELL_CACHE)).match(new URL(request.url).pathname)
      ?? await (await caches.open(SHELL_CACHE)).match("/offline.html")
      ?? Response.error();
  }
}

async function cachedAsset(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.type !== "opaque") await cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    if (request.headers.has("authorization")) event.respondWith(cachedPrivateGet(request));
    return;
  }
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return;
  if (request.mode === "navigate" || request.headers.get("rsc") === "1" || url.searchParams.has("_rsc")) {
    event.respondWith(cachedPage(request));
    return;
  }
  event.respondWith(cachedAsset(request));
});

self.addEventListener("message", (event) => {
  if (event.data === "CLEAR_PRIVATE_CACHE") {
    event.waitUntil(caches.delete(PRIVATE_CACHE));
  }
});
