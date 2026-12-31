// ===== La page d'une séance : noter ses séries =====
const zone = document.getElementById("seance");
const parametres = new URLSearchParams(location.search);
const ressentis = { facile: t("ressenti.facile", "Facile"), correct: t("ressenti.correct", "Correct"), dur: t("ressenti.dur", "Dur") };

// La séance en cours est enregistrée à chaque changement : rien n'est perdu si on ferme la page
let enCours = lire("lift-en-cours", null);

function sauver() {
  enregistrer("lift-en-cours", enCours);
}

// Appelée par le chrono de repos (repos.js)
function changerFinRepos(fin) {
  if (enCours === null) return;
  enCours.finRepos = fin;
  sauver();
}

// Combien de séries déjà notées, échauffement compris
function nbSeries(seance) {
  return seance.exercices.reduce(function (n, e) { return n + e.faites.length; }, 0);
}

function nouvelExercice(modele) {
  return { nom: modele.nom, series: modele.series, reps: modele.reps, note: "", faites: [] };
}

function commencer(modele) {
  enCours = {
    id: Date.now(), date: dateDuJour(), code: modele.code, nom: modele.nom,
    exercices: modele.exercices.map(nouvelExercice), ouvert: 0, finRepos: null
  };
  sauver();
  afficher();
}

// ----- L'affichage -----

// Le rappel de la dernière fois et le conseil
function blocDerniereFois(exercice) {
  const derniere = derniereFois(exercice.nom);
  if (derniere === null) {
    return '<p class="sous-titre">' + t("seance.premiereFois", "Première fois : choisis une charge qui te laisse 2 ou 3 répétitions de réserve.") + "</p>";
  }
  let html = '<div class="derniere-fois"><p><strong>' + t("seance.derniereFois", "La dernière fois") + "</strong> (" + dateCourte(derniere.date) + ") : " + resumerSeries(derniere.series) + "</p>";
  const conseil = conseilCharge(derniere.series, exercice.reps);
  if (conseil !== null) html += '<p class="conseil-' + conseil.sens + '"><strong>' + t("seance.conseil", "Conseil") + "</strong> : " + conseil.texte + "</p>";
  if (derniere.note !== "") html += '<p class="note">« ' + texteSur(derniere.note) + " »</p>";
  return html + "</div>";
}

// Les valeurs proposées dans les cases : la série d'avant, sinon la dernière fois avec le conseil
function valeursProposees(exercice) {
  const travail = seriesDeTravail(exercice);
  if (travail.length > 0) {
    const precedente = travail[travail.length - 1];
    return { charge: nombre(precedente.charge), reps: precedente.reps };
  }
  const cible = lireReps(exercice.reps);
  const derniere = derniereFois(exercice.nom);
  if (derniere !== null) {
    const conseil = conseilCharge(derniere.series, exercice.reps);
    const charge = conseil === null ? derniere.series[0].charge : conseil.charge;
    // Après une hausse, on repart du bas de la fourchette
    const reps = conseil !== null && conseil.sens === "monter" ? cible.mini : derniere.series[0].reps;
    return { charge: nombre(charge), reps: reps };
  }
  return { charge: "", reps: cible === null ? "" : cible.mini };
}

function listeSeries(exercice) {
  if (exercice.faites.length === 0) return "";
  let numero = 0;
  let html = '<ul class="chiffres">';
  exercice.faites.forEach(function (serie, i) {
    if (!serie.echauffement) numero++;
    const nom = serie.echauffement ? t("seance.echauffement", "Échauffement") : t("seance.serie", "Série {n}", { n: numero });
    html += "<li><span>" + nom + (serie.echauffement ? "" : "<small>" + ressentis[serie.ressenti] + "</small>") + "</span>" +
      "<span><strong>" + serie.reps + " × " + nomCharge(serie.charge) + "</strong>" +
      '<button class="supprimer" data-serie="' + i + '" aria-label="' + t("seance.supprimerSerie", "Supprimer cette série") + '">×</button></span></li>';
  });
  return html + "</ul>";
}

