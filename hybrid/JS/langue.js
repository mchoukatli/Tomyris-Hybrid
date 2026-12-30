// ===== Les langues de l'application =====
// Le français est écrit directement dans le HTML et dans le code : c'est la langue de référence.
// Chaque autre langue a son fichier dans JS/langues/ (par exemple en.js), avec les mêmes clés.

const languesDisponibles = { fr: "Français", en: "English" };
const langueEnregistree = localStorage.getItem("langue");

// Sans choix enregistré : la langue du téléphone si on la connaît, sinon l'anglais
const langueTelephone = navigator.language.slice(0, 2);
let langue = "en";
if (languesDisponibles[langueEnregistree] !== undefined) {
  langue = langueEnregistree;
} else if (languesDisponibles[langueTelephone] !== undefined) {
  langue = langueTelephone;
}
document.documentElement.lang = langue;

// Donne un texte dans la langue choisie.
// Exemple : t("menu.planning", "Planning") -> "Planning" en français, "Plan" en anglais.
// Les {mots} entre accolades sont remplacés : t("cle", "Semaine {n}", { n: 3 }) -> "Semaine 3"
function t(cle, francais, valeurs) {
  let texte = francais;
  if (langue !== "fr" && typeof traductions !== "undefined" &&
      traductions[langue] !== undefined && traductions[langue][cle] !== undefined) {
    texte = traductions[langue][cle];
  }
  if (valeurs !== undefined) {
    for (const nom in valeurs) {
      texte = texte.split("{" + nom + "}").join(valeurs[nom]);
    }
  }
  return texte;
}

// La langue des dates : "lundi 3 mai" ou "Monday 3 May"
const localeDates = langue === "fr" ? "fr-FR" : "en-GB";

// "duo" + "Mixte" -> "Duo – Mixte" ou "Doubles – Mixed" (ce qui est enregistré reste en français)
function nomCategorie(format, division) {
  const formatAffiche = format.charAt(0).toUpperCase() + format.slice(1);
  let nom = t("format." + format, formatAffiche) + " – " + t("division." + division, division);
  // En Adaptive, on ajoute la division : "Adaptive – Femmes · Membre inférieur – déficit mineur"
  const codeAdaptive = localStorage.getItem("adaptiveDivision");
  if (format === "adaptive" && codeAdaptive !== null) {
    nom += " · " + nomDivisionAdaptive(codeAdaptive);
  }
  return nom;
}

// ===== Les 13 divisions Adaptive (règlement officiel 2026-2027) =====
// Le code est enregistré dans localStorage "adaptiveDivision" ; le nom s'affiche dans la langue choisie
const divisionsAdaptive = [
  { code: "mi-majeur", nom: "Membre inférieur – déficit majeur" },
  { code: "mi-mineur", nom: "Membre inférieur – déficit mineur" },
  { code: "ms-majeur", nom: "Membre supérieur – déficit majeur" },
  { code: "ms-mineur", nom: "Membre supérieur – déficit mineur" },
  { code: "petite-stature", nom: "Petite stature" },
  { code: "vision", nom: "Déficience visuelle" },
  { code: "audition", nom: "Sourd ou malentendant" },
  { code: "neuro-majeur", nom: "Neurologique – majeur" },
  { code: "neuro-modere", nom: "Neurologique – modéré" },
  { code: "neuro-mineur", nom: "Neurologique – mineur" },
  { code: "assis-hanche", nom: "Assis – avec fonction de la hanche" },
  { code: "assis-sans-hanche", nom: "Assis – sans fonction de la hanche" },
  { code: "assis-sans-tronc", nom: "Assis – sans fonction du tronc" }
];

function nomDivisionAdaptive(code) {
  const division = divisionsAdaptive.find(function (d) { return d.code === code; });
  return division === undefined ? "" : t("adaptive." + code, division.nom);
}

// "Confirmé" -> "Intermediate" en anglais
function nomNiveau(niveau) {
  const cles = { "Débutant": "niveau.debutant", "Confirmé": "niveau.confirme", "Pro": "niveau.pro" };
  return cles[niveau] !== undefined ? t(cles[niveau], niveau) : niveau;
}

// Traduit tous les éléments du HTML qui portent un attribut data-t="cle"
if (langue !== "fr") {
  for (const element of document.querySelectorAll("[data-t]")) {
    element.innerHTML = t(element.dataset.t, element.innerHTML);
  }
}

// Les étiquettes lues par les lecteurs d'écran (VoiceOver, TalkBack) : data-aria="cle" + aria-label en français
for (const element of document.querySelectorAll("[data-aria]")) {
  element.setAttribute("aria-label", t(element.dataset.aria, element.getAttribute("aria-label")));
}

// Le petit choix FR / EN en haut de l'écran, tant que le profil n'est pas rempli
// (sur la vitrine et pendant le parcours de départ). Ensuite, il est dans « Plus ».
if (localStorage.getItem("parcoursTermine") !== "oui") {
  const zone = document.querySelector("main");
  if (zone !== null) {
    const choix = document.createElement("div");
    choix.className = "choix-langue";
    for (const code in languesDisponibles) {
      const lien = document.createElement("a");
      lien.href = "#";
      lien.textContent = code.toUpperCase();
      lien.title = languesDisponibles[code];
      if (code === langue) {
        lien.className = "actif";
      }
      lien.addEventListener("click", function (evenement) {
        evenement.preventDefault();
        localStorage.setItem("langue", code);
        location.reload();
      });
      choix.appendChild(lien);
    }
    zone.prepend(choix);
  }
}
