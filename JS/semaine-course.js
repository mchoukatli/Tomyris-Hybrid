// ===== Ma semaine de course : tout ce qu'il faut pour les derniers jours et le jour J =====
// La course est dans localStorage "course" : { nom, date, objectif?, heureVague? ("09:40") }
// Le sac est dans localStorage "sacCourse" : { coches: [identifiants], ajouts: [textes] }

const course = JSON.parse(localStorage.getItem("course"));
const formatCourse = localStorage.getItem("format");
const famille = familleAdaptive();

// "09:40" moins 210 minutes -> "6:10"
function heureMoins(heure, minutes) {
  const [h, m] = heure.split(":").map(Number);
  let total = h * 60 + m - minutes;
  if (total < 0) total += 24 * 60;
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

// ===== 1. La course et le compte à rebours =====
const entete = document.getElementById("semaine-entete");
if (course === null) {
  entete.innerHTML = "<p>" + t("semaine.sansCourse", 'Choisis d\'abord ta course sur ton <a href="mon-parcours.html">Accueil</a> : cette page se remplira avec ton programme, ton sac et tes repères.') + "</p>";
  document.getElementById("semaine-contenu").hidden = true;
} else {
  const jourCourse = new Date(course.date + "T00:00:00");
  const aujourdhui = new Date();
  aujourdhui.setHours(0, 0, 0, 0);
  const jours = Math.round((jourCourse - aujourdhui) / 86400000);
  let compte = t("accueil.compteJours", "{n} jours", { n: jours });
  if (jours === 1) compte = t("accueil.demain", "C'est demain !");
  if (jours === 0) compte = t("accueil.aujourdhui", "C'est aujourd'hui !");
  if (jours < 0) compte = t("accueil.passee", "Course passée");
  entete.innerHTML = "<h2>" + course.nom.replace(/</g, "&lt;") + '</h2><p class="compte">' + compte + "</p>" +
    '<p class="sous-titre">' + jourCourse.toLocaleDateString(localeDates, { weekday: "long", day: "numeric", month: "long" }) +
    (formatCourse !== null ? " · " + nomCategorie(formatCourse, localStorage.getItem("division")) : "") + "</p>";
  afficherTout();
}

function afficherTout() {
  afficherVague();
  afficherProgramme();
  afficherSac();
  afficherEchauffement();
  afficherReperes();
}

// ===== 2. L'heure de départ de ma vague =====
function afficherVague() {
  if (course.heureVague) document.getElementById("heure-vague").value = course.heureVague;
}
document.getElementById("vague-enregistrer").addEventListener("click", function () {
  const heure = document.getElementById("heure-vague").value;
  if (heure === "") {
    delete course.heureVague;
  } else {
    course.heureVague = heure;
  }
  localStorage.setItem("course", JSON.stringify(course));
  afficherProgramme();
});

// ===== 3. Le programme, de J-7 au jour J =====
function afficherProgramme() {
  const enEquipe = formatCourse === "duo" || formatCourse === "relais";
  const assis = famille === "assis";
  const jours = [
    [t("semaine.j7", "J-7 à J-4"), t("semaine.j7Texte", "Tes dernières séances : moins de volume, mais un peu d'intensité pour garder le rythme. Suis ton planning, il est déjà en affûtage.")],
    [t("semaine.j3", "J-3"), t("semaine.j3Texte", "Une dernière séance courte, avec quelques efforts au rythme de la course.")],
    [t("semaine.j2", "J-2"), t("semaine.j2Texte", "Repos ou mobilité douce. Bois régulièrement et dors bien : c'est la nuit la plus importante.")],
    [t("semaine.j1", "J-1"), (assis ? t("semaine.j1TexteAssis", "15 à 20 minutes de propulsion très facile, avec 3 accélérations.")
      : t("semaine.j1Texte", "15 à 20 minutes très faciles, avec 3 accélérations.")) + " " +
      t("semaine.j1Suite", "Prépare ton sac avec la liste ci-dessous, vérifie l'heure de ta vague et ton trajet, puis couche-toi tôt.") +
      (enEquipe ? " " + t("semaine.j1Equipe", "Calez avec votre équipe l'heure de rendez-vous et votre plan de course.") : "")]
  ];

  // Le jour J : à la minute près si l'heure de la vague est connue
  const v = course.heureVague;
  const jourJ = v
    ? [[heureMoins(v, 210), t("semaine.lever", "Réveil")],
       [heureMoins(v, 180), t("semaine.petitDej", "Petit-déjeuner habituel")],
       [heureMoins(v, 75), t("semaine.arrivee", "Arrivée sur place : retrait du dossard, vestiaire, repérage")],
       [heureMoins(v, 30), t("semaine.echauffementDebut", "Début de l'échauffement")],
       [heureMoins(v, 10), t("semaine.zoneDepart", "Entrée dans la zone de départ")],
       [heureMoins(v, 0), t("semaine.depart", "Départ de ta vague")]]
    : [[t("semaine.h3h30", "3 h 30 avant"), t("semaine.lever", "Réveil")],
       [t("semaine.h3h", "3 h avant"), t("semaine.petitDej", "Petit-déjeuner habituel")],
       [t("semaine.h1h15", "1 h 15 avant"), t("semaine.arrivee", "Arrivée sur place : retrait du dossard, vestiaire, repérage")],
       [t("semaine.h30", "30 min avant"), t("semaine.echauffementDebut", "Début de l'échauffement")],
       [t("semaine.h10", "10 min avant"), t("semaine.zoneDepart", "Entrée dans la zone de départ")]];

  let html = '<ul class="programme">';
  for (const [quand, quoi] of jours) {
    html += "<li><strong>" + quand + "</strong>" + quoi + "</li>";
  }
  html += "</ul><h3>" + t("semaine.jourJ", "Le jour J") + '</h3><ul class="chiffres">';
  for (const [heure, quoi] of jourJ) {
    html += "<li><span>" + quoi + "</span><strong>" + heure + "</strong></li>";
  }
  html += "</ul>";
  if (!v) html += '<p class="modifier">' + t("semaine.sansVague", "Indique l'heure de ta vague plus haut pour avoir les heures exactes.") + "</p>";
  document.getElementById("semaine-programme").innerHTML = html;
}

// ===== 4. Mon sac : une liste à cocher, adaptée au format et à la division =====
function elementsDuSac() {
  const elements = [
    ["tenue", t("sac.tenue", "Ta tenue de course (haut, bas, brassière si besoin)")],
    ["chaussures", t("sac.chaussures", "Tes chaussures de course, déjà portées à l'entraînement")],
    ["chaussettes", t("sac.chaussettes", "Des chaussettes, et une paire de rechange")],
    ["gants", t("sac.gants", "Des gants pour les sleds et le farmers carry, si tu t'entraînes avec")],
    ["montre", t("sac.montre", "Ta montre chargée, et ton téléphone avec l'appli")],
    ["identite", t("sac.identite", "Ta pièce d'identité et ta confirmation d'inscription")],
    ["gourde", t("sac.gourde", "Une gourde d'eau")],
    ["encas", t("sac.encas", "Un encas déjà testé (banane, barre)")],
    ["chaud", t("sac.chaud", "Un sweat chaud pour l'échauffement et l'après-course")],
    ["rechange", t("sac.rechange", "Des vêtements de rechange et une serviette")],
    ["sacSale", t("sac.sacSale", "Un sac pour les affaires mouillées")],
    ["frottements", t("sac.frottements", "Crème anti-frottements et pansements")],
    ["cheveux", t("sac.cheveux", "Un élastique à cheveux, si besoin")]
  ];
  if (formatCourse === "duo") elements.push(["planDuo", t("sac.planDuo", "Votre plan de course, sur l'appli ou imprimé")]);
  if (formatCourse === "relais") elements.push(["planRelais", t("sac.planRelais", "Vos parties et l'ordre des passages de relais")]);
  if (formatCourse === "adaptive") elements.push(["classification", t("sac.classification", "Ton justificatif de classification, s'il est demandé")]);
  if (famille === "assis") elements.push(["fauteuil", t("sac.fauteuil", "Ton fauteuil de course vérifié (pneus, freins) et tes gants de propulsion")]);
  if (famille === "membre-inferieur") elements.push(["prothese", t("sac.prothese", "Ta prothèse ou tes béquilles, avec manchon et pièces de rechange")]);
  if (famille === "vision") elements.push(["cordon", t("sac.cordon", "Le cordon de guidage (non élastique, environ 50 cm), et l'heure de rendez-vous avec ton guide")]);
  return elements;
}

function lireSac() {
  return JSON.parse(localStorage.getItem("sacCourse")) || { coches: [], ajouts: [] };
}

function afficherSac() {
  const sac = lireSac();
  const liste = elementsDuSac().concat(sac.ajouts.map(function (texte, i) { return ["ajout" + i, texte.replace(/</g, "&lt;")]; }));
  let html = "";
  for (const [id, texte] of liste) {
    const coche = sac.coches.includes(id);
    html += '<li><label class="' + (coche ? "coche" : "") + '"><input type="checkbox" data-id="' + id + '"' + (coche ? " checked" : "") + "> <span>" + texte + "</span></label></li>";
  }
  const zone = document.getElementById("semaine-sac");
  zone.innerHTML = html;
}
document.getElementById("sac-nouveau").placeholder = t("semaine.sacAjoutPlaceholder", "Ajouter un élément");

document.getElementById("semaine-sac").addEventListener("change", function (evenement) {
  const sac = lireSac();
  const id = evenement.target.dataset.id;
  if (evenement.target.checked) {
    if (!sac.coches.includes(id)) sac.coches.push(id);
  } else {
    sac.coches = sac.coches.filter(function (c) { return c !== id; });
  }
  localStorage.setItem("sacCourse", JSON.stringify(sac));
  afficherSac();
});

document.getElementById("sac-ajouter").addEventListener("click", function () {
  const champ = document.getElementById("sac-nouveau");
  const texte = champ.value.trim();
  if (texte === "") return;
  const sac = lireSac();
  sac.ajouts.push(texte);
  localStorage.setItem("sacCourse", JSON.stringify(sac));
  champ.value = "";
  afficherSac();
});

document.getElementById("sac-vider").addEventListener("click", function (evenement) {
  evenement.preventDefault();
  const sac = lireSac();
  sac.coches = [];
  localStorage.setItem("sacCourse", JSON.stringify(sac));
  afficherSac();
});

// ===== 5. L'échauffement avant le départ (environ 20 minutes) =====
function afficherEchauffement() {
  const assis = famille === "assis";
  const etapes = assis
    ? [t("semaine.e1Assis", "8 minutes de propulsion facile"), t("semaine.e2Assis", "4 minutes de mobilité : épaules, poignets, nuque"),
       t("semaine.e3Assis", "3 accélérations de 20 secondes, en récupérant bien entre chaque")]
    : [t("semaine.e1", "8 minutes de footing facile"), t("semaine.e2", "4 minutes de mobilité : hanches, chevilles, épaules"),
       t("semaine.e3", "3 minutes de gammes : montées de genoux, talons-fesses, pas chassés"),
       t("semaine.e4", "3 accélérations de 20 secondes, en récupérant bien entre chaque")];
  etapes.push(t("semaine.e5", "Si l'espace d'échauffement le permet : quelques répétitions légères de SkiErg et de wall balls"));
  etapes.push(t("semaine.e6", "Puis reste au chaud jusqu'au départ, avec ton sweat sur le dos"));
  document.getElementById("semaine-echauffement").innerHTML = "<ol>" + etapes.map(function (e) { return "<li>" + e + "</li>"; }).join("") + "</ol>";
}

// ===== 6. Mes repères pour la course =====
function afficherReperes() {
  let html = "<ul>";
  const allures = mesAllures();
  if (famille !== "assis" && allures !== null) {
    const cible = allures.hyroxObjectif !== null ? allures.hyroxObjectif : allures.hyroxActuelle;
    const enAllure = function (s) { const r = Math.round(s); return Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0"); };
    html += "<li>" + t("semaine.allureRuns", "Ton allure de run : <strong>{allure} par km</strong>.", { allure: enAllure(cible) }) + "</li>";
    html += "<li>" + t("semaine.run1", "Run 1 : pars plus lentement, vers <strong>{allure} par km</strong>. Tout le monde part trop vite, et les sleds arrivent vite.", { allure: enAllure(cible + 10) }) + "</li>";
  } else if (famille !== "assis") {
    html += "<li>" + t("semaine.sansAllure", 'Pour avoir ton allure de run, fais un test dans <a href="allures.html">Mes allures</a>.') + "</li>";
  }
  if (course.objectif !== undefined) {
    html += "<li>" + t("semaine.objectif", "Ton objectif : <strong>{temps}</strong>.", { temps: formaterDuree(course.objectif) }) + "</li>";
  }
  html += "<li>" + t("semaine.roxzone", "Dans la Roxzone, marche vite plutôt que de t'arrêter : chaque seconde de transition compte dans le temps total.") + "</li>";
  html += "<li>" + t("semaine.sleds", "Sur les sleds, des pas courts et réguliers, sans t'arrêter : mieux vaut lent et continu que rapide avec des pauses.") + "</li>";
  html += "<li>" + t("semaine.wallBalls", "Aux wall balls, découpe dès le début en séries courtes (par exemple 10 + 10 + 10…) avant d'être à bout.") + "</li>";
  if (formatCourse === "duo") html += "<li>" + t("semaine.duo", 'Revoyez votre <a href="plan.html">plan de course</a> : qui fait quoi, et qui commence chaque station.') + "</li>";
  if (formatCourse === "relais") {
    const mesParties = mesPartiesRelais();
    if (mesParties !== null && mesParties.length > 0) {
      html += "<li>" + t("semaine.relais", "Tes parties : {parties}.", { parties: mesParties.map(function (p) { return nomPartie(p); }).join(" · ") }) + "</li>";
    }
  }
  if (formatCourse === "adaptive") html += "<li>" + t("semaine.adaptive", 'Les distances et les charges de ta division sont dans <a href="poids.html">Mes charges</a>.') + "</li>";
  html += "</ul>";
  document.getElementById("semaine-reperes").innerHTML = html;
}
