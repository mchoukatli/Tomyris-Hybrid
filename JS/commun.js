const parcoursTermine = localStorage.getItem("parcoursTermine") === "oui";
const pageActuelle = location.pathname.split("/").pop();
const pagesReservees = ["mon-parcours.html", "planning.html", "mes-temps.html", "simulation.html", "suivi.html", "repartiteur.html", "plan.html", "plus.html"];
const pagesDuo = ["repartiteur.html", "plan.html"];

// ===== Le thème : clair, sombre, ou automatique (comme le téléphone) =====
const themeChoisi = localStorage.getItem("theme");
if (themeChoisi !== null) {
  document.documentElement.dataset.theme = themeChoisi;
}

// ===== Outils partagés par toutes les pages =====

// 3725 secondes -> "1:02:05"
function formaterDuree(secondes) {
  const total = Math.floor(secondes);
  const heures = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const reste = total % 60;
  return heures + ":" + String(minutes).padStart(2, "0") + ":" + String(reste).padStart(2, "0");
}

// Le profil sportif, avec des valeurs par défaut s'il n'a pas encore été rempli
// { temps5k: secondes ou null, duree: minutes par séance, type: "course" | "equilibre" | "salle", reprise: "non" | "course" }
function lireProfil() {
  const profil = JSON.parse(localStorage.getItem("profil")) || {};
  return {
    temps5k: profil.temps5k || null,
    duree: profil.duree || 60,
    type: profil.type || "equilibre",
    reprise: profil.reprise || "non"
  };
}

// 65.437 secondes -> "0:01:05.43" (avec les centièmes)
function formaterChrono(secondes) {
  const centiemes = Math.floor((secondes % 1) * 100);
  return formaterDuree(secondes) + "." + String(centiemes).padStart(2, "0");
}

// ===== Les charges : léger, moyen ou lourd selon la catégorie =====
// (Relais Mixte et Adaptive : pas de colonne, voir le règlement officiel)
const colonneParCategorie = {
  "solo-Femmes Open": "leger",
  "solo-Hommes Open": "moyen",
  "solo-Femmes Pro": "moyen",
  "solo-Hommes Pro": "lourd",
  "duo-Femmes": "leger",
  "duo-Hommes": "moyen",
  "duo-Mixte": "moyen",
  "duo-Femmes Pro": "moyen",
  "duo-Hommes Pro": "lourd",
  "relais-Femmes": "leger",
  "relais-Hommes": "moyen"
};

// ===== Les stations faibles =====
// Les 8 stations dans l'ordre de la course, avec un temps de repère en secondes
const stationsRepere = [
  { cle: "ski", nom: "SkiErg", repere: 270 },
  { cle: "push", nom: "Sled push", repere: 210 },
  { cle: "pull", nom: "Sled pull", repere: 270 },
  { cle: "burpees", nom: "Burpee broad jumps", repere: 300 },
  { cle: "row", nom: t("charges.Rameur", "Rameur"), repere: 285 },
  { cle: "farmer", nom: "Farmers carry", repere: 120 },
  { cle: "fente", nom: t("materiel.fente", "Fentes"), repere: 270 },
  { cle: "ball", nom: "Wall balls", repere: 360 }
];

// Les 2 stations où l'on perd le plus de temps, d'après les 3 dernières simulations
// Renvoie une liste de stations (avec leur écart en %), vide s'il n'y a pas de simulation
function stationsFaibles() {
  const simulations = JSON.parse(localStorage.getItem("simulations")) || [];
  if (simulations.length === 0) return [];
  const recentes = simulations.slice(-3);

  // 1. Pour chaque station : mon temps moyen divisé par le temps de repère
  const rapports = stationsRepere.map(function (station, i) {
    let somme = 0;
    for (const simulation of recentes) {
      somme += simulation.temps[2 * i + 1];   // les stations sont aux places 1, 3, 5… (0, 2, 4… sont les courses)
    }
    return (somme / recentes.length) / station.repere;
  });

  // 2. On compare chaque station à ma moyenne : plus rapide ou plus lent que d'habitude, peu importe
  const moyenne = rapports.reduce(function (a, b) { return a + b; }, 0) / rapports.length;
  const resultat = stationsRepere.map(function (station, i) {
    return { cle: station.cle, nom: station.nom, ecart: rapports[i] / moyenne - 1 };
  });

  // 3. On garde les 2 plus gros écarts, seulement s'ils dépassent 5 %
  return resultat
    .filter(function (station) { return station.ecart > 0.05; })
    .sort(function (a, b) { return b.ecart - a.ecart; })
    .slice(0, 2);
}

