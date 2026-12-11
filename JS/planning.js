// ===== Les données du planning =====
const nomsJours = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const typesSeances = ["Course d'endurance", "Course fractionnée", "Technique des stations", "Renforcement",
  "Enchaînement Hyrox", "Simulation", "Récupération active"];
const ressentis = ["Épuisant", "Dur", "Correct", "Bien", "Facile"];

// Le point nutrition, affiché sous les séances intenses
const pointNutrition =
  '<details class="nutrition"><summary>Point nutrition</summary><ul>' +
  "<li><strong>Avant :</strong> prends ton dernier repas 2 à 3 heures avant la séance. Si tu as faim plus tard, choisis une petite collation facile à digérer.</li>" +
  "<li><strong>Pendant :</strong> bois régulièrement par petites gorgées, surtout s'il fait chaud ou si la séance est longue.</li>" +
  "<li><strong>Séance longue ou très intense :</strong> une boisson d'effort, des électrolytes ou un gel apportant des glucides peuvent t'aider. Teste-les toujours à l'entraînement, jamais pour la première fois le jour de la course.</li>" +
  "<li><strong>Après :</strong> réhydrate-toi, puis prends un repas ou une collation avec des glucides et des protéines dans les heures qui suivent.</li>" +
  '</ul><p class="modifier">Conseils généraux, qui ne remplacent pas l\'avis d\'un professionnel de santé. ' +
  "Pour des conseils adaptés à toi, consulte un médecin ou un diététicien-nutritionniste.</p></details>";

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
  return new Date(texte + "T00:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

function dateCourte(date) {
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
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
    options += '<option value="' + dernier + '">' + nomsJours[j] + " " + dateCourte(date) + "</option>";
  }
  return '<label>Quel jour ?<select class="journal-date">' + options.replace('value="' + dernier + '"', 'value="' + dernier + '" selected') + "</select></label>";
}

function menuRessenti() {
  let options = "";
  for (let r = 0; r < ressentis.length; r++) {
    options += '<option value="' + (r + 1) + '"' + (r === 2 ? " selected" : "") + ">" + ressentis[r] + "</option>";
  }
  return '<label>Ressenti<select class="journal-ressenti">' + options + "</select></label>";
}

