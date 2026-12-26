/* ConceptLens service worker - offline-first cache for the static app. */
"use strict";

// Bump this version string whenever any cached file changes, so old caches are replaced.
var CACHE_NAME = "conceptlens-v1.0.1";
var ASSETS = [
  "./",
  "index.html",
  "css/styles.css",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "js/content-maths-a.js",
  "js/content-maths-b.js",
  "js/content-science-a.js",
  "js/content-science-b.js",
  "js/topics-maths.js",
  "js/topics-science.js",
  "js/strings.js",
  "js/conceptmap.js",
  "js/diagnose.js",
  "js/store.js",
  "js/inference.js",
  "js/app-core.js",
  "js/app-quiz.js",
  "js/model.json"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.mode === "navigate") {
          return caches.match("index.html").then(function (fallback) {
            return fallback || new Response("<h1>Offline</h1><p>ConceptLens has not been cached yet. Open it once while online.</p>", {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" }
            });
          });
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      });
    })
  );
});
