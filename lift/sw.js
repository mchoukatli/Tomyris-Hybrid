// ===== Le service worker : l'application fonctionne même sans réseau =====
// Au premier passage, il met tous les fichiers de l'application de côté (dans le « cache »).
// Ensuite, chaque page s'ouvre tout de suite depuis le cache, et se met à jour en arrière-plan.

// À CHANGER à chaque nouvelle version mise en ligne (v2, v3…), pour que les téléphones récupèrent tout
const VERSION = "v2";
const CACHE = "lift-" + VERSION;

// Tous les fichiers de l'application. Un nouveau fichier ? Ajoute-le ici.
const FICHIERS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./CSS/lift.css",
  "./CSS/style.css",
  "./FONTS/fraunces-600.woff2",
  "./HTML/a-propos.html",
  "./HTML/creer.html",
  "./HTML/plus.html",
  "./HTML/seance.html",
  "./HTML/suivi.html",
  "./JS/accueil.js",
  "./JS/catalogue.js",
  "./JS/commun.js",
  "./JS/conseil.js",
  "./JS/creer.js",
  "./JS/langue.js",
  "./JS/langues/en.js",
  "./JS/plus.js",
  "./JS/repos.js",
  "./JS/seance.js",
  "./JS/seances.js",
  "./JS/suivi.js",
  "./IMG/icone-32.png",
  "./IMG/icone-180.png",
  "./IMG/icone-192.png",
  "./IMG/icone-512.png",
  "./IMG/icone-android-512.png"
];

// 1. L'installation : on met tous les fichiers de côté
self.addEventListener("install", function (evenement) {
  evenement.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(FICHIERS);
    })
  );
  self.skipWaiting();
});

// 2. L'activation : on supprime les caches des anciennes versions
self.addEventListener("activate", function (evenement) {
  evenement.waitUntil(
    caches.keys().then(function (noms) {
      return Promise.all(noms
        .filter(function (nom) { return nom.startsWith("lift-") && nom !== CACHE; })
        .map(function (nom) { return caches.delete(nom); }));
    })
  );
  self.clients.claim();
});

// 3. Chaque demande de fichier : d'abord le cache (rapide, marche hors connexion),
//    et en même temps on va chercher la dernière version sur internet pour la prochaine fois
self.addEventListener("fetch", function (evenement) {
  const demande = evenement.request;
  if (demande.method !== "GET" || new URL(demande.url).origin !== self.location.origin) {
    return;
  }
  evenement.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(demande, { ignoreSearch: true }).then(function (enCache) {
        const depuisInternet = fetch(demande).then(function (reponse) {
          if (reponse.ok) cache.put(demande, reponse.clone());
          return reponse;
        }).catch(function () {
          return enCache;
        });
        return enCache || depuisInternet;
      });
    })
  );
});