// Une case avec ses boutons − et +
function caseNombre(id, texte, valeur) {
  return '<div class="case-nombre"><label for="' + id + '">' + texte + "</label><div>" +
    '<button class="moins" data-case="' + id + '" aria-label="' + texte + ' : −">−</button>' +
    '<input type="text" inputmode="decimal" autocomplete="off" id="' + id + '" value="' + valeur + '">' +
    '<button class="plus" data-case="' + id + '" aria-label="' + texte + ' : +">+</button></div></div>';
}

function corpsExercice(exercice) {
  const valeurs = valeursProposees(exercice);
  let html = blocDerniereFois(exercice) + listeSeries(exercice);
  html += '<div class="saisie-serie">' + caseNombre("charge", t("seance.charge", "Charge (kg)"), valeurs.charge) +
    caseNombre("reps", t("seance.reps", "Répétitions"), valeurs.reps) + "</div>";
  html += '<p class="aide">' + t("seance.comment", "Série faite ? Touche comment c'était :") + "</p>";
  html += '<div class="ressentis">';
  for (const cle in ressentis) {
    html += '<button data-ressenti="' + cle + '">' + ressentis[cle] + "</button>";
  }
  html += "</div>";
  html += '<button class="secondaire petit" id="echauffement">' + t("seance.noterEchauffement", "Noter comme échauffement") + "</button>";
  html += '<p id="erreur-serie" class="erreur" role="alert"></p>';
  html += "<label>" + t("seance.note", "Note (facultatif)") + '<input type="text" id="note" value="' + texteSur(exercice.note) + '" placeholder="' + t("seance.noteExemple", "Réglage de la machine, prise, douleur…") + '"></label>';
  html += '<a href="#" class="modifier" id="retirer-exercice">' + t("seance.retirer", "Retirer cet exercice de la séance") + "</a>";
  return html;
}

function afficher() {
  document.getElementById("titre").innerHTML = nomSeance(enCours);
  let html = '<ul class="seances">';
  enCours.exercices.forEach(function (exercice, i) {
    const faites = seriesDeTravail(exercice).length;
    const ouvert = enCours.ouvert === i;
    const complet = faites >= exercice.series;
    html += '<li class="seance' + (ouvert ? " ouverte" : "") + (complet ? " faite" : "") + '" data-index="' + i + '">';
    html += '<button class="seance-entete" aria-expanded="' + ouvert + '"><span class="rond" aria-hidden="true"></span>' +
      '<span class="seance-titre"><strong>' + nomExercice(exercice.nom) + "</strong><span>" + exercice.series + " × " + nomReps(exercice.reps) +
      " · " + t("seance.faites", "{n} sur {total} faites", { n: faites, total: exercice.series }) + "</span></span>" +
      '<span class="chevron" aria-hidden="true">' + (ouvert ? "▴" : "▾") + "</span></button>";
    if (ouvert) html += '<div class="seance-corps">' + corpsExercice(exercice) + "</div>";
    html += "</li>";
  });
  html += "</ul>";

  html += '<details class="station" id="ajout"' + (enCours.exercices.length === 0 ? " open" : "") + "><summary>" + t("seance.ajouter", "Ajouter un exercice") + "</summary>" +
    "<label>" + t("creer.exercice", "Exercice") + '<input type="text" id="ajout-nom" list="exercices-connus" autocomplete="off"></label>' +
    '<datalist id="exercices-connus">' + tousLesExercices().map(function (nom) { return '<option value="' + nomExercice(nom) + '">'; }).join("") + "</datalist>" +
    '<div class="deux-cases"><label>' + t("creer.series", "Séries") + '<input type="number" id="ajout-series" min="1" max="10" value="3" inputmode="numeric"></label>' +
    "<label>" + t("creer.reps", "Répétitions visées") + '<input type="text" id="ajout-reps" value="8-10"></label></div>' +
    '<p id="erreur-ajout" class="erreur" role="alert"></p><button id="ajout-valider" class="secondaire">' + t("commun.ajouter", "Ajouter") + "</button></details>";

  html += '<p id="erreur-fin" class="erreur" role="alert"></p>';
  html += '<button id="terminer">' + t("seance.terminer", "Terminer la séance") + "</button>";
  html += '<a href="#" class="modifier" id="abandonner">' + t("seance.abandonner", "Abandonner sans enregistrer") + "</a>";
  zone.innerHTML = html;
  brancher();
}

