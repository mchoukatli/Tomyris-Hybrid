// ===== La page vitrine (index.html, à la racine) =====

// 1. Le thème choisi dans « Plus » (clair ou sombre), comme sur les autres pages
const themeChoisi = localStorage.getItem("theme");
if (themeChoisi !== null) {
  document.documentElement.dataset.theme = themeChoisi;
}

// 2. Quelqu'un qui a déjà rempli son profil arrive directement sur son accueil
if (localStorage.getItem("parcoursTermine") === "oui") {
  location.replace("HTML/mon-parcours.html");
}

// L'application installable : on lance le service worker (seulement sur un vrai site, pas en ouvrant le fichier)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js");
}
