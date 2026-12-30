// ===== Ménage : retire l'ancien service worker de Hybrid =====
self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (evenement) {
  evenement.waitUntil(
    caches.keys().then(function (noms) {
      return Promise.all(noms
        .filter(function (nom) { return nom.startsWith("tomyris-v"); })
        .map(function (nom) { return caches.delete(nom); }));
    }).then(function () {
      return self.registration.unregister();
    })
  );
});