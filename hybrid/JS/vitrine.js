// ===== La page vitrine (index.html, à la racine) =====

// 1. Le thème choisi dans « Plus » (clair ou sombre), comme sur les autres pages
const themeChoisi = localStorage.getItem("theme");
if (themeChoisi !== null) {
  document.documentElement.dataset.theme = themeChoisi;
}

// 2. L'écran de démarrage : affiché 2 secondes à l'ouverture, une seule fois par visite
const ecranDemarrage = document.getElementById("demarrage");
const demarrageDejaVu = sessionStorage.getItem("demarrageVu") === "oui";
sessionStorage.setItem("demarrageVu", "oui");

// Après l'écran de démarrage : quelqu'un qui a déjà rempli son profil arrive directement sur son accueil,
// les autres voient la vitrine apparaître en fondu
function apresDemarrage() {
  if (localStorage.getItem("parcoursTermine") === "oui") {
    location.replace("HTML/mon-parcours.html");
  } else {
    ecranDemarrage.classList.add("fini");
    setTimeout(function () {
      ecranDemarrage.hidden = true;
    }, 400);
  }
}

if (demarrageDejaVu) {
  ecranDemarrage.hidden = true;
  apresDemarrage();
} else {
  setTimeout(apresDemarrage, 2000);
}

// L'application installable : on lance le service worker (seulement sur un vrai site, pas en ouvrant le fichier)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js");
}
