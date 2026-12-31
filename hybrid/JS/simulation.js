// Les 16 étapes : une course, une station, huit fois
let stations = ["SkiErg – 1000 m", "Sled push – 50 m", "Sled pull – 50 m", "Burpee broad jumps – 80 m",
  t("simulation.rameur", "Rameur – 1000 m"), "Farmers carry – 200 m", t("simulation.fentes", "Fentes sandbag – 100 m"), t("simulation.wallBalls", "Wall balls – 100 rep")];
let distanceCourse = t("adaptive.km", "1 km");
// En Adaptive : les distances de ma division (par exemple « Rameur – 800 m »)
const adaptive = valeursAdaptive();
if (adaptive !== null) {
  stations = ["SkiErg – " + adaptive.ski.distance, "Sled push – " + adaptive.push.distance, "Sled pull – " + adaptive.pull.distance,
    "Burpee broad jumps – " + adaptive.burpees.distance, t("chargesAdaptive.row", "Rameur") + " – " + adaptive.row.distance,
    "Farmers carry – " + adaptive.farmer.distance, t("chargesAdaptive.fente", "Fentes sandbag") + " – " + adaptive.fente.distance,
    "Wall balls – " + adaptive.ball.distance];
  distanceCourse = adaptive.course.distance.replace("8 × ", "");
}
// Le chrono d'équipe (relais) : simulation.html?equipe=1
// Toute l'équipe sur un seul téléphone, d'après la répartition du répartiteur relais
const planRelais = JSON.parse(localStorage.getItem("planRelais"));
const modeEquipe = new URLSearchParams(location.search).get("equipe") === "1" &&
  planRelais !== null && Array.isArray(planRelais.repartition) && planRelais.repartition.length === 8;

// En relais, avec mes parties choisies : seulement mes 2 parties (4 étapes) ; en équipe, les 8 parties
const partiesRelais = modeEquipe ? null : mesPartiesRelais();

// La demi-simulation : simulation.html?demi=1 (les 4 premiers tours) ou ?demi=2 (les 4 derniers)
// C'est le bouton de la séance, dans le planning, qui ouvre la bonne moitié
const demiDemandee = new URLSearchParams(location.search).get("demi");
const demi = !modeEquipe && partiesRelais === null && (demiDemandee === "1" || demiDemandee === "2") ? Number(demiDemandee) : null;
const premierTour = demi === 2 ? 4 : 0;

const etapes = [];
for (let i = 0; i < 8; i++) {
  if (demi !== null && (i < premierTour || i >= premierTour + 4)) continue;
  if (partiesRelais !== null && !partiesRelais.includes(i)) continue;
  etapes.push(t("simulation.courseDistance", "Course {n} – {d}", { n: i + 1, d: distanceCourse }));
  etapes.push(stations[i]);
}

const bouton = document.getElementById("chrono-bouton");
const boutonPause = document.getElementById("chrono-pause");
const zoneNumero = document.getElementById("etape-numero");
const zoneNom = document.getElementById("etape-nom");
const carte = document.getElementById("chrono-carte");
const zoneProgression = document.getElementById("chrono-progression");
const zoneTotal = document.getElementById("chrono-total");
const zoneEtape = document.getElementById("chrono-etape");
const zoneSuivante = document.getElementById("etape-suivante");

// En duo, le plan de course enregistré (s'il existe) : qui fait combien sur chaque station
const planDuo = localStorage.getItem("format") === "duo" ? JSON.parse(localStorage.getItem("plan")) : null;
// Les noms des stations dans le plan, dans l'ordre de la course
const nomsPlan = ["SkiErg", "Sled push", "Sled pull", "Burpee broad jumps", "Rameur", "Farmers carry", "Fentes sandbag", "Wall balls"];
let zoneDuo = null;
if (planDuo !== null || modeEquipe) {
  zoneNom.insertAdjacentHTML("afterend", '<p id="etape-duo" class="etape-duo"></p>');
  zoneDuo = document.getElementById("etape-duo");
}

// La ligne « qui fait quoi » de l'étape en cours (duo seulement)
function texteDuo(index) {
  if (index % 2 === 0) {
    return t("simulation.duoCourse", "Courez ensemble");
  }
  const nom = nomsPlan[premierTour + (index - 1) / 2];
  const station = planDuo.stations.find(function (s) { return s.nom === nom; });
  if (station === undefined) return "";
  const u = " " + station.unite;
  const qui = station.partA >= station.partB ? "A" : "B";
  return t("simulation.duoStation", "A : {a} · B : {b} · {qui} commence", { a: station.partA + u, b: station.partB + u, qui: qui });
}

