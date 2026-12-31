// ===== Les langues de l'application =====
// Le français est écrit directement dans le HTML et dans le code : c'est la langue de référence.
// L'anglais est dans JS/langues/en.js, avec les mêmes clés.
const languesDisponibles = ["fr", "en"];
const langueEnregistree = localStorage.getItem("lift-langue");
const langueTelephone = navigator.language.slice(0, 2);
let langue = "en";
if (languesDisponibles.includes(langueEnregistree)) {
  langue = langueEnregistree;
} else if (languesDisponibles.includes(langueTelephone)) {
  langue = langueTelephone;
}
document.documentElement.lang = langue;
const localeDates = langue === "fr" ? "fr-FR" : "en-GB";

// t("menu.suivi", "Suivi") -> "Suivi" en français, "Progress" en anglais
// Les {mots} entre accolades sont remplacés : t("cle", "{n} séries", { n: 3 }) -> "3 séries"
function t(cle, francais, valeurs) {
  let texte = francais;
  if (langue !== "fr" && traductions[langue][cle] !== undefined) {
    texte = traductions[langue][cle];
  }
  for (const nom in valeurs) {
    texte = texte.split("{" + nom + "}").join(valeurs[nom]);
  }
  return texte;
}

// Traduit tous les éléments du HTML qui portent un attribut data-t="cle"
if (langue !== "fr") {
  for (const element of document.querySelectorAll("[data-t]")) {
    element.innerHTML = t(element.dataset.t, element.innerHTML);
  }
}