// ===== Le relais : mes 2 parties (une partie = 1 km + la station qui suit) =====
// localStorage "mesParties" = les numéros des parties, de 0 à 7 (ex. [1, 5]), ou [] si l'équipe n'a pas encore décidé
function mesPartiesRelais() {
  if (localStorage.getItem("format") !== "relais") return null;
  const parties = JSON.parse(localStorage.getItem("mesParties"));
  return (parties !== null && parties.length > 0) ? parties : null;
}

// Les stations de mes parties ("push", "farmer"…), ou null hors relais
function mesStationsRelais() {
  const parties = mesPartiesRelais();
  return parties === null ? null : parties.map(function (numero) { return stationsRepere[numero].cle; });
}

// "Partie 2 : 1 km + Sled push"
function nomPartie(numero) {
  return t("relais.partie", "Partie {n} : 1 km + {station}", { n: numero + 1, station: stationsRepere[numero].nom });
}

// La prédiction du temps le jour de la course : { temps, explication }
function calculerPrediction(simulations, course) {
  const derniere = simulations[simulations.length - 1];
  let prediction = derniere.total;
  let explication = t("prediction.aujourdhui", "D'après ta dernière simulation, si la course avait lieu aujourd'hui.");

  if (course !== null && simulations.length >= 2) {
    // On regarde la progression sur les 5 dernières simulations au maximum
    const premiere = simulations[Math.max(0, simulations.length - 5)];
    const joursEntre = (new Date(derniere.date + "T00:00:00") - new Date(premiere.date + "T00:00:00")) / 86400000;

    if (joursEntre >= 7 && derniere.total < premiere.total) {
      const gainParJour = (premiere.total - derniere.total) / joursEntre;
      const aujourdhui = new Date();
      aujourdhui.setHours(0, 0, 0, 0);
      const joursRestants = Math.max(0, (new Date(course.date + "T00:00:00") - aujourdhui) / 86400000);

      // On prolonge la progression, sans dépasser 10 % de gain
      const gain = Math.min(gainParJour * joursRestants, derniere.total * 0.10);
      prediction = derniere.total - gain;
      explication = t("prediction.progression", "En prolongeant ta progression actuelle jusqu'au jour de {nom}.", { nom: course.nom });
    }
  }
  return { temps: prediction, explication: explication };
}

// 1. Les redirections
if (!parcoursTermine && pagesReservees.includes(pageActuelle)) {
  location.href = "../index.html";
}
if (parcoursTermine && pageActuelle === "accueil.html") {
  location.href = "mon-parcours.html";
}
if (parcoursTermine && localStorage.getItem("format") !== "duo" && pagesDuo.includes(pageActuelle)) {
  location.href = "mon-parcours.html";
}

// 2. Le menu, en bas de l'écran
const menu = document.querySelector("nav");

// Les petites icônes du menu (dessins SVG)
const icones = {
  accueil: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  planning: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  simulation: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>',
  suivi: '<path d="M4 19h16M6 15l4-4 3 3 5-6"/>',
  plus: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};

// Chaque onglet : [adresse, texte, icône, pages où il est allumé]
const onglets = [
  ["mon-parcours.html", t("menu.accueil", "Accueil"), "accueil", ["mon-parcours.html"]],
  ["planning.html", t("menu.planning", "Planning"), "planning", ["planning.html"]],
  ["simulation.html", t("menu.simulation", "Simulation"), "simulation", ["simulation.html"]],
  ["suivi.html", t("menu.suivi", "Suivi"), "suivi", ["suivi.html", "mes-temps.html"]],
  ["plus.html", t("menu.plus", "Plus"), "plus", ["plus.html", "toutes-charges.html", "regles.html", "plan.html", "repartiteur.html", "materiels.html", "questionnaire.html", "resultat.html", "categorie.html", "poids.html", "parties.html", "relais.html"]]
];

