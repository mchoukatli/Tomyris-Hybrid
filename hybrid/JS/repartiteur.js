const stations = [
  { nom: "SkiErg", id: "ski", total: 1000, unite: "m", pas: 50, quantiteTest: 250,
    tests: { officiel: t("repartiteur.1", "250 m de SkiErg"), rameur: t("repartiteur.2", "250 m de rameur") } },
  { nom: "Sled push", id: "push", total: 50, unite: "m", pas: 12.5, quantiteTest: 10,
    tests: { officiel: t("repartiteur.3", "10 m de sled push"), presse: t("repartiteur.4", "20 répétitions à la presse à cuisses") } },
  { nom: "Sled pull", id: "pull", total: 50, unite: "m", pas: 12.5, quantiteTest: 10,
    tests: { officiel: t("repartiteur.5", "10 m de sled pull"), tirage: t("repartiteur.6", "20 répétitions de tirage horizontal") } },
  { nom: "Burpee broad jumps", id: "burpee", total: 80, unite: "m", pas: 10, quantiteTest: 20,
    tests: { officiel: t("repartiteur.7", "20 m de burpee broad jumps") } },
  { nom: "Rameur", id: "row", total: 1000, unite: "m", pas: 50, quantiteTest: 250,
    tests: { officiel: t("repartiteur.2", "250 m de rameur"), velo: t("repartiteur.8", "500 m de vélo") } },
  { nom: "Farmers carry", id: "farmer", total: 200, unite: "m", pas: 50, quantiteTest: 50,
    tests: { officiel: t("repartiteur.9", "50 m avec kettlebells"), haltere: t("repartiteur.10", "50 m avec haltères"), bidon: t("repartiteur.11", "50 m avec des bidons"), sac: t("repartiteur.12", "50 m avec des sacs lestés") } },
  { nom: "Fentes sandbag", id: "fente", total: 100, unite: "m", pas: 10, quantiteTest: 20,
    tests: { officiel: t("repartiteur.13", "20 m de fentes avec sandbag"), haltere: t("repartiteur.14", "20 m de fentes avec haltères"), disque: t("repartiteur.15", "20 m de fentes avec un disque"), sac: t("repartiteur.16", "20 m de fentes avec un sac à dos lesté") } },
  { nom: "Wall balls", id: "ball", total: 100, unite: "rep", pas: 5, quantiteTest: 20,
    tests: { officiel: "20 wall balls", thruster: t("repartiteur.17", "20 thrusters avec haltères"), squat: t("repartiteur.18", "20 squats sautés") } }
];

// Le nom d'une station à l'écran (le nom enregistré dans le plan reste en français)
function nomStation(nom) {
  return t("station." + nom, nom);
}

function menuNiveau(id, nom) {
  return '<label>' + nom +
    '<select id="' + id + '">' +
      '<option value="3">' + t("repartiteur.fort", "Fort") + "</option>" +
      '<option value="2">' + t("repartiteur.moyen", "Moyen") + "</option>" +
      '<option value="1">' + t("repartiteur.faible", "Faible") + "</option>" +
    '</select></label>';
}

function champTemps(id, nom) {
  return "<label>" + t("repartiteur.enSecondes", "{nom} (en secondes)", { nom: nom }) +
    '<input type="number" id="' + id + '" min="1" inputmode="numeric">' +
    '</label>';
}

function formatTemps(secondes) {
  const total = Math.round(secondes);
  const minutes = Math.floor(total / 60);
  const reste = total % 60;
  return minutes + " min " + String(reste).padStart(2, "0");
}

const texteMateriel = localStorage.getItem("materiel");
const materiel = JSON.parse(texteMateriel) || {};
const zone = document.getElementById("stations");

