const niveau = localStorage.getItem("niveau");
const zone = document.getElementById("niveau-obtenu");
const texte = document.getElementById("niveau-texte");

// Ce que chaque niveau change dans l'application
const explications = {
  "Débutant": t("resultat.expDebutant", "Ton planning commencera par une longue phase de base : endurance, technique des stations et renforcement, avant d'aller vers l'intensité."),
  "Confirmé": t("resultat.expConfirme", "Ton planning garde une courte base, puis passe vite à la construction et au travail spécifique Hyrox."),
  "Pro": t("resultat.expPro", "Ton planning va directement à la construction et à l'intensité, avec des séances plus chargées.")
};

// Le nom du niveau affiché (le niveau enregistré, lui, reste toujours en français)
const nomsNiveaux = {
  "Débutant": t("niveau.debutant", "Débutant"),
  "Confirmé": t("niveau.confirme", "Confirmé"),
  "Pro": t("niveau.pro", "Pro")
};

if (niveau === null) {
  zone.textContent = "?";
  texte.textContent = t("resultat.fairQuestionnaire", "Fais d'abord le questionnaire.");
} else {
  zone.textContent = nomsNiveaux[niveau];
  texte.textContent = explications[niveau];
}

// Après avoir refait le questionnaire, on revient simplement à « Plus »
if (parcoursTermine) {
  const suite = document.getElementById("niveau-suite");
  suite.href = "plus.html";
  suite.textContent = t("commun.termine", "Terminé");
}
