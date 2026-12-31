// ===== La page « Mon matériel » =====
// Les choix de chaque station sont dans options-materiel.js

// 1. Les questions : les stations de la course, puis la musculation
const questions = Object.keys(stationsMateriel).map(function (id) {
  const station = stationsMateriel[id];
  return { id: id, nom: station.nom, question: station.question, choix: station.choix };
});
questions.push({
  id: "muscu",
  nom: t("materiel.muscu", "Musculation"),
  question: t("materiel.qMuscu", "As-tu accès à une salle de musculation complète ?"),
  choix: materielMuscu
});

document.getElementById("questions-materiel").innerHTML = questions.map(function (q) {
  let html = '<fieldset class="question"><legend>' + q.nom + "</legend><p>" + q.question + "</p>";
  html += '<label><input type="radio" name="' + q.id + '" value="oui"> ' + t("commun.oui", "Oui") + "</label>";
  html += '<label><input type="radio" name="' + q.id + '" value="non"> ' + t("commun.non", "Non") + "</label>";
  html += '<div id="' + q.id + '-choix" class="choix-materiel" role="group" aria-label="' + q.nom + '" hidden><p>' + (q.id === "muscu"
    ? t("materiel.ceQueTuAs", "Qu'est-ce que tu as ? Plusieurs réponses possibles.")
    : t("materiel.remplacerPar", "Qu'est-ce que tu as à la place ? Plusieurs réponses possibles.")) + "</p>";
  html += q.choix.map(function (c) {
    return '<label><input type="checkbox" name="' + q.id + '-remplacant" value="' + c[0] + '"> ' + c[1] + "</label>";
  }).join("");
  return html + '<p class="modifier">' + t("materiel.rien", "Rien de tout ça ? Ne coche rien : tu auras un exercice sans matériel.") + "</p></div></fieldset>";
}).join("");

// 2. « Non » ouvre la liste des remplaçants
for (const q of questions) {
  for (const bouton of document.querySelectorAll('input[name="' + q.id + '"]')) {
    bouton.addEventListener("change", function () {
      document.getElementById(q.id + "-choix").hidden = bouton.value === "oui";
    });
  }
}

// Si le matériel est déjà enregistré, on coche les réponses
const materielEnregistre = JSON.parse(localStorage.getItem("materiel"));
if (materielEnregistre !== null) {
  for (const q of questions) {
    if (materielEnregistre[q.id] === undefined) continue;
    const choix = choixMateriel(q.id);
    document.querySelector('input[name="' + q.id + '"][value="' + (choix === "officiel" ? "oui" : "non") + '"]').checked = true;
    if (choix === "officiel") continue;
    document.getElementById(q.id + "-choix").hidden = false;
    for (const c of document.querySelectorAll('input[name="' + q.id + '-remplacant"]')) c.checked = choix.includes(c.value);
  }
}

// 3. Enregistrer le matériel
document.getElementById("enregistrer-materiel").addEventListener("click", function () {
  const materiel = {};

  for (const { id } of questions) {
    const reponse = document.querySelector('input[name="' + id + '"]:checked');

    if (reponse === null) {
      document.getElementById("message").textContent = t("commun.repondsTout", "Réponds à toutes les questions !");
      return;
    }

    if (reponse.value === "oui") {
      materiel[id] = "officiel";
    } else {
      const coches = Array.from(document.querySelectorAll('input[name="' + id + '-remplacant"]:checked'), function (c) { return c.value; });
      materiel[id] = coches.length === 0 ? "aucune" : coches;
    }
  }

  localStorage.setItem("materiel", JSON.stringify(materiel));

  // Premier passage en relais : il reste l'étape « Mes parties »
  if (!parcoursTermine && localStorage.getItem("format") === "relais") {
    window.location.href = "parties.html";
    return;
  }

  // Premier passage : le parcours est fini, direction l'accueil. Sinon, retour à « Plus ».
  const destination = parcoursTermine ? "plus.html" : "mon-parcours.html";
  localStorage.setItem("parcoursTermine", "oui");
  window.location.href = destination;
});
