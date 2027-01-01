/* 오프라인 캐시. 앱 파일을 고치면 VERSION 숫자를 올려야 휴대폰에 새 버전이 반영됩니다. */
const VERSION = "toeic-daily-v2.5.0";
const FILES = ["./", "index.html", "styles.css", "jua-sub.woff2", "gram.js", "p5o.js", "p5a.js", "p5b.js", "p5c.js", "p5v.js", "p5h.js", "err.js", "p6.js", "p6b.js", "p7.js", "p7b.js", "p7c.js", "p7h.js", "words.js", "extra.js", "app.js",
  "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      const net = fetch(e.request).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
