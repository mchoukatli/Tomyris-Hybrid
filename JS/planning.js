// ===== Les données du planning =====
const typesSeances = ["Course d'endurance", "Course fractionnée", "Technique des stations", "Renforcement",
  "Muscu – Push", "Muscu – Pull", "Muscu – Jambes", "Muscu – Face postérieure", "Muscu – Haut du corps",
  "Enchaînement Hyrox", "Simulation", "Récupération active", "Test d'allure"];
const ressentis = [t("ressenti.1", "Épuisant"), t("ressenti.2", "Dur"), t("ressenti.3", "Correct"), t("ressenti.4", "Bien"), t("ressenti.5", "Facile")];

// Le point nutrition, affiché sous les séances intenses
const pointNutrition =
  '<details class="nutrition"><summary>' + t("nutrition.titre", "Point nutrition") + "</summary><ul>" +
  "<li>" + t("nutrition.avant", "<strong>Avant :</strong> prends ton dernier repas 2 à 3 heures avant la séance. Si tu as faim plus tard, choisis une petite collation facile à digérer.") + "</li>" +
  "<li>" + t("nutrition.pendant", "<strong>Pendant :</strong> bois régulièrement par petites gorgées, surtout s'il fait chaud ou si la séance est longue.") + "</li>" +
  "<li>" + t("nutrition.long", "<strong>Séance longue ou très intense :</strong> une boisson d'effort, des électrolytes ou un gel apportant des glucides peuvent t'aider. Teste-les toujours à l'entraînement, jamais pour la première fois le jour de la course.") + "</li>" +
  "<li>" + t("nutrition.apres", "<strong>Après :</strong> réhydrate-toi, puis prends un repas ou une collation avec des glucides et des protéines dans les heures qui suivent.") + "</li>" +
  '</ul><p class="modifier">' + t("nutrition.avertissement", "Conseils généraux, qui ne remplacent pas l'avis d'un professionnel de santé. Pour des conseils adaptés à toi, consulte un médecin ou un diététicien-nutritionniste.") + "</p></details>";

const zone = document.getElementById("planning");
const course = JSON.parse(localStorage.getItem("course"));
const niveau = localStorage.getItem("niveau") || "Confirmé";
const format = localStorage.getItem("format");
const profil = lireProfil();
let planning = JSON.parse(localStorage.getItem("planning"));
let journal = JSON.parse(localStorage.getItem("journalPlanning")) || {};
let semaineAffichee = null;
let seanceOuverte = "auto";   // la séance dépliée : "s0", "e1"… ou "auto" pour la prochaine à faire
let reglagesOuverts = false;

// Les choix du jour (matériel, seul ou à deux) : ils ne valent que pour aujourd'hui
let jourChoisi = JSON.parse(localStorage.getItem("choixDuJour"));

// Ancien planning (avec des jours fixes) : on garde seulement le nombre de séances
if (planning !== null && planning.jours !== undefined) {
  planning.seancesParSemaine = planning.jours.length;
  delete planning.jours;
  localStorage.setItem("planning", JSON.stringify(planning));
}

// ===== Les outils =====
// "2026-11-30" -> "lundi 30 novembre"
function jourEnLettres(texte) {
  return new Date(texte + "T00:00:00").toLocaleDateString(localeDates, { weekday: "long", day: "numeric", month: "long" });
}

function dateCourte(date) {
  return date.toLocaleDateString(localeDates, { day: "numeric", month: "long" });
}

