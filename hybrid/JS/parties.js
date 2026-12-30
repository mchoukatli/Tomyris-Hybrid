// ===== Relais : choisir mes 2 parties parmi les 8 =====
const casesParties = document.querySelectorAll('input[name="partie"]');
const casePlusTard = document.getElementById("parties-plus-tard");

// Le nom de chaque partie, dans la langue choisie
for (const caseP of casesParties) {
  caseP.nextElementSibling.textContent = nomPartie(Number(caseP.value));
}

// Les parties déjà choisies
const dejaChoisies = JSON.parse(localStorage.getItem("mesParties"));
if (dejaChoisies !== null) {
  for (const caseP of casesParties) {
    caseP.checked = dejaChoisies.includes(Number(caseP.value));
  }
  casePlusTard.checked = dejaChoisies.length === 0;
}

// « Pas encore décidé » : on décoche les parties, et inversement
casePlusTard.addEventListener("change", function () {
  if (casePlusTard.checked) {
    for (const caseP of casesParties) caseP.checked = false;
  }
});
for (const caseP of casesParties) {
  caseP.addEventListener("change", function () {
    if (caseP.checked) casePlusTard.checked = false;
  });
}

document.getElementById("parties-enregistrer").addEventListener("click", function () {
  const choisies = [];
  for (const caseP of casesParties) {
    if (caseP.checked) choisies.push(Number(caseP.value));
  }
  if (!casePlusTard.checked && choisies.length !== 2) {
    document.getElementById("parties-message").textContent = t("partiesPage.erreur", "Choisis exactement 2 parties, ou coche « pas encore décidé ».");
    return;
  }
  localStorage.setItem("mesParties", JSON.stringify(choisies));

  // Premier passage : c'était la dernière étape du parcours
  const destination = parcoursTermine ? "plus.html" : "mon-parcours.html";
  localStorage.setItem("parcoursTermine", "oui");
  window.location.href = destination;
});