// Le prénom du coéquipier qui fait une partie (0 à 7)
function coureurDe(partie) {
  const numero = planRelais.repartition[partie];
  return planRelais.noms[numero] || t("relaisPage.coequipier", "Coéquipier {n}", { n: numero + 1 });
}

// La ligne « qui fait quoi » de l'étape en cours (chrono d'équipe)
function texteEquipe(index) {
  const partie = Math.floor(index / 2);
  const nom = coureurDe(partie);
  if (index % 2 === 1) {
    return partie === 7
      ? t("simulation.equipeFinale", "{nom} aux wall balls, puis toute l'équipe ensemble jusqu'à l'arrivée", { nom: nom })
      : t("simulation.equipeStation", "{nom} à la station", { nom: nom });
  }
  if (partie === 0) return t("simulation.equipeDepart", "{nom} prend le départ", { nom: nom });
  if (planRelais.repartition[partie] === planRelais.repartition[partie - 1]) return t("simulation.equipeEnchaine", "{nom} enchaîne", { nom: nom });
  return t("simulation.equipeRelais", "Passage de relais : {nom} part", { nom: nom });
}

// Un passage de relais : la carte s'illumine et le téléphone vibre
function signalRelais() {
  if ("vibrate" in navigator) navigator.vibrate([250, 120, 250]);
  carte.classList.remove("flash");
  void carte.offsetWidth;
  carte.classList.add("flash");
  setTimeout(function () {
    carte.classList.remove("flash");
  }, 800);
}

let indexEtape = -1;      // -1 : le chrono n'est pas lancé
let debut = 0;            // moment du départ, en millisecondes
let debutEtape = 0;       // moment du début de l'étape en cours
let temps = [];           // le temps de chaque étape terminée, en secondes
let intervalle = null;
let enPause = false;
let debutPause = 0;

// La barre de progression : 16 petits morceaux, un par étape
for (let i = 0; i < etapes.length; i++) {
  zoneProgression.insertAdjacentHTML("beforeend", "<span></span>");
}

// Garder l'écran allumé pendant la simulation
let verrouEcran = null;

async function garderEcranAllume() {
  if (!("wakeLock" in navigator)) {
    return;
  }
  try {
    verrouEcran = await navigator.wakeLock.request("screen");
  } catch (erreur) {
    console.log("Impossible de garder l'écran allumé : " + erreur.message);
  }
}

function libererEcran() {
  if (verrouEcran !== null) {
    verrouEcran.release();
    verrouEcran = null;
  }
}

// Si on quitte l'appli puis qu'on revient, le navigateur a relâché le verrou : on le redemande
document.addEventListener("visibilitychange", function () {
  const chronoEnCours = indexEtape >= 0 && indexEtape < etapes.length && !enPause;
  if (document.visibilityState === "visible" && chronoEnCours) {
    garderEcranAllume();
  }
});

// Mettre l'affichage à jour (appelée plusieurs fois par seconde)
function actualiser() {
  const maintenant = Date.now();
  zoneTotal.textContent = formaterChrono((maintenant - debut) / 1000);
  zoneEtape.textContent = formaterChrono((maintenant - debutEtape) / 1000);
}

function afficherEtape() {
  zoneNumero.textContent = t("simulation.etape", "Étape {n} sur {total}", { n: indexEtape + 1, total: etapes.length });
  zoneNom.textContent = etapes[indexEtape];
  if (zoneDuo !== null) zoneDuo.textContent = modeEquipe ? texteEquipe(indexEtape) : texteDuo(indexEtape);
  // Chrono d'équipe : un signal à chaque changement de coéquipier
  const partie = Math.floor(indexEtape / 2);
  if (modeEquipe && indexEtape % 2 === 0 && partie > 0 && planRelais.repartition[partie] !== planRelais.repartition[partie - 1]) {
    signalRelais();
  }

  // Une couleur pour la course, une autre pour les stations
  carte.classList.toggle("etape-course", indexEtape % 2 === 0);
  carte.classList.toggle("etape-station", indexEtape % 2 === 1);

  // Les étapes finies en plein, l'étape en cours plus claire
  const morceaux = zoneProgression.querySelectorAll("span");
  for (let i = 0; i < morceaux.length; i++) {
    morceaux[i].className = i < indexEtape ? "fini" : (i === indexEtape ? "en-cours" : "");
  }

  if (indexEtape + 1 < etapes.length) {
    let suivante = etapes[indexEtape + 1];
    if (modeEquipe) suivante += " · " + coureurDe(Math.floor((indexEtape + 1) / 2));
    zoneSuivante.textContent = t("simulation.ensuite", "Ensuite : {etape}", { etape: suivante });
    bouton.textContent = t("simulation.suivante", "Étape suivante");
  } else {
    zoneSuivante.textContent = t("simulation.derniere", "Dernière ligne droite !");
    bouton.textContent = t("simulation.arrivee", "Arrivée !");
  }
}

