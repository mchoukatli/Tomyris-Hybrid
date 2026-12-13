// ===== Le format : solo, duo, relais ou adaptive (première étape du parcours) =====
const choixFormat = document.querySelectorAll('input[name="format"]');
const noteRelais = document.getElementById("format-relais");

// Si le format est déjà connu, on le recoche
const formatDejaChoisi = localStorage.getItem("format");
for (const choix of choixFormat) {
  if (choix.value === formatDejaChoisi) choix.checked = true;
  // Le relais n'est pas encore complètement adapté : on le dit
  choix.addEventListener("change", function () {
    noteRelais.hidden = choix.value !== "relais";
  });
}
noteRelais.hidden = formatDejaChoisi !== "relais";

document.getElementById("format-suite").addEventListener("click", function () {
  const choisi = document.querySelector('input[name="format"]:checked');
  if (choisi === null) {
    document.getElementById("format-message").textContent = t("formatPage.erreur", "Choisis ton format pour continuer.");
    return;
  }
  // Un nouveau format : l'ancienne division ne va peut-être plus avec
  if (choisi.value !== formatDejaChoisi) {
    localStorage.removeItem("division");
  }
  localStorage.setItem("format", choisi.value);
  window.location.href = "questionnaire.html";
});
