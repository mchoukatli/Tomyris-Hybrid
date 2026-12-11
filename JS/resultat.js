const niveau = localStorage.getItem("niveau");
const zone = document.getElementById("niveau-obtenu");
const texte = document.getElementById("niveau-texte");

// Ce que chaque niveau change dans l'application
const explications = {
  "Débutant": "Ton planning commencera par une longue phase de base : endurance, technique des stations et renforcement, avant d'aller vers l'intensité.",
  "Confirmé": "Ton planning garde une courte base, puis passe vite à la construction et au travail spécifique Hyrox.",
  "Pro": "Ton planning va directement à la construction et à l'intensité, avec des séances plus chargées."
};

if (niveau === null) {
  zone.textContent = "?";
  texte.textContent = "Fais d'abord le questionnaire.";
} else {
  zone.textContent = niveau;
  texte.textContent = explications[niveau];
}

// Après avoir refait le questionnaire, on revient simplement à « Plus »
if (parcoursTermine) {
  const suite = document.getElementById("niveau-suite");
  suite.href = "plus.html";
  suite.textContent = "Terminé";
}
