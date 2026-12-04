self.addEventListener("install", function(e) {
  e.waitUntil(
    caches.open("tictac-v1").then(function(cache) {
      return cache.addAll(["/tictactoe/", "/tictactoe/index.html", "/tictactoe/game.js"]);
    })
  );
});

self.addEventListener("fetch", function(e) {
  e.respondWith(
    caches.match(e.request).then(function(res) {
      return res || fetch(e.request);
    })
  );
});
