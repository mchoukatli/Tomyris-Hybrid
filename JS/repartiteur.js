const stations = [
  { nom: "SkiErg", id: "ski", total: 1000, unite: "m", pas: 50, quantiteTest: 250,
    tests: { officiel: "250 m de SkiErg", rameur: "250 m de rameur" } },
  { nom: "Sled push", id: "push", total: 50, unite: "m", pas: 12.5, quantiteTest: 10,
    tests: { officiel: "10 m de sled push", presse: "20 répétitions à la presse à cuisses" } },
  { nom: "Sled pull", id: "pull", total: 50, unite: "m", pas: 12.5, quantiteTest: 10,
    tests: { officiel: "10 m de sled pull", tirage: "20 répétitions de tirage horizontal" } },
  { nom: "Burpee broad jumps", id: "burpee", total: 80, unite: "m", pas: 10, quantiteTest: 20,
    tests: { officiel: "20 m de burpee broad jumps" } },
  { nom: "Rameur", id: "row", total: 1000, unite: "m", pas: 50, quantiteTest: 250,
    tests: { officiel: "250 m de rameur", velo: "500 m de vélo" } },
  { nom: "Farmers carry", id: "farmer", total: 200, unite: "m", pas: 50, quantiteTest: 50,
    tests: { officiel: "50 m avec kettlebells", haltere: "50 m avec haltères", bidon: "50 m avec des bidons", sac: "50 m avec des sacs lestés" } },
  { nom: "Fentes sandbag", id: "fente", total: 100, unite: "m", pas: 10, quantiteTest: 20,
    tests: { officiel: "20 m de fentes avec sandbag", haltere: "20 m de fentes avec haltères", disque: "20 m de fentes avec un disque", sac: "20 m de fentes avec un sac à dos lesté" } },
  { nom: "Wall balls", id: "ball", total: 100, unite: "rep", pas: 5, quantiteTest: 20,
    tests: { officiel: "20 wall balls", thruster: "20 thrusters avec haltères", squat: "20 squats sautés" } }
];

function menuNiveau(id, nom) {
  return '<label>' + nom +
    '<select id="' + id + '">' +
      '<option value="3">Fort</option>' +
      '<option value="2">Moyen</option>' +
      '<option value="1">Faible</option>' +
    '</select></label>';
}

function champTemps(id, nom) {
  return '<label>' + nom + ' (en secondes)' +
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
  avertissement.innerHTML = 'Tu n\'as pas encore indiqué ton matériel : les tests proposés supposent le matériel officiel. <a href="materiels.html">Indiquer mon matériel</a>';
  zone.appendChild(avertissement);
}

for (const station of stations) {
  const choix = materiel[station.id] || "officiel";
  station.choix = choix;
  const carte = document.createElement("div");
  carte.className = "station";
  let contenu = "<h2>" + station.nom + " – " + station.total + " " + station.unite + "</h2>";

  if (choix === "aucune") {
    station.mode = "niveau";
    contenu += "<p>Pas de matériel : indiquez votre niveau.</p>";
    contenu += menuNiveau(station.id + "-a", "Partenaire A");
    contenu += menuNiveau(station.id + "-b", "Partenaire B");
  } else {
    station.mode = "temps";
    contenu += "<p>Test : " + station.tests[choix] + "</p>";
    contenu += champTemps(station.id + "-a", "Partenaire A");
    contenu += champTemps(station.id + "-b", "Partenaire B");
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
      lignes += '<tr><td>' + station.nom + '</td><td colspan="3" class="manquant">Temps manquants</td></tr>';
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

    lignes += "<tr><td>" + station.nom + "</td><td>" + partA + " " + station.unite + "</td><td>" + partB + " " + station.unite + "</td><td>" + estimation + "</td></tr>";
    plan.push({ nom: station.nom, total: station.total, unite: station.unite, pas: station.pas, partA: partA, partB: partB, estimation: estimation });
  }

  document.getElementById("resultat").innerHTML =
    '<div class="station"><h2>Votre partage</h2><table class="comparatif partage"><thead><tr><th>Station</th><th>A</th><th>B</th><th>Temps estimé</th></tr></thead>' +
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