// ----- Les actions -----

function noterSerie(ressenti) {
  const exercice = enCours.exercices[enCours.ouvert];
  const charge = lireNombre(document.getElementById("charge").value);
  const reps = lireNombre(document.getElementById("reps").value);
  const erreur = document.getElementById("erreur-serie");
  if (Number.isNaN(charge) || charge < 0 || charge > 1000) {
    erreur.textContent = t("seance.erreurCharge", "Indique la charge en kg. Au poids du corps, mets 0.");
    return;
  }
  if (!Number.isInteger(reps) || reps < 1 || reps > 200) {
    erreur.textContent = t("seance.erreurReps", "Indique le nombre de répétitions.");
    return;
  }
  exercice.faites.push({ charge: charge, reps: reps, ressenti: ressenti, echauffement: ressenti === null });

  // Toutes les séries prévues sont faites : on ouvre l'exercice suivant qui n'est pas fini
  const faites = seriesDeTravail(exercice).length;
  if (ressenti !== null && faites === exercice.series) {
    const suivant = enCours.exercices.findIndex(function (e, i) { return i > enCours.ouvert && seriesDeTravail(e).length < e.series; });
    if (suivant !== -1) enCours.ouvert = suivant;
  }

  // Le repos commence tout seul (sauf s'il est désactivé dans « Plus »)
  const duree = lire("lift-repos", 90);
  if (duree > 0) {
    preparerSon();
    enCours.finRepos = Date.now() + duree * 1000;
  }
  sauver();
  afficher();
  if (duree > 0) lancerRepos(enCours.finRepos);
}

function ajouterExercice() {
  const nomEcrit = document.getElementById("ajout-nom").value.trim();
  const series = Number(document.getElementById("ajout-series").value);
  const reps = document.getElementById("ajout-reps").value.trim();
  const erreur = document.getElementById("erreur-ajout");
  // En anglais, on retrouve le nom français d'un exercice connu : c'est lui qui est enregistré
  const connu = tousLesExercices().find(function (n) { return t("exo." + n, n).toLowerCase() === nomEcrit.toLowerCase(); });
  const nom = connu || nomEcrit;
  if (nom === "" || !Number.isInteger(series) || series < 1 || series > 10 || lireReps(reps) === null) {
    erreur.textContent = t("creer.erreurExercice", "Indique le nom, le nombre de séries (1 à 10) et les répétitions visées.");
    return;
  }
  if (enCours.exercices.some(function (e) { return e.nom === nom; })) {
    erreur.textContent = t("creer.erreurDouble", "Cet exercice est déjà dans la séance.");
    return;
  }
  enCours.exercices.push(nouvelExercice({ nom: nom, series: series, reps: reps }));
  enCours.ouvert = enCours.exercices.length - 1;
  sauver();
  afficher();
}

function terminer() {
  if (seriesFaites() === 0) {
    document.getElementById("erreur-fin").textContent = t("seance.erreurVide", "Note au moins une série de travail avant de terminer.");
    return;
  }
  const journal = lireJournal();
  journal.push({
    id: enCours.id, date: enCours.date, code: enCours.code, nom: enCours.nom,
    exercices: enCours.exercices.filter(function (e) { return e.faites.length > 0; }).map(function (e) {
      return { nom: e.nom, note: e.note, faites: e.faites };
    })
  });
  journal.sort(function (a, b) { return a.date === b.date ? a.id - b.id : (a.date < b.date ? -1 : 1); });
  enregistrer("lift-journal", journal);
  localStorage.removeItem("lift-en-cours");
  location.href = "suivi.html?fini=" + enCours.id;
}

function seriesFaites() {
  return enCours.exercices.reduce(function (n, e) { return n + seriesDeTravail(e).length; }, 0);
}