// Empêcher le texte d'une note d'être lu comme du HTML
function sansHtml(texte) {
  return texte.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function choixDuJour() {
  const aujourdhui = enTexte(aujourdhuiMinuit());
  if (jourChoisi === null || jourChoisi.date !== aujourdhui) {
    jourChoisi = { date: aujourdhui, sansMateriel: false, aDeux: planning.ensemble === true };
  }
  return jourChoisi;
}

function sauverJournal() {
  localStorage.setItem("journalPlanning", JSON.stringify(journal));
}

// Le journal d'une semaine : { seances: { "0": entrée, ... }, extras: [ ... ] }
function journalDeLaSemaine(numero) {
  if (journal[numero] === undefined) {
    journal[numero] = { seances: {}, extras: [] };
  }
  return journal[numero];
}

// ===== Les petits morceaux de formulaire =====

// Un menu avec les jours de la semaine, jusqu'à aujourd'hui
function menuJours(lundi) {
  const aujourdhui = aujourdhuiMinuit();
  let options = "";
  let dernier = "";
  for (let j = 0; j < 7; j++) {
    const date = ajouterJours(lundi, j);
    if (date > aujourdhui) break;
    dernier = enTexte(date);
    const nomJour = jourEnLettres(dernier);
    options += '<option value="' + dernier + '">' + nomJour.charAt(0).toUpperCase() + nomJour.slice(1) + "</option>";
  }
  return "<label>" + t("planning.quelJour", "Quel jour ?") + '<select class="journal-date">' + options.replace('value="' + dernier + '"', 'value="' + dernier + '" selected') + "</select></label>";
}

function menuRessenti() {
  let options = "";
  for (let r = 0; r < ressentis.length; r++) {
    options += '<option value="' + (r + 1) + '"' + (r === 2 ? " selected" : "") + ">" + ressentis[r] + "</option>";
  }
  return "<label>" + t("planning.ressenti", "Ressenti") + '<select class="journal-ressenti">' + options + "</select></label>";
}

// La petite ligne sous le nom d'une séance notée
function statutEntree(entree) {
  if (entree.faite) {
    const jour = new Date(entree.date + "T00:00:00").toLocaleDateString(localeDates, { weekday: "long" });
    return t("planning.faiteLe", "Faite {jour}", { jour: jour }) + " · " + ressentis[entree.ressenti - 1];
  }
  return t("planning.pasFaite", "Pas faite");
}

// Une ligne de la liste des séances
function ligneSeance(cle, type, sousTitre, classes, corps) {
  const ouverte = seanceOuverte === cle;
  let html = '<li class="seance' + classes + (ouverte ? " ouverte" : "") + '" data-cle="' + cle + '">';
  html += '<button class="seance-entete" aria-expanded="' + ouverte + '">';
  html += '<span class="rond" aria-hidden="true"></span>';
  html += '<span class="seance-titre"><strong>' + type + "</strong><span>" + sousTitre + "</span></span>";
  html += '<span class="chevron" aria-hidden="true">' + (ouverte ? "▴" : "▾") + "</span></button>";
  if (ouverte) html += '<div class="seance-corps">' + corps + "</div>";
  return html + "</li>";
}

// ===== L'affichage =====

function afficherFormulaire() {
  let options = "";
  for (let n = 1; n <= 10; n++) {
    options += '<option value="' + n + '"' + (n === 5 ? " selected" : "") + ">" + n + "</option>";
  }
  let html = '<div class="station"><h2>' + t("accueil.creerPlanning", "Créer mon planning") + "</h2>";
  html += "<label>" + t("planning.combien", "Combien de séances par semaine ?") + '<select id="planning-nombre">' + options + "</select></label>";
  html += '<p class="modifier">' + t("planning.changerNombre", "Tu pourras changer ce nombre à tout moment, et faire tes séances les jours que tu veux.") + "</p>";
  if (format === "duo" || format === "relais") {
    html += "<p>" + t("planning.habitude", "D'habitude, vous vous entraînez :") + "</p>";
    html += '<label><input type="radio" name="ensemble" value="oui" checked> ' + t("planning.ensemble", "Ensemble") + "</label>";
    html += '<label><input type="radio" name="ensemble" value="non"> ' + t("planning.separement", "Séparément") + "</label>";
  }
  html += '<button id="planning-creer">' + t("accueil.creerPlanning", "Créer mon planning") + "</button></div>";
  zone.innerHTML = html;

  document.getElementById("planning-creer").addEventListener("click", function () {
    const choixEnsemble = zone.querySelector('input[name="ensemble"]:checked');
    planning = {
      seancesParSemaine: Number(document.getElementById("planning-nombre").value),
      ensemble: choixEnsemble === null ? null : choixEnsemble.value === "oui",
      debut: enTexte(lundiDe(new Date()))
    };
    localStorage.setItem("planning", JSON.stringify(planning));
    afficherPlanning();
  });
}

function afficherPlanning() {
  // Le plan : entraînement libre, ou préparation jusqu'à la course (calculé dans calcul-planning.js)
  const plan = construirePlan(planning, course, niveau);
  const debut = plan.debut;
  const phases = plan.phases;
  const semaineActuelle = plan.semaineActuelle;
  const avecCourse = plan.semaineCourse !== null;
  if (semaineAffichee === null || semaineAffichee > plan.derniere) semaineAffichee = semaineActuelle;

  const phase = phases[semaineAffichee];
  let seances = seancesDeLaSemaine(phases, semaineAffichee, planning.seancesParSemaine, profil);
  const forme = etatForme(journal);
  if (semaineAffichee >= semaineActuelle && forme.etat === "fatigue") {
    seances = alleger(seances);
  }
  const lundi = ajouterJours(debut, semaineAffichee * 7);
  const dimanche = ajouterJours(lundi, 6);
  const semaineCommencee = lundi <= aujourdhuiMinuit();
  const notes = journalDeLaSemaine(semaineAffichee);
  const choix = choixDuJour();
  const optionsSeance = {
    phase: phase,
    numeroSemaine: semaineAffichee,
    position: positionDansPhase(phases, semaineAffichee),
    niveau: niveau,
    sansMateriel: choix.sansMateriel,
    aDeux: choix.aDeux,
    profil: profil
  };

  // Ouvrir tout seul la prochaine séance à faire de cette semaine
  if (seanceOuverte === "auto") {
    seanceOuverte = null;
    if (semaineAffichee === semaineActuelle) {
      for (let i = 0; i < seances.length; i++) {
        if (notes.seances[i] === undefined) {
          seanceOuverte = "s" + i;
          break;
        }
      }
    }
  }

  let nbFaites = 0;
  for (let i = 0; i < seances.length; i++) {
    if (notes.seances[i] !== undefined && notes.seances[i].faite) nbFaites++;
  }

  let html = "";

  // 1. L'en-tête : la semaine et les flèches
  html += '<div class="semaine-entete">';
  html += '<button id="semaine-avant" class="fleche" aria-label="' + t("planning.precedente", "Semaine précédente") + '"' + (semaineAffichee === 0 ? " disabled" : "") + ">‹</button>";
  html += "<div><h2>" + (avecCourse ? t("planning.semaineSur", "Semaine {n} sur {total}", { n: semaineAffichee + 1, total: plan.semaineCourse + 1 }) : t("commun.semaine", "Semaine {n}", { n: semaineAffichee + 1 })) + "</h2>";
  html += "<p>" + dateCourte(lundi) + " – " + dateCourte(dimanche) + " · " + phasesInfos[phase].nom;
  if (semaineAffichee === semaineActuelle) html += ' · <span class="cette-semaine">' + t("planning.cetteSemaine", "cette semaine") + "</span>";
  html += "</p></div>";
  html += '<button id="semaine-apres" class="fleche" aria-label="' + t("planning.suivante", "Semaine suivante") + '"' + (semaineAffichee === plan.derniere ? " disabled" : "") + ">›</button>";
  html += "</div>";

  // 2. La progression
  html += '<div class="progression"><span>' + (nbFaites > 1 ? t("planning.faites", "{n} sur {total} faites", { n: nbFaites, total: seances.length }) : t("planning.faite", "{n} sur {total} faite", { n: nbFaites, total: seances.length }));
  if (notes.extras.length > 0) html += t("planning.enPlus", " · +{n} en plus", { n: notes.extras.length });
  html += "</span>";
  if (avecCourse) {
    const joursRestants = Math.round((new Date(course.date + "T00:00:00") - aujourdhuiMinuit()) / 86400000);
    html += "<span>" + t("accueil.compte", "J-{n}", { n: joursRestants }) + "</span>";
  } else {
    html += '<span><a href="mon-parcours.html">' + t("accueil.choisirCourse", "Choisir une course") + "</a></span>";
  }
  html += "</div>";
  html += '<div class="barre"><div style="width: ' + Math.min(100, Math.round(nbFaites / seances.length * 100)) + '%"></div></div>';

  // 3. Les messages importants
  if (semaineAffichee >= semaineActuelle && forme.etat !== "normal") {
    html += '<p class="adaptation">' + forme.texte + "</p>";
  }
  if (profil.reprise === "course") {
    const semaineReprise = semaineDeReprise(semaineAffichee, profil);
    let etape = tFauteuil("reprise.etape1", "tu alternes course et marche, avec de moins en moins de marche.");
    if (semaineReprise >= REPRISE_CONTINU) etape = tFauteuil("reprise.etape2", "tu cours en continu, un peu plus longtemps chaque semaine.");
    if (semaineReprise >= REPRISE_RYTHME) etape = t("reprise.etape3", "le rythme revient, avec un premier fractionné souple.");
    if (semaineReprise >= REPRISE_PHASE) etape = t("reprise.etape4", "tu suis les séances de la phase, sans VMA. Si ton kiné ou ton médecin est d'accord, réponds « Non » à la question sur la blessure pour passer aux séances complètes.");
    html += '<p class="adaptation">' + t("reprise.semaine", "Reprise après blessure, semaine {n} : {etape}", { n: semaineReprise + 1, etape: etape }) +
      " " + t("reprise.modifier", '<a href="questionnaire.html">Modifier mon profil</a>') + "</p>";
  }
  const joursIntenses = {};
  let doublon = null;
  for (let i = 0; i < seances.length; i++) {
    const entree = notes.seances[i];
    if (entree !== undefined && entree.faite && intenses.includes(seances[i])) {
      if (joursIntenses[entree.date]) doublon = entree.date;
      joursIntenses[entree.date] = true;
    }
  }
  for (const extra of notes.extras) {
    if (intenses.includes(extra.type)) {
      if (joursIntenses[extra.date]) doublon = extra.date;
      joursIntenses[extra.date] = true;
    }
  }
  if (doublon !== null) {
    html += '<p class="adaptation">' + t("planning.doublon", "Deux séances intenses le {jour} : pense à bien récupérer avant la prochaine.", { jour: jourEnLettres(doublon) }) + "</p>";
  }

  // 4. Les séances, de la plus importante à la moins importante
  const bonus = nombreBonus(seances.length);
  html += '<ul class="seances">';
  for (let i = 0; i < seances.length; i++) {
    const type = seances[i];
    // Deux séances du même type dans la semaine : la 2e a un contenu différent
    optionsSeance.occurrence = seances.slice(0, i).filter(function (autre) { return autre === type; }).length;
    const entree = notes.seances[i];
    let classes = intenses.includes(type) ? " intense" : "";
    const estBonus = i >= seances.length - bonus;
    let sousTitre = resumeSeance(type, optionsSeance);
    let corps = contenuSeance(type, optionsSeance);
    if (intenses.includes(type)) corps += pointNutrition;

    if (entree !== undefined) {
      classes += entree.faite ? " faite" : " manquee";
      sousTitre = statutEntree(entree);
      if (entree.note !== "") corps = '<p class="note">« ' + sansHtml(entree.note) + " »</p>" + corps;
      corps += '<a href="#" class="journal-retirer">' + t("planning.annuler", "Annuler ma réponse") + "</a>";
    } else if (semaineCommencee) {
      corps += '<div class="journal-boutons">' +
        '<button class="journal-ouvrir" data-faite="oui">' + t("planning.jeLaiFaite", "Je l'ai faite") + "</button>" +
        '<button class="secondaire journal-ouvrir" data-faite="non">' + t("planning.pasPu", "Pas pu la faire") + "</button></div>";
    } else {
      corps += '<p class="modifier">' + t("planning.aPartirDu", "Tu pourras la noter à partir du {jour}.", { jour: jourEnLettres(enTexte(lundi)) }) + "</p>";
    }
    html += ligneSeance("s" + i, nomSeance(type) + (estBonus ? ' <span class="badge badge-bonus">' + t("planning.bonus", "Bonus") + "</span>" : ""), sousTitre, classes, corps);
  }
  for (let e = 0; e < notes.extras.length; e++) {
    const extra = notes.extras[e];
    let corps = "";
    if (extra.note !== "") corps += '<p class="note">« ' + sansHtml(extra.note) + " »</p>";
    corps += '<a href="#" class="extra-retirer">' + t("planning.supprimer", "Supprimer cette séance") + "</a>";
    const classes = " faite en-plus" + (intenses.includes(extra.type) ? " intense" : "");
    html += ligneSeance("e" + e, nomSeance(extra.type) + ' <span class="badge badge-plus">' + t("planning.badgePlus", "En plus") + "</span>", statutEntree(extra), classes, corps);
  }
  if (avecCourse && semaineAffichee === plan.semaineCourse) {
    html += '<li class="seance jour-course"><div class="seance-entete"><span class="rond" aria-hidden="true"></span>' +
      '<span class="seance-titre"><strong>' + t("planning.jourCourse", "Jour de course : {nom}", { nom: course.nom }) + "</strong><span>" + jourEnLettres(course.date) + "</span></span></div></li>";
  }
  html += "</ul>";
  if (bonus > 0) {
    html += '<p class="modifier">' + t("planning.bonusTexte", "Les séances sont rangées de la plus importante à la moins importante. Les séances « Bonus » sont un plus : si tu manques de temps ou d'envie cette semaine, ce sont elles que tu peux laisser de côté.") + "</p>";
  }

  if (semaineCommencee) {
    html += '<button id="extra-ouvrir" class="ajouter">' + t("planning.ajouter", "+ Ajouter une séance") + "</button>";
  }

  // 5. Les réglages, repliés
  let resumeReglages = planning.seancesParSemaine > 1 ? t("planning.nbSeances", "{n} séances/sem.", { n: planning.seancesParSemaine }) : t("planning.nbSeance", "{n} séance/sem.", { n: planning.seancesParSemaine });
  resumeReglages += " · " + (choix.sansMateriel ? t("planning.sansMateriel", "sans matériel") : t("planning.materielHabituel", "matériel habituel"));
  if (format === "duo" || format === "relais") resumeReglages += " · " + (choix.aDeux ? t("planning.aDeux", "à deux") : t("planning.seul", "seul·e"));

  html += '<details class="reglages"' + (reglagesOuverts ? " open" : "") + ">";
  html += "<summary>" + t("planning.reglages", "Réglages") + " <span>" + resumeReglages + "</span></summary>";
  if (avecCourse) {
    const nbSemaines = plan.semaineCourse - semaineActuelle + 1;
    html += "<p>" + (nbSemaines > 1 ? t("planning.semainesJusqua", "{n} semaines jusqu'à {nom}", { n: nbSemaines, nom: course.nom }) : t("planning.semaineJusqua", "{n} semaine jusqu'à {nom}", { n: nbSemaines, nom: course.nom })) + " · " + t("planning.niveau", "niveau {niveau}", { niveau: nomNiveau(niveau) }) + "</p>";
  } else {
    html += "<p>" + phasesInfos.libre.nom + " · " + t("planning.niveau", "niveau {niveau}", { niveau: nomNiveau(niveau) }) + "</p>";
  }
  html += '<div class="frise">';
  for (const cle of ["libre", "base", "construction", "intensite", "affutage"]) {
    const nombre = phases.filter(function (p) { return p === cle; }).length;
    if (nombre > 0) {
      html += '<div class="frise-' + cle + '" style="flex: ' + nombre + '">' + phasesInfos[cle].nom + "</div>";
    }
  }
  html += "</div>";
  html += '<p class="modifier">' + t("planning.phase", "Phase {nom} : {texte}", { nom: phasesInfos[phase].nom, texte: phasesInfos[phase].texte }) + "</p>";

  let options = "";
  for (let n = 1; n <= 10; n++) {
    options += '<option value="' + n + '"' + (n === planning.seancesParSemaine ? " selected" : "") + ">" + n + "</option>";
  }
  html += "<label>" + t("planning.parSemaine", "Séances par semaine") + '<select id="planning-nombre">' + options + "</select></label>";
  html += "<label>" + t("planning.materielAujourdhui", "Matériel aujourd'hui") + '<select id="jour-materiel">' +
    '<option value="habituel"' + (choix.sansMateriel ? "" : " selected") + ">" + t("planning.monMateriel", "Mon matériel habituel") + "</option>" +
    '<option value="aucun"' + (choix.sansMateriel ? " selected" : "") + ">" + t("planning.sansMaterielOption", "Sans matériel") + "</option></select></label>";
  if (format === "duo" || format === "relais") {
    html += "<label>" + t("planning.jeMEntraine", "Aujourd'hui, je m'entraîne") + '<select id="jour-ensemble">' +
      '<option value="seul"' + (choix.aDeux ? "" : " selected") + ">" + t("planning.seulOption", "Seul·e") + "</option>" +
      '<option value="deux"' + (choix.aDeux ? " selected" : "") + ">" + t("planning.deuxOption", "À deux") + "</option></select></label>";
  }
  // Le profil sportif utilisé pour le planning
  const nomsTypes = { course: t("planning.plutotCourse", "plutôt course"), equilibre: t("planning.courseSalle", "course et salle"), salle: t("planning.plutotSalle", "plutôt salle") };
  const nomsDurees = { 45: "45 min", 60: "1 h", 90: "1 h 30", 120: "2 h" };
  let texteProfil = t("planning.parSeance", "{duree} par séance", { duree: nomsDurees[profil.duree] || profil.duree + " min" }) + " · " + nomsTypes[profil.type];
  // L'objectif et le nombre de courses choisis
  const nomsObjectifs = { performance: t("planning.objPerf", "objectif performance"), mixte: t("planning.objMixte", "objectif Hyrox et physique"), physique: t("planning.objPhysique", "objectif physique d'abord") };
  texteProfil += " · " + nomsObjectifs[profil.objectif];
  if (profil.courses !== null) texteProfil += " · " + t("planning.nbCourses", "{n} course(s) par semaine", { n: profil.courses });
  if (profil.zones.length > 0) {
    const zonesLues = { genoux: t("zones.genoux", "Genoux"), dos: t("zones.dos", "Bas du dos"), epaules: t("zones.epaules", "Épaules"), poignets: t("zones.poignets", "Poignets"), chevilles: t("zones.chevilles", "Chevilles") };
    texteProfil += " · " + t("planning.zones", "à ménager : {zones}", { zones: profil.zones.map(function (z) { return zonesLues[z].toLowerCase(); }).join(", ") });
  }
  if (profil.reprise === "course") texteProfil += " · " + tFauteuil("planning.reprise", "reprise de la course");
  html += '<p class="modifier">' + t("planning.monProfil", "Mon profil : {profil}", { profil: texteProfil }) + ' · <a href="questionnaire.html">' + t("commun.modifier", "Modifier") + "</a></p>";
  html += '<p class="modifier">' + t("planning.ordreImportance", "Fais tes séances quand tu veux, de préférence dans l'ordre de la liste, en évitant d'enchaîner deux séances intenses le même jour.") + "</p>";
  html += '<a href="#" id="planning-modifier" class="modifier">' + t("planning.recommencer", "Recommencer mon planning") + "</a>";
  html += "</details>";

  html += '<p class="modifier">' + t("planning.avertissement", "Ce planning est un guide général, pas l'avis d'un coach. Écoute ton corps, et consulte un professionnel de santé en cas de douleur.") + "</p>";

  zone.innerHTML = html;

  // ===== Les actions =====

  // Ouvrir ou fermer une séance
  for (const entete of zone.querySelectorAll("button.seance-entete")) {
    entete.addEventListener("click", function () {
      const cle = entete.closest("li").dataset.cle;
      seanceOuverte = seanceOuverte === cle ? null : cle;
      afficherPlanning();
    });
  }

  // Noter une séance prévue : faite ou pas faite
  for (const bouton of zone.querySelectorAll(".journal-ouvrir")) {
    bouton.addEventListener("click", function () {
      const corps = bouton.closest(".seance-corps");
      const index = bouton.closest("li").dataset.cle.slice(1);
      const faite = bouton.dataset.faite === "oui";
      corps.querySelector(".journal-boutons").remove();

      let formulaire = '<div class="journal-formulaire">';
      if (faite) {
        formulaire += menuJours(lundi) + menuRessenti();
        formulaire += "<label>" + t("planning.note", "Note (facultatif)") + '<input type="text" class="journal-note" placeholder="' + t("planning.commentCa", "Comment ça s'est passé ?") + '"></label>';
      } else {
        formulaire += "<label>" + t("planning.pourquoi", "Pourquoi ? (facultatif)") + '<input type="text" class="journal-note" placeholder="' + t("planning.raisons", "Fatigue, blessure, manque de temps…") + '"></label>';
      }
      formulaire += '<button class="journal-enregistrer">' + t("commun.enregistrer", "Enregistrer") + "</button></div>";
      corps.insertAdjacentHTML("beforeend", formulaire);

      corps.querySelector(".journal-enregistrer").addEventListener("click", function () {
        const entree = { faite: faite, note: corps.querySelector(".journal-note").value.trim(), type: seances[index] };
        if (faite) {
          entree.date = corps.querySelector(".journal-date").value;
          entree.ressenti = Number(corps.querySelector(".journal-ressenti").value);
        } else {
          // Une séance manquée compte à la date du jour, ou au dimanche pour une semaine passée
          const auPlusTard = dimanche < aujourdhuiMinuit() ? dimanche : aujourdhuiMinuit();
          entree.date = enTexte(auPlusTard);
        }
        notes.seances[index] = entree;
        sauverJournal();
        seanceOuverte = "auto";   // on passe à la séance suivante
        afficherPlanning();
      });
    });
  }

  for (const lien of zone.querySelectorAll(".journal-retirer")) {
    lien.addEventListener("click", function (evenement) {
      evenement.preventDefault();
      delete notes.seances[lien.closest("li").dataset.cle.slice(1)];
      sauverJournal();
      afficherPlanning();
    });
  }

  // Ajouter une séance en plus
  const boutonExtra = document.getElementById("extra-ouvrir");
  if (boutonExtra !== null) {
    boutonExtra.addEventListener("click", function () {
      let options = "";
      for (const type of typesSeances) {
        options += '<option value="' + type + '">' + nomSeance(type) + "</option>";
      }
      boutonExtra.insertAdjacentHTML("afterend",
        '<div class="journal-formulaire station-plus">' +
        "<label>" + t("planning.type", "Type de séance") + '<select class="extra-type">' + options + "</select></label>" +
        menuJours(lundi) + menuRessenti() +
        "<label>" + t("planning.note", "Note (facultatif)") + '<input type="text" class="journal-note"></label>' +
        '<button class="extra-enregistrer">' + t("planning.ajouterBouton", "Ajouter") + "</button></div>");
      boutonExtra.remove();

      const formulaire = zone.querySelector(".station-plus");
      formulaire.querySelector(".extra-enregistrer").addEventListener("click", function () {
        notes.extras.push({
          type: formulaire.querySelector(".extra-type").value,
          faite: true,
          date: formulaire.querySelector(".journal-date").value,
          ressenti: Number(formulaire.querySelector(".journal-ressenti").value),
          note: formulaire.querySelector(".journal-note").value.trim()
        });
        sauverJournal();
        seanceOuverte = null;
        afficherPlanning();
      });
    });
  }

  for (const lien of zone.querySelectorAll(".extra-retirer")) {
    lien.addEventListener("click", function (evenement) {
      evenement.preventDefault();
      notes.extras.splice(Number(lien.closest("li").dataset.cle.slice(1)), 1);
      sauverJournal();
      seanceOuverte = null;
      afficherPlanning();
    });
  }

  // Changer de semaine
  document.getElementById("semaine-avant").addEventListener("click", function () {
    semaineAffichee--;
    seanceOuverte = "auto";
    afficherPlanning();
  });
  document.getElementById("semaine-apres").addEventListener("click", function () {
    semaineAffichee++;
    seanceOuverte = "auto";
    afficherPlanning();
  });

  // Les réglages : on retient s'ils sont ouverts
  zone.querySelector(".reglages").addEventListener("toggle", function () {
    reglagesOuverts = this.open;
  });

  document.getElementById("planning-nombre").addEventListener("change", function () {
    planning.seancesParSemaine = Number(this.value);
    localStorage.setItem("planning", JSON.stringify(planning));
    afficherPlanning();
  });

  document.getElementById("jour-materiel").addEventListener("change", function () {
    jourChoisi.sansMateriel = this.value === "aucun";
    localStorage.setItem("choixDuJour", JSON.stringify(jourChoisi));
    afficherPlanning();
  });
  const menuEnsemble = document.getElementById("jour-ensemble");
  if (menuEnsemble !== null) {
    menuEnsemble.addEventListener("change", function () {
      jourChoisi.aDeux = this.value === "deux";
      localStorage.setItem("choixDuJour", JSON.stringify(jourChoisi));
      afficherPlanning();
    });
  }

  document.getElementById("planning-modifier").addEventListener("click", function (evenement) {
    evenement.preventDefault();
    if (confirm(t("planning.confirmer", "Recommencer ton planning ? Ton journal sera effacé."))) {
      localStorage.removeItem("planning");
      localStorage.removeItem("journalPlanning");
      planning = null;
      journal = {};
      semaineAffichee = null;
      seanceOuverte = "auto";
      afficherFormulaire();
    }
  });
}

// ===== Au chargement de la page =====
// Pas besoin de course : sans course, le planning fonctionne en entraînement libre
if (planning === null) {
  afficherFormulaire();
} else {
  afficherPlanning();
}