if (texteMateriel === null) {
  const avertissement = document.createElement("p");
  avertissement.innerHTML = t("repartiteur.pasDeMateriel", "Tu n'as pas encore indiqué ton matériel : les tests proposés supposent le matériel officiel. <a href=\"materiels.html\">Indiquer mon matériel</a>");
  zone.appendChild(avertissement);
}

for (const station of stations) {
  const choix = materiel[station.id] || "officiel";
  station.choix = choix;
  const carte = document.createElement("div");
  carte.className = "station";
  let contenu = "<h2>" + nomStation(station.nom) + " – " + station.total + " " + station.unite + "</h2>";

  if (choix === "aucune") {
    station.mode = "niveau";
    contenu += "<p>" + t("repartiteur.niveau", "Pas de matériel : indiquez votre niveau.") + "</p>";
    contenu += menuNiveau(station.id + "-a", t("repartiteur.partenaireA", "Partenaire A"));
    contenu += menuNiveau(station.id + "-b", t("repartiteur.partenaireB", "Partenaire B"));
  } else {
    station.mode = "temps";
    contenu += "<p>" + t("repartiteur.test", "Test : {test}", { test: station.tests[choix] }) + "</p>";
    contenu += champTemps(station.id + "-a", t("repartiteur.partenaireA", "Partenaire A"));
    contenu += champTemps(station.id + "-b", t("repartiteur.partenaireB", "Partenaire B"));
  }

  carte.innerHTML = contenu;
  zone.appendChild(carte);
}

const bouton = document.getElementById("calculer");
let planActuel = null;

bouton.addEventListener("click", function () {
  let lignes = "";
  const plan = [];
  const exposant = document.getElementById("vitesse").checked ? 2 : 1;

  for (const station of stations) {
    const valeurA = Number(document.getElementById(station.id + "-a").value);
    const valeurB = Number(document.getElementById(station.id + "-b").value);

    if (valeurA <= 0 || valeurB <= 0) {
      lignes += "<tr><td>" + nomStation(station.nom) + '</td><td colspan="3" class="manquant">' + t("repartiteur.manquants", "Temps manquants") + "</td></tr>";
      continue;
    }

    let brut;
    if (station.mode === "temps") {
      brut = station.total * valeurB ** exposant / (valeurA ** exposant + valeurB ** exposant);
    } else {
      brut = station.total * valeurA ** exposant / (valeurA ** exposant + valeurB ** exposant);
    }

    const partA = station.pas * Math.round(brut / station.pas);
    const partB = station.total - partA;

    let estimation = "–";
    if (station.choix === "officiel") {
      const secondes = (partA * valeurA + partB * valeurB) / station.quantiteTest;
      estimation = formatTemps(secondes);
    }

    lignes += "<tr><td>" + nomStation(station.nom) + "</td><td>" + partA + " " + station.unite + "</td><td>" + partB + " " + station.unite + "</td><td>" + estimation + "</td></tr>";
    plan.push({ nom: station.nom, total: station.total, unite: station.unite, pas: station.pas, partA: partA, partB: partB, estimation: estimation });
  }

  document.getElementById("resultat").innerHTML =
    '<div class="station"><h2>' + t("repartiteur.partage", "Votre partage") + '</h2><table class="comparatif partage"><thead><tr><th>Station</th><th>A</th><th>B</th><th>' + t("repartiteur.tempsEstime", "Temps estimé") + "</th></tr></thead>" +
    '<tbody>' + lignes + '</tbody></table></div>';
  planActuel = { vitesse: exposant === 2, stations: plan };
  document.getElementById("enregistrer-plan").hidden = (plan.length === 0);
});

document.getElementById("vitesse").addEventListener("change", function () {
  if (document.getElementById("resultat").innerHTML !== "") {
    bouton.click();
  }
});

document.getElementById("enregistrer-plan").addEventListener("click", function () {
  if (planActuel === null || planActuel.stations.length === 0) {
    return;
  }
  localStorage.setItem("plan", JSON.stringify(planActuel));
  window.location.href = "plan.html";
});