if (!parcoursTermine) {
  menu.hidden = true;
} else {
  document.body.classList.add("avec-menu");
  for (const [adresse, texte, icone, pages] of onglets) {
    const lien = document.createElement("a");
    lien.href = adresse;
    lien.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + icones[icone] + "</svg><span>" + texte + "</span>";
    if (pages.includes(pageActuelle)) {
      lien.className = "actif";
    }
    menu.appendChild(lien);
  }
}

// 3. Les sous-onglets du Suivi : simulations et courses officielles
const pagesSuivi = [["suivi.html", t("suivi.simulations", "Simulations")], ["mes-temps.html", t("suivi.courses", "Courses officielles")]];
const titre = document.querySelector("h1");
if (parcoursTermine && titre !== null && (pageActuelle === "suivi.html" || pageActuelle === "mes-temps.html")) {
  let html = '<div class="sous-onglets">';
  for (const [adresse, texte] of pagesSuivi) {
    html += '<a href="' + adresse + '"' + (adresse === pageActuelle ? ' class="actif"' : "") + ">" + texte + "</a>";
  }
  titre.insertAdjacentHTML("afterend", html + "</div>");
}

// 4. Les étapes du parcours de départ (avant d'avoir fini)
const etapesParcours = {
  "format.html": [1, t("parcours.format", "Mon format")],
  "questionnaire.html": [2, t("parcours.niveau", "Mon niveau")],
  "resultat.html": [2, t("parcours.niveau", "Mon niveau")],
  "categorie.html": [3, t("parcours.categorie", "Ma catégorie")],
  "poids.html": [4, t("parcours.charges", "Mes charges")],
  "materiels.html": [5, t("parcours.materiel", "Mon matériel")],
  "parties.html": [6, t("parcours.parties", "Mes parties")]
};
if (!parcoursTermine && titre !== null && etapesParcours[pageActuelle] !== undefined) {
  const [numero, nom] = etapesParcours[pageActuelle];
  // En relais, une étape de plus : « Mes parties »
  const totalEtapes = localStorage.getItem("format") === "relais" ? 6 : 5;
  titre.insertAdjacentHTML("beforebegin",
    '<div class="etapes-parcours"><p>' + t("parcours.etape", "Étape {numero} sur {total} · {nom}", { numero: numero, total: totalEtapes, nom: nom }) + "</p>" +
    '<div class="barre"><div style="width: ' + Math.round(numero / totalEtapes * 100) + '%"></div></div></div>');
}

// 5. Le lien « Retour » sur les pages rangées dans « Plus »
const pagesAvecRetour = {
  "toutes-charges.html": "plus.html", "regles.html": "plus.html", "plan.html": "plus.html",
  "categorie.html": "plus.html", "poids.html": "plus.html", "materiels.html": "plus.html",
  "questionnaire.html": "plus.html", "resultat.html": "plus.html", "repartiteur.html": "plan.html", "parties.html": "plus.html", "relais.html": "plus.html"
};
if (titre !== null && pagesAvecRetour[pageActuelle] !== undefined) {
  if (parcoursTermine) {
    titre.insertAdjacentHTML("beforebegin", '<a href="' + pagesAvecRetour[pageActuelle] + '" class="retour">' + t("commun.retour", "‹ Retour") + '</a>');
  } else if (pageActuelle === "toutes-charges.html" || pageActuelle === "regles.html") {
    // Pendant le parcours de départ, on revient simplement à la page précédente
    titre.insertAdjacentHTML("beforebegin", '<a href="#" class="retour" onclick="history.back(); return false;">' + t("commun.retour", "‹ Retour") + '</a>');
  }
}

// 6. Le choix du thème, sur la page « Plus »
const menuTheme = document.getElementById("theme-choix");
if (menuTheme !== null) {
  menuTheme.value = themeChoisi || "auto";
  menuTheme.addEventListener("change", function () {
    if (menuTheme.value === "auto") {
      localStorage.removeItem("theme");
      delete document.documentElement.dataset.theme;
    } else {
      localStorage.setItem("theme", menuTheme.value);
      document.documentElement.dataset.theme = menuTheme.value;
    }
  });
}

// 6 bis. Le choix de la langue, sur la page « Plus »
const menuLangue = document.getElementById("langue-choix");
if (menuLangue !== null) {
  menuLangue.value = langue;
  menuLangue.addEventListener("change", function () {
    localStorage.setItem("langue", menuLangue.value);
    location.reload();
  });
}