// La petite ligne sous le nom d'une séance notée
function statutEntree(entree) {
  if (entree.faite) {
    const jour = new Date(entree.date + "T00:00:00").toLocaleDateString("fr-FR", { weekday: "long" });
    return "Faite " + jour + " · " + ressentis[entree.ressenti - 1];
  }
  return "Pas faite";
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
  let html = '<div class="station"><h2>Créer mon planning</h2>';
  html += '<label>Combien de séances par semaine ?<select id="planning-nombre">' + options + "</select></label>";
  html += '<p class="modifier">Tu pourras changer ce nombre à tout moment, et faire tes séances les jours que tu veux.</p>';
  if (format === "duo" || format === "relais") {
    html += "<p>D'habitude, vous vous entraînez :</p>";
    html += '<label><input type="radio" name="ensemble" value="oui" checked> Ensemble</label>';
    html += '<label><input type="radio" name="ensemble" value="non"> Séparément</label>';
  }
  html += '<button id="planning-creer">Créer mon planning</button></div>';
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
  const debut = new Date(planning.debut + "T00:00:00");
  const jourCourse = new Date(course.date + "T00:00:00");
  const nbSemaines = Math.round((lundiDe(jourCourse) - debut) / UNE_SEMAINE) + 1;

  if (nbSemaines < 1) {
    zone.innerHTML = '<p>Ta course est passée. Choisis ta prochaine course dans <a href="mon-parcours.html">Mon parcours</a>.</p>';
    return;
  }

  const phases = calculerPhases(nbSemaines, niveau);
  const semaineActuelle = Math.min(nbSemaines - 1, Math.max(0, Math.round((lundiDe(new Date()) - debut) / UNE_SEMAINE)));
  if (semaineAffichee === null) semaineAffichee = semaineActuelle;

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
  html += '<button id="semaine-avant" class="fleche" aria-label="Semaine précédente"' + (semaineAffichee === 0 ? " disabled" : "") + ">‹</button>";
  html += "<div><h2>Semaine " + (semaineAffichee + 1) + " sur " + nbSemaines + "</h2>";
  html += "<p>" + dateCourte(lundi) + " – " + dateCourte(dimanche) + " · " + phasesInfos[phase].nom;
  if (semaineAffichee === semaineActuelle) html += ' · <span class="cette-semaine">cette semaine</span>';
  html += "</p></div>";
  html += '<button id="semaine-apres" class="fleche" aria-label="Semaine suivante"' + (semaineAffichee === nbSemaines - 1 ? " disabled" : "") + ">›</button>";
  html += "</div>";

  // 2. La progression
  const joursRestants = Math.round((jourCourse - aujourdhuiMinuit()) / 86400000);
  html += '<div class="progression"><span>' + nbFaites + " sur " + seances.length + " faite" + (nbFaites > 1 ? "s" : "");
  if (notes.extras.length > 0) html += " · +" + notes.extras.length + " en plus";
  html += "</span><span>J-" + joursRestants + "</span></div>";
  html += '<div class="barre"><div style="width: ' + Math.min(100, Math.round(nbFaites / seances.length * 100)) + '%"></div></div>';

  // 3. Les messages importants
  if (semaineAffichee >= semaineActuelle && forme.etat !== "normal") {
    html += '<p class="adaptation">' + forme.texte + "</p>";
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
    html += '<p class="adaptation">Deux séances intenses le ' + jourEnLettres(doublon) + " : pense à bien récupérer avant la prochaine.</p>";
  }

  // 4. Les séances
  html += '<ul class="seances">';
  for (let i = 0; i < seances.length; i++) {
    const type = seances[i];
    const entree = notes.seances[i];
    let classes = intenses.includes(type) ? " intense" : "";
    let sousTitre = resumeSeance(type, optionsSeance);
    let corps = contenuSeance(type, optionsSeance);
    if (intenses.includes(type)) corps += pointNutrition;

    if (entree !== undefined) {
      classes += entree.faite ? " faite" : " manquee";
      sousTitre = statutEntree(entree);
      if (entree.note !== "") corps = '<p class="note">« ' + sansHtml(entree.note) + " »</p>" + corps;
      corps += '<a href="#" class="journal-retirer">Annuler ma réponse</a>';
    } else if (semaineCommencee) {
      corps += '<div class="journal-boutons">' +
        '<button class="journal-ouvrir" data-faite="oui">Je l\'ai faite</button>' +
        '<button class="secondaire journal-ouvrir" data-faite="non">Pas pu la faire</button></div>';
    } else {
      corps += '<p class="modifier">Tu pourras la noter à partir du ' + jourEnLettres(enTexte(lundi)) + ".</p>";
    }
    html += ligneSeance("s" + i, type, sousTitre, classes, corps);
  }
  for (let e = 0; e < notes.extras.length; e++) {
    const extra = notes.extras[e];
    let corps = "";
    if (extra.note !== "") corps += '<p class="note">« ' + sansHtml(extra.note) + " »</p>";
    corps += '<a href="#" class="extra-retirer">Supprimer cette séance</a>';
    const classes = " faite en-plus" + (intenses.includes(extra.type) ? " intense" : "");
    html += ligneSeance("e" + e, extra.type + ' <span class="badge badge-plus">En plus</span>', statutEntree(extra), classes, corps);
  }
  if (lundiDe(jourCourse).getTime() === lundi.getTime()) {
    html += '<li class="seance jour-course"><div class="seance-entete"><span class="rond" aria-hidden="true"></span>' +
      '<span class="seance-titre"><strong>Jour de course : ' + course.nom + "</strong><span>" + jourEnLettres(course.date) + "</span></span></div></li>";
  }
  html += "</ul>";

  if (semaineCommencee) {
    html += '<button id="extra-ouvrir" class="ajouter">+ Ajouter une séance</button>';
  }

  // 5. Les réglages, repliés
  let resumeReglages = planning.seancesParSemaine + " séance" + (planning.seancesParSemaine > 1 ? "s" : "") + "/sem.";
  resumeReglages += choix.sansMateriel ? " · sans matériel" : " · matériel habituel";
  if (format === "duo" || format === "relais") resumeReglages += choix.aDeux ? " · à deux" : " · seul·e";

  html += '<details class="reglages"' + (reglagesOuverts ? " open" : "") + ">";
  html += "<summary>Réglages <span>" + resumeReglages + "</span></summary>";
  html += "<p>" + nbSemaines + " semaine" + (nbSemaines > 1 ? "s" : "") + " jusqu'à " + course.nom + " · niveau " + niveau + "</p>";
  html += '<div class="frise">';
  for (const cle of ["base", "construction", "intensite", "affutage"]) {
    const nombre = phases.filter(function (p) { return p === cle; }).length;
    if (nombre > 0) {
      html += '<div class="frise-' + cle + '" style="flex: ' + nombre + '">' + phasesInfos[cle].nom + "</div>";
    }
  }
  html += "</div>";
  html += '<p class="modifier">Phase ' + phasesInfos[phase].nom + " : " + phasesInfos[phase].texte + "</p>";

  let options = "";
  for (let n = 1; n <= 10; n++) {
    options += '<option value="' + n + '"' + (n === planning.seancesParSemaine ? " selected" : "") + ">" + n + "</option>";
  }
  html += '<label>Séances par semaine<select id="planning-nombre">' + options + "</select></label>";
  html += '<label>Matériel aujourd\'hui<select id="jour-materiel">' +
    '<option value="habituel"' + (choix.sansMateriel ? "" : " selected") + ">Mon matériel habituel</option>" +
    '<option value="aucun"' + (choix.sansMateriel ? " selected" : "") + ">Sans matériel</option></select></label>";
  if (format === "duo" || format === "relais") {
    html += '<label>Aujourd\'hui, je m\'entraîne<select id="jour-ensemble">' +
      '<option value="seul"' + (choix.aDeux ? "" : " selected") + ">Seul·e</option>" +
      '<option value="deux"' + (choix.aDeux ? " selected" : "") + ">À deux</option></select></label>";
  }
  // Le profil sportif utilisé pour le planning
  const nomsTypes = { course: "plutôt course", equilibre: "course et salle", salle: "plutôt salle" };
  const nomsDurees = { 45: "45 min", 60: "1 h", 90: "1 h 30", 120: "2 h" };
  let texteProfil = (nomsDurees[profil.duree] || profil.duree + " min") + " par séance · " + nomsTypes[profil.type];
  if (profil.reprise === "course") texteProfil += " · reprise de la course";
  html += '<p class="modifier">Mon profil : ' + texteProfil + ' · <a href="questionnaire.html">Modifier</a></p>';
  html += '<p class="modifier">Fais tes séances dans l\'ordre et les jours que tu veux, en évitant d\'enchaîner deux séances intenses.</p>';
  html += '<a href="#" id="planning-modifier" class="modifier">Recommencer mon planning</a>';
  html += "</details>";

  html += '<p class="modifier">Ce planning est un guide général, pas l\'avis d\'un coach. Écoute ton corps, et consulte un professionnel de santé en cas de douleur.</p>';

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
        formulaire += '<label>Note (facultatif)<input type="text" class="journal-note" placeholder="Comment ça s\'est passé ?"></label>';
      } else {
        formulaire += '<label>Pourquoi ? (facultatif)<input type="text" class="journal-note" placeholder="Fatigue, blessure, manque de temps…"></label>';
      }
      formulaire += '<button class="journal-enregistrer">Enregistrer</button></div>';
      corps.insertAdjacentHTML("beforeend", formulaire);

      corps.querySelector(".journal-enregistrer").addEventListener("click", function () {
        const entree = { faite: faite, note: corps.querySelector(".journal-note").value.trim() };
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
        options += '<option value="' + type + '">' + type + "</option>";
      }
      boutonExtra.insertAdjacentHTML("afterend",
        '<div class="journal-formulaire station-plus">' +
        '<label>Type de séance<select class="extra-type">' + options + "</select></label>" +
        menuJours(lundi) + menuRessenti() +
        '<label>Note (facultatif)<input type="text" class="journal-note"></label>' +
        '<button class="extra-enregistrer">Ajouter</button></div>');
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
    if (confirm("Recommencer ton planning ? Ton journal sera effacé.")) {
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
if (course === null) {
  zone.innerHTML = '<p>Pour créer ton planning, choisis d\'abord ta prochaine course dans <a href="mon-parcours.html">Mon parcours</a>.</p>';
} else if (planning === null) {
  afficherFormulaire();
} else {
  afficherPlanning();
}
