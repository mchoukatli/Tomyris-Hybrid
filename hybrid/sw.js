// ===== Le service worker : l'application fonctionne même sans réseau =====
// Au premier passage, il met tous les fichiers de l'application de côté (dans le « cache »).
// Ensuite, chaque page s'ouvre tout de suite depuis le cache, et se met à jour en arrière-plan.

// À CHANGER à chaque nouvelle version mise en ligne (v2, v3…), pour que les téléphones récupèrent tout
const VERSION = "v12";
const CACHE = "hybrid-" + VERSION;

// Tous les fichiers de l'application. Un nouveau fichier ? Ajoute-le ici.
const FICHIERS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./HTML/accueil.html",
  "./HTML/categorie.html",
  "./HTML/format.html",
  "./HTML/parties.html",
  "./HTML/relais.html",
  "./HTML/materiels.html",
  "./HTML/mes-temps.html",
  "./HTML/mon-parcours.html",
  "./HTML/plan.html",
  "./HTML/planning.html",
  "./HTML/plus.html",
  "./HTML/poids.html",
  "./HTML/questionnaire.html",
  "./HTML/regles.html",
  "./HTML/a-propos.html",
  "./HTML/minuteur.html",
  "./HTML/allures.html",
  "./HTML/semaine-course.html",
  "./HTML/repartiteur.html",
  "./HTML/resultat.html",
  "./HTML/simulation.html",
  "./HTML/suivi.html",
  "./HTML/toutes-charges.html",
  "./HTML/mentions-legales.html",
  "./HTML/confidentialite.html",
  "./CSS/style.css",
  "./FONTS/fraunces-600.woff2",
  "./JS/calcul-planning.js",
  "./JS/categorie.js",
  "./JS/commun.js",
  "./JS/courses.js",
  "./JS/format.js",
  "./JS/muscu-materiel.js",
  "./JS/options-materiel.js",
  "./JS/parties.js",
  "./JS/relais.js",
  "./JS/langue.js",
  "./JS/materiels.js",
  "./JS/mes-temps.js",
  "./JS/mon-parcours.js",
  "./JS/plan.js",
  "./JS/planning.js",
  "./JS/poids.js",
  "./JS/questionnaire.js",
  "./JS/repartiteur.js",
  "./JS/resultat.js",
  "./JS/seances.js",
  "./JS/simulation.js",
  "./JS/minuteur.js",
  "./JS/allures.js",
  "./JS/semaine-course.js",
  "./JS/sauvegarde.js",
  "./JS/suivi.js",
  "./JS/vitrine.js",
  "./JS/langues/en.js",
  "./IMG/icone-180.png",
  "./IMG/icone-192.png",
  "./IMG/icone-32.png",
  "./IMG/icone-512.png",
  "./IMG/icone-android-512.png",
  "./IMG/logo.svg"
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
        .filter(function (nom) { return nom.startsWith("hybrid-") && nom !== CACHE; })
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