// L'application installable : on lance le service worker (seulement sur un vrai site, pas en ouvrant le fichier)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("../sw.js");
}

// 6 ter. Installer l'application, depuis la page « Plus »
const zoneInstaller = document.getElementById("installer-zone");
if (zoneInstaller !== null) {
  const boutonInstaller = document.getElementById("installer");
  const texteInstaller = document.getElementById("installer-texte");
  const dejaInstallee = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const surIphone = /iphone|ipad|ipod/i.test(navigator.userAgent);

  if (dejaInstallee) {
    texteInstaller.textContent = t("installer.dejaFait", "L'application est installée sur ton appareil.");
  } else if (surIphone) {
    texteInstaller.textContent = t("installer.iphone", "Sur iPhone : dans Safari, touche le bouton Partager, puis « Sur l'écran d'accueil ».");
  } else {
    texteInstaller.textContent = t("installer.autre", "Ouvre le menu de ton navigateur, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».");
  }

  // Sur Android et sur ordinateur (Chrome, Edge…), le navigateur propose lui-même l'installation
  let invitation = null;
  window.addEventListener("beforeinstallprompt", function (evenement) {
    evenement.preventDefault();
    invitation = evenement;
    boutonInstaller.hidden = false;
    texteInstaller.textContent = t("installer.bouton", "Ajoute l'application sur ton écran d'accueil : elle s'ouvre en plein écran et marche même sans réseau.");
  });
  boutonInstaller.addEventListener("click", function () {
    if (invitation === null) return;
    invitation.prompt();
    invitation = null;
    boutonInstaller.hidden = true;
  });
}

// 6 quater. Mettre en avant ce qui concerne mon format et ma catégorie
const monFormat = localStorage.getItem("format");
// Les règles : la partie équipe ouverte pour un duo ou un relais, sinon le format de la course
const reglesEquipe = document.getElementById("regles-equipe");
if (reglesEquipe !== null && monFormat !== null) {
  const aOuvrir = (monFormat === "duo" || monFormat === "relais") ? reglesEquipe : document.getElementById("regles-format");
  aOuvrir.open = true;
  aOuvrir.querySelector("summary").insertAdjacentHTML("beforeend", ' <span class="badge">' + t("format.pourToi", "Pour toi") + "</span>");
}
// Toutes les charges : la colonne de ma catégorie en couleur
const tableCharges = document.getElementById("toutes-charges");
const maColonne = colonneParCategorie[monFormat + "-" + localStorage.getItem("division")];
if (tableCharges !== null && maColonne !== undefined) {
  const numeroColonne = { leger: 1, moyen: 2, lourd: 3 }[maColonne];
  for (const ligne of tableCharges.rows) {
    ligne.cells[numeroColonne].classList.add("ma-colonne");
  }
  tableCharges.rows[0].cells[numeroColonne].insertAdjacentHTML("beforeend", "<br><small>" + t("format.taCategorie", "ta catégorie") + "</small>");
}

// 7. Cacher ce qui est réservé aux duos, et ce qui est réservé aux relais
if (localStorage.getItem("format") !== "duo") {
  for (const element of document.querySelectorAll("[data-duo]")) {
    element.hidden = true;
  }
}
if (localStorage.getItem("format") !== "relais") {
  for (const element of document.querySelectorAll("[data-relais]")) {
    element.hidden = true;
  }
}

// 8. Le nom de l'application dans l'onglet du navigateur : « Planning · Tomyris »
if (!document.title.includes("Tomyris")) {
  document.title = document.title + " · Tomyris";
}

// ===== OUTIL DE TEST : À SUPPRIMER AVANT LA MISE EN LIGNE =====
const pied = document.querySelector("footer");
if (pied !== null) {
  const lienTest = document.createElement("a");
  lienTest.href = "#";
  lienTest.textContent = t("commun.test", "Réinitialiser l'application (test)");
  lienTest.className = "modifier";
  lienTest.addEventListener("click", function (evenement) {
    evenement.preventDefault();
    if (confirm(t("commun.testConfirmer", "Tout effacer et revenir à l'accueil ?"))) {
      localStorage.clear();
      location.href = "../index.html";
    }
  });
  pied.appendChild(lienTest);
}
// ===== FIN DE L'OUTIL DE TEST =====