function brancher() {
  for (const entete of zone.querySelectorAll(".seance-entete")) {
    entete.addEventListener("click", function () {
      const index = Number(entete.closest("li").dataset.index);
      enCours.ouvert = enCours.ouvert === index ? null : index;
      sauver();
      afficher();
    });
  }
  document.getElementById("ajout-valider").addEventListener("click", ajouterExercice);
  document.getElementById("terminer").addEventListener("click", terminer);
  document.getElementById("abandonner").addEventListener("click", function (evenement) {
    evenement.preventDefault();
    if (nbSeries(enCours) === 0 || confirm(t("seance.confirmerAbandon", "Abandonner cette séance ? Les séries notées seront perdues."))) {
      localStorage.removeItem("lift-en-cours");
      location.href = "../index.html";
    }
  });
  if (enCours.ouvert === null || enCours.exercices[enCours.ouvert] === undefined) return;

  const exercice = enCours.exercices[enCours.ouvert];
  // Les boutons − et + : 1 répétition, ou 2,5 kg (1 kg sous 20 kg)
  for (const bouton of zone.querySelectorAll(".moins, .plus")) {
    bouton.addEventListener("click", function () {
      const champ = document.getElementById(bouton.dataset.case);
      const valeur = lireNombre(champ.value) || 0;
      const monte = bouton.classList.contains("plus");
      let ecart = 1;
      if (champ.id === "charge") ecart = valeur < 20 || (!monte && valeur === 20) ? 1 : 2.5;
      champ.value = nombre(Math.max(0, monte ? valeur + ecart : valeur - ecart));
    });
  }
  for (const bouton of zone.querySelectorAll("[data-ressenti]")) {
    bouton.addEventListener("click", function () { noterSerie(bouton.dataset.ressenti); });
  }
  document.getElementById("echauffement").addEventListener("click", function () { noterSerie(null); });
  document.getElementById("note").addEventListener("input", function () {
    exercice.note = this.value.trim();
    sauver();
  });
  for (const bouton of zone.querySelectorAll("[data-serie]")) {
    bouton.addEventListener("click", function () {
      exercice.faites.splice(Number(bouton.dataset.serie), 1);
      sauver();
      afficher();
    });
  }
  document.getElementById("retirer-exercice").addEventListener("click", function (evenement) {
    evenement.preventDefault();
    if (exercice.faites.length > 0 && !confirm(t("seance.confirmerRetrait", "Retirer cet exercice et ses séries ?"))) return;
    enCours.exercices.splice(enCours.ouvert, 1);
    enCours.ouvert = null;
    sauver();
    afficher();
  });
}

// ----- Garder l'écran allumé pendant la séance -----
async function garderEcranAllume() {
  if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
  try {
    await navigator.wakeLock.request("screen");
  } catch (erreur) {
    console.log("Impossible de garder l'écran allumé : " + erreur.message);
  }
}
document.addEventListener("visibilitychange", garderEcranAllume);

// ----- Au chargement -----
const code = parametres.get("s");
const demandee = code === "libre" ? { code: "libre", nom: "Séance libre", exercices: [] } : trouverSeance(code);

function reprendre() {
  afficher();
  if (enCours.finRepos !== null) {
    if (enCours.finRepos > Date.now()) lancerRepos(enCours.finRepos);
    else changerFinRepos(null);
  }
}

if (enCours !== null && (demandee === null || demandee.code === enCours.code)) {
  reprendre();
} else if (enCours !== null && nbSeries(enCours) > 0) {
  // Une autre séance est déjà commencée : on demande quoi faire
  document.getElementById("titre").innerHTML = nomSeance(demandee);
  zone.innerHTML = '<div class="station"><h2>' + t("accueil.enCours", "Séance en cours") + "</h2><p>" +
    t("seance.dejaCommencee", "Tu as déjà commencé « {nom} ».", { nom: nomSeance(enCours) }) + "</p>" +
    '<button id="reprendre">' + t("seance.reprendreAutre", "La reprendre") + "</button>" +
    '<button id="remplacer" class="secondaire">' + t("seance.remplacer", "L'abandonner et commencer celle-ci") + "</button></div>";
  document.getElementById("reprendre").addEventListener("click", reprendre);
  document.getElementById("remplacer").addEventListener("click", function () { commencer(demandee); });
} else if (demandee !== null) {
  commencer(demandee);
} else {
  location.replace("../index.html");
}
garderEcranAllume();