bouton.addEventListener("click", function () {
  const maintenant = Date.now();

  if (indexEtape === -1) {
    // Le départ
    debut = maintenant;
    debutEtape = maintenant;
    indexEtape = 0;
    intervalle = setInterval(actualiser, 30);
    boutonPause.hidden = false;
    document.body.classList.add("en-course");   // le menu disparaît pendant la simulation
    const lienEquipe = document.getElementById("lien-equipe");
    if (lienEquipe !== null) lienEquipe.remove();
    garderEcranAllume();
    afficherEtape();
    return;
  }

  // Fin de l'étape en cours
  temps.push((maintenant - debutEtape) / 1000);
  debutEtape = maintenant;
  indexEtape++;

  if (indexEtape === etapes.length) {
    terminer();
  } else {
    afficherEtape();
  }
});

boutonPause.addEventListener("click", function () {
  if (!enPause) {
    clearInterval(intervalle);
    debutPause = Date.now();
    enPause = true;
    boutonPause.textContent = t("simulation.reprendre", "Reprendre");
    carte.classList.add("en-pause");
    bouton.disabled = true;
    libererEcran();
  } else {
    // On décale les départs de la durée de la pause, pour qu'elle ne compte pas
    const dureePause = Date.now() - debutPause;
    debut += dureePause;
    debutEtape += dureePause;
    intervalle = setInterval(actualiser, 30);
    enPause = false;
    boutonPause.textContent = t("simulationPage.6", "Pause");
    carte.classList.remove("en-pause");
    bouton.disabled = false;
    garderEcranAllume();
  }
});

// Prévenir avant de quitter la page en pleine simulation
window.addEventListener("beforeunload", function (evenement) {
  if (indexEtape >= 0 && indexEtape < etapes.length) {
    evenement.preventDefault();
    evenement.returnValue = "";
  }
});

