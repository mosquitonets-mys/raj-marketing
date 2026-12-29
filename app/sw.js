const CACHE_VERSION = "rm-app-v3";
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const IMAGE_CACHE = `${CACHE_VERSION}-images`;
const PRECACHE = [
  "./apple-touch-icon.png",
  "./assets/index-C-w2YxpI.js",
  "./assets/style-DBzXwWWR.css",
  "./favicon.ico",
  "./fonts/JTUSjIg1_i6t8kCHKm459Wdhyzbi.woff2",
  "./fonts/JTUSjIg1_i6t8kCHKm459Wlhyw.woff2",
  "./fonts/pxiByp8kv8JHgFVrLDz8Z1JlFc-K.woff2",
  "./fonts/pxiByp8kv8JHgFVrLDz8Z1xlFQ.woff2",
  "./fonts/pxiByp8kv8JHgFVrLEj6Z1JlFc-K.woff2",
  "./fonts/pxiByp8kv8JHgFVrLEj6Z1xlFQ.woff2",
  "./fonts/pxiByp8kv8JHgFVrLGT9Z1JlFc-K.woff2",
  "./fonts/pxiByp8kv8JHgFVrLGT9Z1xlFQ.woff2",
  "./fonts/pxiEyp8kv8JHgFVrJJfecg.woff2",
  "./fonts/pxiEyp8kv8JHgFVrJJnecmNE.woff2",
  "./fonts.css",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512-maskable.png",
  "./icons/icon-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./media/pleated-nets.jpg",
  "./media/pleated-nets.webp",
  "./offline.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => !key.startsWith(CACHE_VERSION)).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

function isHtmlRequest(request) {
  return request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html");
}

function isImageRequest(request, url) {
  return request.destination === "image" || /\.(png|jpe?g|webp|gif|svg)$/i.test(url.pathname);
}

function isStaticAsset(url) {
  return /\.(js|css|woff2|webmanifest|json)$/i.test(url.pathname);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isHtmlRequest(request)) {
    event.respondWith(networkFirstHtml(request));
    return;
  }

  if (isImageRequest(request, url)) {
    event.respondWith(staleWhileRevalidate(request, IMAGE_CACHE));
    return;
  }

  if (isStaticAsset(url) || url.pathname.includes("/media/video/")) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
  }
});

function isAppShellNavigation(request) {
  const url = new URL(request.url);
  const scopePath = new URL(self.registration.scope).pathname;
  const shellPaths = new Set([
    scopePath,
    new URL("index.html", self.registration.scope).pathname,
    "/app/",
    "/app/index.html",
  ]);
  return shellPaths.has(url.pathname);
}

async function networkFirstHtml(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok && isAppShellNavigation(request)) cache.put("./index.html", fresh.clone());
    return fresh;
  } catch {
    return (await cache.match("./index.html")) || (await cache.match("./offline.html")) || Response.error();
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const fresh = await fetch(request);
  if (fresh && fresh.ok) cache.put(request, fresh.clone());
  return fresh;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const fetching = fetch(request)
    .then((fresh) => {
      if (fresh && fresh.ok) cache.put(request, fresh.clone());
      return fresh;
    })
    .catch(() => cached);
  return cached || fetching;
}
