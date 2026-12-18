// ===== Relais : qui fait quelles parties, selon les points forts de chacun =====
// localStorage "planRelais" = { noms: [4 prénoms], notes: [8 parties][4 coéquipiers], moi: 0 à 3, repartition: [8 numéros de coéquipier] }
const planEnregistre = JSON.parse(localStorage.getItem("planRelais")) || {};
const noms = planEnregistre.noms || [1, 2, 3, 4].map(function (n) { return t("relaisPage.coequipier", "Coéquipier {n}", { n: n }); });
const notes = planEnregistre.notes || [0, 1, 2, 3, 4, 5, 6, 7].map(function () { return [2, 2, 2, 2]; });

// 1. Les prénoms des 4 coéquipiers
const zoneNoms = document.getElementById("relais-noms");
const menuMoi = document.getElementById("relais-moi");
for (let p = 0; p < 4; p++) {
  zoneNoms.insertAdjacentHTML("beforeend", '<label>' + t("relaisPage.prenom", "Prénom {n}", { n: p + 1 }) + '<input type="text" class="relais-nom" value="' + noms[p].replace(/"/g, "&quot;") + '"></label>');
}
function remplirMoi() {
  const choixMoi = menuMoi.value === "" ? (planEnregistre.moi || 0) : Number(menuMoi.value);
  menuMoi.innerHTML = "";
  document.querySelectorAll(".relais-nom").forEach(function (champ, p) {
    menuMoi.innerHTML += '<option value="' + p + '">' + (champ.value || "?").replace(/</g, "&lt;") + "</option>";
  });
  menuMoi.value = choixMoi;
}
remplirMoi();
document.querySelectorAll(".relais-nom").forEach(function (champ) {
  champ.addEventListener("input", function () {
    remplirMoi();
    remplirEntete();
  });
});

// 2. Le tableau des notes : une ligne par partie, une colonne par coéquipier
const tableNotes = document.getElementById("relais-notes");
function remplirEntete() {
  let entete = "<tr><th></th>";
  document.querySelectorAll(".relais-nom").forEach(function (champ) {
    entete += "<th>" + (champ.value || "?").replace(/</g, "&lt;") + "</th>";
  });
  tableNotes.rows[0].innerHTML = entete + "</tr>";
}
let lignesNotes = "<tr></tr>";
for (let partie = 0; partie < 8; partie++) {
  // Libellé court pour tenir sur un téléphone : "2 · Sled push"
  lignesNotes += "<tr><td>" + (partie + 1) + " · " + stationsRepere[partie].nom + "</td>";
  for (let p = 0; p < 4; p++) {
    const etiquetteNote = t("relaisPage.noteAria", "Note de {nom} pour la partie {n}", { nom: noms[p], n: partie + 1 }).replace(/"/g, "&quot;");
    lignesNotes += '<td><select class="relais-note" aria-label="' + etiquetteNote + '" data-partie="' + partie + '" data-personne="' + p + '">';
    for (const note of [1, 2, 3]) {
      lignesNotes += '<option value="' + note + '"' + (notes[partie][p] === note ? " selected" : "") + ">" + note + "</option>";
    }
    lignesNotes += "</select></td>";
  }
  lignesNotes += "</tr>";
}
tableNotes.innerHTML = lignesNotes;
remplirEntete();

// 3. Le calcul : on essaie toutes les répartitions possibles (2 520) et on garde la meilleure
function meilleureRepartition(notesLues) {
  let meilleure = null;
  let meilleurScore = -Infinity;
  const repartition = [];
  const compte = [0, 0, 0, 0];

  function essayer(partie, score) {
    if (partie === 8) {
      if (score > meilleurScore) {
        meilleurScore = score;
        meilleure = repartition.slice();
      }
      return;
    }
    for (let p = 0; p < 4; p++) {
      if (compte[p] === 2) continue;
      // Deux parties à la suite pour la même personne : un petit malus (c'est permis, mais fatigant)
      const malus = (partie > 0 && repartition[partie - 1] === p) ? 0.5 : 0;
      repartition[partie] = p;
      compte[p]++;
      essayer(partie + 1, score + notesLues[partie][p] - malus);
      compte[p]--;
    }
  }
  essayer(0, 0);
  return meilleure;
}

document.getElementById("relais-calculer").addEventListener("click", function () {
  const nomsLus = [];
  document.querySelectorAll(".relais-nom").forEach(function (champ, p) {
    nomsLus.push(champ.value.trim() || t("relaisPage.coequipier", "Coéquipier {n}", { n: p + 1 }));
  });
  const notesLues = [0, 1, 2, 3, 4, 5, 6, 7].map(function () { return [2, 2, 2, 2]; });
  document.querySelectorAll(".relais-note").forEach(function (menu) {
    notesLues[Number(menu.dataset.partie)][Number(menu.dataset.personne)] = Number(menu.value);
  });
  const repartition = meilleureRepartition(notesLues);
  const moi = Number(menuMoi.value);

  let html = '<div class="station"><h2>' + t("relaisPage.repartition", "La répartition proposée") + '</h2><ul class="chiffres">';
  for (let partie = 0; partie < 8; partie++) {
    const estMoi = repartition[partie] === moi;
    html += "<li><span>" + nomPartie(partie) + "</span><strong" + (estMoi ? ' class="gain"' : "") + ">" +
      nomsLus[repartition[partie]].replace(/</g, "&lt;") + "</strong></li>";
  }
  html += "</ul>";
  html += '<p class="modifier">' + t("relaisPage.discutez", "Une proposition, pas une obligation : discutez-en en équipe. Tes parties sont en vert.") + "</p></div>";
  html += '<button id="relais-garder">' + t("relaisPage.garder", "Garder mes parties") + "</button>";
  html += '<a href="simulation.html?equipe=1" class="bouton secondaire">' + t("relaisPage.chronoEquipe", "Lancer le chrono d'équipe") + "</a>";
  document.getElementById("relais-resultat").innerHTML = html;

  // On retient l'équipe, les notes et la répartition, pour la prochaine fois
  localStorage.setItem("planRelais", JSON.stringify({ noms: nomsLus, notes: notesLues, moi: moi, repartition: repartition }));

  document.getElementById("relais-garder").addEventListener("click", function () {
    const mesParties = [];
    for (let partie = 0; partie < 8; partie++) {
      if (repartition[partie] === moi) mesParties.push(partie);
    }
    localStorage.setItem("mesParties", JSON.stringify(mesParties));
    window.location.href = "mon-parcours.html";
  });
});

// ===== Les chronos d'équipe déjà faits (simulation.html?equipe=1), du plus récent au plus ancien =====
const chronosEquipe = JSON.parse(localStorage.getItem("simulationsEquipe")) || [];
if (chronosEquipe.length > 0) {
  let lignes = "";
  for (let i = chronosEquipe.length - 1; i >= 0; i--) {
    const chrono = chronosEquipe[i];
    let ecart = "";
    if (i > 0) {
      const difference = chrono.total - chronosEquipe[i - 1].total;
      ecart = ' <span class="' + (difference < 0 ? "gain" : "perte") + '">' + (difference < 0 ? "−" : "+") + formaterDuree(Math.abs(difference)) + "</span>";
    }
    const date = new Date(chrono.date + "T00:00:00").toLocaleDateString(localeDates, { day: "numeric", month: "long" });
    lignes += "<li><span>" + date + "</span><strong>" + formaterDuree(chrono.total) + ecart + "</strong></li>";
  }
  document.getElementById("relais-chronos").innerHTML = "<h2>" + t("relaisPage.nosChronos", "Nos chronos d'équipe") + '</h2><div class="station"><ul class="chiffres">' + lignes + "</ul></div>";
}
