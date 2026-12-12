// Les noms des mois dans la langue choisie : "janvier" ou "January"
const nomsMois = [];
for (let m = 0; m < 12; m++) {
  nomsMois.push(new Date(2000, m, 1).toLocaleDateString(localeDates, { month: "long" }));
}

const menuMois = document.getElementById("temps-mois");
const menuAnnee = document.getElementById("temps-annee");
const zoneListe = document.getElementById("liste-temps");
const message = document.getElementById("temps-message");

let mesTemps = JSON.parse(localStorage.getItem("temps")) || [];

// Remplir les menus du mois et de l'année
menuMois.innerHTML = '<option value="">' + t("accueil.mois", "Mois") + "</option>";
for (let m = 0; m < 12; m++) {
  menuMois.innerHTML += '<option value="' + (m + 1) + '">' + nomsMois[m] + '</option>';
}
menuAnnee.innerHTML = '<option value="">' + t("accueil.annee", "Année") + "</option>";
const anneeActuelle = new Date().getFullYear();
for (let a = anneeActuelle; a >= anneeActuelle - 5; a--) {
  menuAnnee.innerHTML += '<option value="' + a + '">' + a + '</option>';
}

// Les menus de la catégorie
const divisions = {
  solo: ["Femmes Open", "Hommes Open", "Femmes Pro", "Hommes Pro"],
  duo: ["Femmes", "Hommes", "Mixte", "Femmes Pro", "Hommes Pro"],
  relais: ["Femmes", "Hommes", "Mixte"],
  adaptive: ["Femmes", "Hommes"]
};
const menuFormat = document.getElementById("temps-format");
const menuDivision = document.getElementById("temps-division");

function majuscule(mot) {
  return mot.charAt(0).toUpperCase() + mot.slice(1);
}

function remplirDivisions() {
  menuDivision.innerHTML = '<option value="">' + t("categorie.division", "Division") + "</option>";
  if (menuFormat.value === "") {
    return;
  }
  for (const nom of divisions[menuFormat.value]) {
    menuDivision.innerHTML += '<option value="' + nom + '">' + t("division." + nom, nom) + '</option>';
  }
}

menuFormat.innerHTML = '<option value="">' + t("categorie.format", "Format") + "</option>";
for (const cle in divisions) {
  menuFormat.innerHTML += '<option value="' + cle + '">' + t("format." + cle, majuscule(cle)) + '</option>';
}
menuFormat.addEventListener("change", remplirDivisions);

// Préremplir avec la catégorie du parcours
const formatEnregistre = localStorage.getItem("format");
if (formatEnregistre !== null) {
  menuFormat.value = formatEnregistre;
  remplirDivisions();
  menuDivision.value = localStorage.getItem("division");
} else {
  remplirDivisions();
}

// Le formulaire est caché derrière le bouton « + Ajouter une course »
const formulaire = document.getElementById("temps-formulaire");
const boutonOuvrir = document.getElementById("temps-ouvrir");
boutonOuvrir.addEventListener("click", function () {
  formulaire.hidden = false;
  boutonOuvrir.hidden = true;
});

// "Duo – Mixte" (enregistré en français) -> "Doubles – Mixed" à l'écran
function categorieAffichee(categorie) {
  const morceaux = categorie.split(" – ");
  return nomCategorie(morceaux[0].toLowerCase(), morceaux[1]);
}

function afficherTemps() {
  if (mesTemps.length === 0) {
    zoneListe.innerHTML = '<div class="station"><h2>' + t("temps.pasEncore", "Pas encore de course") + "</h2>" +
      "<p>" + t("temps.pasEncoreTexte", "Ajoute tes courses Hyrox officielles pour garder tes temps et tes records.") + "</p></div>";
    return;
  }

  // Le meilleur temps de chaque catégorie
  const records = {};
  for (const course of mesTemps) {
    if (records[course.categorie] === undefined || course.secondes < records[course.categorie]) {
      records[course.categorie] = course.secondes;
    }
  }

  // 1. Mes records, un par catégorie
  let html = '<div class="station"><h2>' + t("temps.records", "Mes records") + '</h2><ul class="chiffres">';
  for (const categorie in records) {
    html += "<li><span>" + categorieAffichee(categorie) + '</span><strong class="record">' + formaterDuree(records[categorie]) + "</strong></li>";
  }
  html += "</ul></div>";

  // 2. Toutes mes courses, de la plus récente à la plus ancienne
  const triees = [...mesTemps].sort(function (a, b) {
    return (b.annee * 12 + b.mois) - (a.annee * 12 + a.mois);
  });
  html += '<div class="station"><h2>' + t("temps.courses", "Mes courses") + '</h2><ul class="chiffres">';
  for (const course of triees) {
    html += "<li><span><strong>" + course.nom + "</strong>";
    if (course.secondes === records[course.categorie]) html += ' <span class="badge">' + t("temps.record", "Record") + "</span>";
    html += "<small>" + nomsMois[course.mois - 1] + " " + course.annee + " · " + categorieAffichee(course.categorie) + "</small></span>";
    html += "<span><strong>" + formaterDuree(course.secondes) + "</strong>" +
      ' <button class="supprimer" data-id="' + course.id + '" aria-label="' + t("temps.supprimer", "Supprimer cette course") + '">×</button></span></li>';
  }
  html += "</ul></div>";
  zoneListe.innerHTML = html;

  for (const bouton of zoneListe.querySelectorAll(".supprimer")) {
    bouton.addEventListener("click", function () {
      if (confirm(t("temps.confirmer", "Supprimer cette course ?"))) {
        const id = Number(bouton.dataset.id);
        mesTemps = mesTemps.filter(function (autre) {
          return autre.id !== id;
        });
        localStorage.setItem("temps", JSON.stringify(mesTemps));
        afficherTemps();
      }
    });
  }
}

document.getElementById("temps-enregistrer").addEventListener("click", function () {
  const nom = document.getElementById("temps-nom").value;
  const categorie = (menuFormat.value === "" || menuDivision.value === "") ? "" : majuscule(menuFormat.value) + " – " + menuDivision.value;
  const heures = Number(document.getElementById("temps-h").value);
  const minutes = Number(document.getElementById("temps-m").value);
  const secondes = Number(document.getElementById("temps-s").value);

  if (nom === "" || menuMois.value === "" || menuAnnee.value === "" || categorie === "") {
    message.textContent = t("temps.erreurChamps", "Indique le nom, la date et la catégorie de la course.");
    return;
  }
  if (minutes > 59 || secondes > 59) {
    message.textContent = t("temps.erreurMinutes", "Les minutes et les secondes vont de 0 à 59.");
    return;
  }
  const total = heures * 3600 + minutes * 60 + secondes;
  if (total <= 0) {
    message.textContent = t("temps.erreurTemps", "Indique ton temps final.");
    return;
  }

  mesTemps.push({
    id: Date.now(),
    nom: nom,
    mois: Number(menuMois.value),
    annee: Number(menuAnnee.value),
    categorie: categorie,
    secondes: total
  });
  localStorage.setItem("temps", JSON.stringify(mesTemps));

  message.textContent = "";
  document.getElementById("temps-nom").value = "";
  document.getElementById("temps-h").value = "";
  document.getElementById("temps-m").value = "";
  document.getElementById("temps-s").value = "";
  menuMois.value = "";
  menuAnnee.value = "";
  // On garde la catégorie du parcours pour la prochaine fois
  formulaire.hidden = true;
  boutonOuvrir.hidden = false;
  afficherTemps();
});

afficherTemps();