function terminer() {
  clearInterval(intervalle);
  libererEcran();
  bouton.hidden = true;
  boutonPause.hidden = true;
  document.body.classList.remove("en-course");
  carte.classList.remove("etape-course", "etape-station");
  for (const morceau of zoneProgression.querySelectorAll("span")) {
    morceau.className = "fini";
  }

  let total = 0;
  let totalCourse = 0;
  let totalStations = 0;
  let lignes = "";
  for (let i = 0; i < temps.length; i++) {
    total += temps[i];
    if (i % 2 === 0) {
      totalCourse += temps[i];
    } else {
      totalStations += temps[i];
    }
    lignes += "<li><span>" + etapes[i] + "</span><span>" + formaterChrono(temps[i]) + "</span></li>";
  }

  // Comparer avec la simulation précédente, s'il y en a une
  // (en relais, les simulations de mes parties sont rangées à part, et comparées seulement avec les mêmes parties)
  let cleSimulations = partiesRelais !== null ? "simulationsRelais" : "simulations";
  if (modeEquipe) cleSimulations = "simulationsEquipe";
  if (demi !== null) cleSimulations = "demiSimulations";
  const simulations = JSON.parse(localStorage.getItem(cleSimulations)) || [];
  let comparables = simulations;
  if (partiesRelais !== null) {
    comparables = simulations.filter(function (s) { return s.parties.join() === partiesRelais.join(); });
  }
  // Une demi-simulation se compare seulement avec la même moitié : les stations ne sont pas les mêmes
  if (demi !== null) {
    comparables = simulations.filter(function (s) { return s.moitie === demi; });
  }
  let comparaison = "";
  if (comparables.length > 0) {
    const ecart = total - comparables[comparables.length - 1].total;
    const signe = ecart < 0 ? "−" : "+";
    comparaison = '<span class="' + (ecart < 0 ? "gain" : "perte") + '">' + signe + formaterDuree(Math.abs(ecart)) + "</span>" + t("simulation.precedente", " par rapport à la précédente");
  }

  zoneNumero.textContent = demi !== null ? t("simulation.demiTerminee", "Demi-simulation terminée") : t("simulation.terminee", "Simulation terminée");
  zoneNom.textContent = t("simulation.bravo", "Bravo !");
  if (zoneDuo !== null) zoneDuo.hidden = true;
  zoneEtape.textContent = formaterChrono(total);
  document.querySelector(".chrono-label").hidden = true;
  zoneTotal.hidden = true;
  zoneSuivante.innerHTML = comparaison;

  // Chrono d'équipe : le temps de chaque coéquipier sur ses parties
  let blocEquipe = "";
  if (modeEquipe) {
    const parCoureur = [0, 0, 0, 0];
    for (let i = 0; i < temps.length; i++) {
      parCoureur[planRelais.repartition[Math.floor(i / 2)]] += temps[i];
    }
    let lignesEquipe = "";
    for (let p = 0; p < 4; p++) {
      const sesParties = [];
      planRelais.repartition.forEach(function (numero, partie) {
        if (numero === p) sesParties.push(partie + 1);
      });
      if (sesParties.length === 0) continue;
      const nom = (planRelais.noms[p] || t("relaisPage.coequipier", "Coéquipier {n}", { n: p + 1 })).replace(/</g, "&lt;");
      lignesEquipe += "<li><span>" + nom + "<br><small>" + t("simulation.equipeParties", "parties {liste}", { liste: sesParties.join(", ") }) + "</small></span><strong>" + formaterChrono(parCoureur[p]) + "</strong></li>";
    }
    blocEquipe = '<div class="station"><h2>' + t("simulation.equipeChacun", "Le temps de chacun") + '</h2><ul class="chiffres">' + lignesEquipe + "</ul></div>";
  }

  document.getElementById("chrono-resultat").innerHTML = blocEquipe +
    '<div class="station"><ul class="chiffres">' +
    "<li><span>" + t("commun.course", "Course à pied") + "</span><strong>" + formaterChrono(totalCourse) + "</strong></li>" +
    "<li><span>" + t("commun.stations", "Stations") + "</span><strong>" + formaterChrono(totalStations) + "</strong></li></ul>" +
    '<details class="detail"><summary>' + t("simulation.detailEtapes", "Détail des étapes") + '</summary><ul class="etapes">' + lignes + "</ul></details></div>" +
    (modeEquipe ? '<a href="relais.html" class="bouton">' + t("simulation.equipeRetour", "Retour au répartiteur relais") + "</a>"
      : '<a href="suivi.html" class="bouton">' + t("simulation.voirSuivi", "Voir mon suivi") + "</a>") +
    '<button class="secondaire" onclick="location.reload()">' + t("simulation.nouvelle", "Nouvelle simulation") + "</button>";

  // Enregistrer la simulation pour le suivi
  const nouvelle = { id: Date.now(), date: new Date().toISOString().slice(0, 10), total: total, temps: temps };
  if (partiesRelais !== null) nouvelle.parties = partiesRelais;
  if (demi !== null) nouvelle.moitie = demi;
  if (modeEquipe) {
    nouvelle.noms = planRelais.noms;
    nouvelle.repartition = planRelais.repartition;
  }
  simulations.push(nouvelle);
  if (demi !== null) trierParDate(simulations);
  localStorage.setItem(cleSimulations, JSON.stringify(simulations));
}

// Relais : on annonce le programme avant le départ
if (partiesRelais !== null) {
  zoneNumero.textContent = t("simulation.relaisIntro", "Tes 2 parties de relais : 2 × (1 km + 1 station)");
}
if (demi !== null) {
  document.querySelector("h1").textContent = t("simulation.demiTitre", "Demi-simulation");
  zoneNumero.textContent = nomMoitie(demi) + " · 4 × (" + distanceCourse + " + 1 station)";
}
if (modeEquipe) {
  zoneNumero.textContent = t("simulation.equipeIntro", "Toute l'équipe : 8 parties, un seul chrono");
  zoneDuo.textContent = texteEquipe(0);
}
// En relais, avec une répartition d'équipe : un lien pour chronométrer toute l'équipe
if (!modeEquipe && localStorage.getItem("format") === "relais" && planRelais !== null && Array.isArray(planRelais.repartition)) {
  bouton.insertAdjacentHTML("afterend", '<a href="simulation.html?equipe=1" class="bouton secondaire" id="lien-equipe">' + t("simulation.lienEquipe", "Chronométrer toute l'équipe") + "</a>");
}
