const niveau = localStorage.getItem("niveau");
const format = localStorage.getItem("format");
const division = localStorage.getItem("division");
const plan = JSON.parse(localStorage.getItem("plan"));
const zone = document.getElementById("cartes");

function majuscule(mot) {
  return mot.charAt(0).toUpperCase() + mot.slice(1);
}

function ajouterCarte(titre, contenu, lienModifier) {
  const carte = document.createElement("div");
  carte.className = "station";
  let html = "<h2>" + titre + "</h2>" + contenu;
  if (lienModifier !== null) {
    html += '<a href="' + lienModifier[0] + '" class="modifier">' + lienModifier[1] + '</a>';
  }
  carte.innerHTML = html;
  zone.appendChild(carte);
}

// ===== La carte « Ma prochaine séance », avec ou sans course =====
function afficherEntrainement() {
  const planning = JSON.parse(localStorage.getItem("planning"));
  const journal = JSON.parse(localStorage.getItem("journalPlanning")) || {};

  if (planning === null) {
    ajouterCarte(t("accueil.monEntrainement", "Mon entraînement"),
      "<p>" + t("accueil.pasDePlanning", "Tu n'as pas encore de planning.") + "</p>" +
      '<a href="planning.html" class="bouton">' + t("accueil.creerPlanning", "Créer mon planning") + "</a>",
      null);
  } else {
    const profil = lireProfil();
    const semaine = semaineEnCours(planning, course, niveau || "Confirmé", journal, profil);
    {
      // Compter les séances faites et trouver la prochaine à faire
      let nbFaites = 0;
      let prochaine = null;
      let occurrence = 0;
      for (let i = 0; i < semaine.seances.length; i++) {
        const entree = semaine.notes.seances[i];
        if (entree !== undefined && entree.faite) nbFaites++;
        if (entree === undefined && prochaine === null) {
          prochaine = semaine.seances[i];
          occurrence = semaine.seances.slice(0, i).filter(function (autre) { return autre === prochaine; }).length;
        }
      }

      let contenu = "";
      if (prochaine === null) {
        contenu += "<p>" + t("accueil.toutesNotees", "Toutes les séances de la semaine sont notées. Bravo !") + "</p>";
      } else {
        const resume = resumeSeance(prochaine, {
          phase: semaine.phase,
          numeroSemaine: semaine.numero,
          position: semaine.position,
          occurrence: occurrence,
          niveau: niveau || "Confirmé",
          sansMateriel: false,
          aDeux: false,
          profil: profil
        });
        contenu += '<p class="seance-du-jour"><strong>' + nomSeance(prochaine) + "</strong>";
        if (intenses.includes(prochaine)) contenu += '<span class="badge">' + t("commun.intense", "Intense") + '</span>';
        contenu += "<span>" + resume + "</span></p>";
      }
      contenu += '<div class="progression"><span>' + (nbFaites > 1 ? t("accueil.faites", "{n} sur {total} faites cette semaine", { n: nbFaites, total: semaine.seances.length }) : t("accueil.faite", "{n} sur {total} faite cette semaine", { n: nbFaites, total: semaine.seances.length })) + "</span>" +
        "<span>" + t("commun.semaine", "Semaine {n}", { n: semaine.numero + 1 }) + (semaine.semaineCourse !== null ? "/" + (semaine.semaineCourse + 1) : "") + " · " + phasesInfos[semaine.phase].nom + "</span></div>";
      contenu += '<div class="barre"><div style="width: ' + Math.min(100, Math.round(nbFaites / semaine.seances.length * 100)) + '%"></div></div>';
      contenu += '<a href="planning.html" class="bouton">' + (prochaine === null ? t("accueil.voirPlanning", "Voir mon planning") : t("accueil.ouvrirSeance", "Ouvrir ma séance")) + "</a>";
      ajouterCarte(t("accueil.prochaineSeance", "Ma prochaine séance"), contenu, null);
    }
  }

  // Le profil sportif n'a pas encore été rempli (ancienne version de l'application)
  if (localStorage.getItem("profil") === null) {
    ajouterCarte(t("accueil.profilSportif", "Mon profil sportif"),
      "<p>" + t("accueil.profilTexte", "Indique ton temps disponible par séance, ton profil et une éventuelle reprise après blessure : ton planning sera plus précis.") + "</p>" +
      '<a href="questionnaire.html" class="bouton secondaire">' + t("accueil.completerProfil", "Compléter mon profil") + "</a>",
      null);
  }
}

// Prochaine course
const course = JSON.parse(localStorage.getItem("course"));
const aujourdhui = new Date();
aujourdhui.setHours(0, 0, 0, 0);

// L'utilisateur a choisi « Pas de course prévue » : entraînement libre
const sansCourse = localStorage.getItem("sansCourse") === "oui";

if (course === null && sansCourse) {
  ajouterCarte(phasesInfos.libre.nom,
    '<p class="sous-titre">' + t("accueil.libreTexte", "Pas de course prévue : ton planning t'entraîne de façon complète et équilibrée, avec une simulation toutes les 6 semaines.") + "</p>" +
    '<button id="course-choisir" class="secondaire">' + t("accueil.choisirCourse", "Choisir une course") + "</button>",
    null);
  document.getElementById("course-choisir").addEventListener("click", function () {
    localStorage.removeItem("sansCourse");
    location.reload();
  });
  afficherEntrainement();
} else if (course === null) {
  let options = '<option value="" disabled selected>' + t("accueil.choisisCourse", "Choisis ta course") + "</option>";
  options += '<option value="aucune">' + t("accueil.pasDeCourse", "Pas de course prévue") + "</option>";
  for (let i = 0; i < coursesOfficielles.length; i++) {
    // On garde la course jusqu'à son dernier jour (le dernier jour du programme, s'il est publié)
    let dernierJour = coursesOfficielles[i].date;
    for (const categorie in coursesOfficielles[i].programme) {
      for (const jour of coursesOfficielles[i].programme[categorie]) {
        if (jour > dernierJour) dernierJour = jour;
      }
    }
    if (new Date(dernierJour + "T00:00:00") >= aujourdhui) {
      options += '<option value="' + i + '">' + coursesOfficielles[i].nom + '</option>';
    }
  }
  options += '<option value="autre">' + t("accueil.autreCourse", "Autre course") + "</option>";

    ajouterCarte(t("accueil.prochaineCourse", "Ma prochaine course"),
    "<label>" + t("accueil.course", "Course") + '<select id="course-choix">' + options + '</select></label>' +
    '<label id="course-nom-zone" hidden>' + t("accueil.nomCourse", "Nom de la course") + '<input type="text" id="course-nom"></label>' +
    '<div id="course-jours"></div>' +
    '<div id="course-date-zone">' +
      "<p>" + t("accueil.dateCourse", "Date de ma course") + "</p>" +
      '<div class="date-choix">' +
        '<select id="course-jour"></select>' +
        '<select id="course-mois"></select>' +
        '<select id="course-annee"></select>' +
      '</div>' +
      '<p class="modifier">' + t("accueil.plusieursJours", "Un Hyrox dure plusieurs jours : indique le jour où tu cours vraiment.") + "</p>" +
    '</div>' +
    '<p id="course-sans-texte" class="sous-titre" hidden>' + t("accueil.sansTexte", "Ton planning fonctionnera en entraînement libre, et passera en préparation dès que tu choisiras une course.") + "</p>" +
    '<p id="course-message"></p>' +
    '<button id="course-enregistrer">' + t("commun.enregistrer", "Enregistrer") + "</button>",
    null);

  const menuCourse = document.getElementById("course-choix");
  const menuJour = document.getElementById("course-jour");
  const menuMois = document.getElementById("course-mois");
  const menuAnnee = document.getElementById("course-annee");

  // Remplir les trois menus
  menuJour.innerHTML = '<option value="">' + t("accueil.jour", "Jour") + "</option>";
  for (let j = 1; j <= 31; j++) {
    menuJour.innerHTML += '<option value="' + String(j).padStart(2, "0") + '">' + j + '</option>';
  }
  menuMois.innerHTML = '<option value="">' + t("accueil.mois", "Mois") + "</option>";
  for (let m = 0; m < 12; m++) {
    menuMois.innerHTML += '<option value="' + String(m + 1).padStart(2, "0") + '">' + new Date(2000, m, 1).toLocaleDateString(localeDates, { month: "long" }) + '</option>';
  }
  menuAnnee.innerHTML = '<option value="">' + t("accueil.annee", "Année") + "</option>";
  const anneeActuelle = aujourdhui.getFullYear();
  for (let a = anneeActuelle; a <= anneeActuelle + 2; a++) {
    menuAnnee.innerHTML += '<option value="' + a + '">' + a + '</option>';
  }

  // Placer une date "2027-05-12" dans les trois menus
  function ecrireDate(texte) {
    const morceaux = texte.split("-");
    menuAnnee.value = morceaux[0];
    menuMois.value = morceaux[1];
    menuJour.value = morceaux[2];
  }

  // Lire les trois menus et refaire une date "2027-05-12"
  function lireDate() {
    if (menuJour.value === "" || menuMois.value === "" || menuAnnee.value === "") {
      return "";
    }
    return menuAnnee.value + "-" + menuMois.value + "-" + menuJour.value;
  }
  
  // Écrire une date "2026-12-18" en toutes lettres : "vendredi 18 décembre"
  function dateEnLettres(texte) {
    const date = new Date(texte + "T00:00:00");
    return date.toLocaleDateString(localeDates, { weekday: "long", day: "numeric", month: "long" });
  }

  // Proposer les jours de passage de la catégorie enregistrée
  function afficherJours(courseChoisie) {
    const zoneJours = document.getElementById("course-jours");
    zoneJours.innerHTML = "";

    if (format === null) {
      return;
    }
    if (!courseChoisie.programme) {
      zoneJours.innerHTML = '<p class="modifier">' + t("accueil.programmeBientot", "Le programme jour par jour arrive bientôt. En attendant, choisis ta date parmi les jours de la course.") + "</p>";
      return;
    }

    // Les jours de ma catégorie, sans ceux déjà passés
    const tousLesJours = courseChoisie.programme[format + "-" + division];
    const jours = tousLesJours
      ? tousLesJours.filter(function (jour) { return new Date(jour + "T00:00:00") >= aujourdhui; })
      : null;
    if (!jours || jours.length === 0) {
      zoneJours.innerHTML = '<p class="modifier">' + t("accueil.joursNonPublies", "Les jours de ta catégorie ne sont pas encore publiés : choisis ta date toi-même.") + "</p>";
      return;
    }

    // Un programme provisoire peut encore changer : on le signale
    const avertissement = courseChoisie.provisoire
      ? '<p class="modifier">' + t("accueil.provisoire", "Programme provisoire, susceptible de changer : vérifie ton jour sur le site officiel.") + "</p>"
      : "";

    if (jours.length === 1) {
      ecrireDate(jours[0]);
      zoneJours.innerHTML = "<p>" + t("accueil.unJour", "Ta catégorie court le {date}.", { date: dateEnLettres(jours[0]) }) + "</p>" + avertissement;
      return;
    }

    zoneJours.innerHTML = "<p>" + t("accueil.plusieursJoursCategorie", "Ta catégorie court plusieurs jours : choisis le tien.") + "</p>" + avertissement;
    for (const jour of jours) {
      const boutonJour = document.createElement("button");
      boutonJour.type = "button";
      boutonJour.className = "jour";
      boutonJour.textContent = dateEnLettres(jour);
      boutonJour.addEventListener("click", function () {
        ecrireDate(jour);
        for (const autre of zoneJours.querySelectorAll(".jour")) {
          autre.classList.remove("choisi");
        }
        boutonJour.classList.add("choisi");
      });
      zoneJours.appendChild(boutonJour);
    }
  }

  menuCourse.addEventListener("change", function () {
    // « Pas de course prévue » : pas besoin de date
    const aucune = menuCourse.value === "aucune";
    document.getElementById("course-date-zone").hidden = aucune;
    document.getElementById("course-sans-texte").hidden = !aucune;
    if (aucune) {
      document.getElementById("course-nom-zone").hidden = true;
      document.getElementById("course-jours").innerHTML = "";
    } else if (menuCourse.value === "autre") {
      document.getElementById("course-nom-zone").hidden = false;
      menuJour.value = "";
      menuMois.value = "";
      menuAnnee.value = "";
      document.getElementById("course-jours").innerHTML = "";
    } else {
      document.getElementById("course-nom-zone").hidden = true;
      ecrireDate(coursesOfficielles[Number(menuCourse.value)].date);
      afficherJours(coursesOfficielles[Number(menuCourse.value)]);
    }
  });

  document.getElementById("course-enregistrer").addEventListener("click", function () {
    const message = document.getElementById("course-message");

    if (menuCourse.value === "aucune") {
      localStorage.setItem("sansCourse", "oui");
      location.reload();
      return;
    }
    const date = lireDate();

    if (menuCourse.value === "" || date === "") {
      message.textContent = t("accueil.erreurCourse", "Choisis une course et une date complète.");
      return;
    }

    const verification = new Date(date + "T00:00:00");
    if (verification.getDate() !== Number(menuJour.value)) {
      message.textContent = t("accueil.dateInexistante", "Cette date n'existe pas.");
      return;
    }

    let nom;
    if (menuCourse.value === "autre") {
      nom = document.getElementById("course-nom").value || t("accueil.maCourse", "Ma course");
    } else {
      nom = coursesOfficielles[Number(menuCourse.value)].nom;
    }
    localStorage.setItem("course", JSON.stringify({ nom: nom, date: date }));
    localStorage.removeItem("sansCourse");

    // Si un planning existe déjà, il bascule en préparation à partir de cette semaine
    const planningExistant = JSON.parse(localStorage.getItem("planning"));
    if (planningExistant !== null) {
      planningExistant.bascule = Math.max(0, Math.round((lundiDe(new Date()) - new Date(planningExistant.debut + "T00:00:00")) / UNE_SEMAINE));
      localStorage.setItem("planning", JSON.stringify(planningExistant));
    }
    location.reload();
  });

  // Sans course, on peut quand même s'entraîner
  afficherEntrainement();
} else {
  // ===== 1. La course : le compte à rebours =====
  const jourCourse = new Date(course.date + "T00:00:00");
  const jours = Math.round((jourCourse - aujourdhui) / (1000 * 60 * 60 * 24));

  let compte;
  if (jours > 1) {
    compte = t("accueil.compteJours", "{n} jours", { n: jours });
  } else if (jours === 1) {
    compte = t("accueil.demain", "C'est demain !");
  } else if (jours === 0) {
    compte = t("accueil.aujourdhui", "C'est aujourd'hui !");
  } else {
    compte = t("accueil.passee", "Course passée");
  }

  const dateLisible = jourCourse.toLocaleDateString(localeDates, { day: "numeric", month: "long", year: "numeric" });
  let profil = dateLisible;
  if (format !== null) profil += " · " + nomCategorie(format, division);
  if (niveau !== null) profil += " · " + nomNiveau(niveau);

  ajouterCarte(course.nom,
    '<p class="compte">' + compte + "</p>" +
    '<p class="sous-titre">' + profil + "</p>" +
    // La dernière ligne droite : à 10 jours ou moins, l'accès à « Ma semaine de course »
    (jours >= 0 && jours <= 10 ? '<a href="semaine-course.html" class="bouton">' + t("accueil.semaineCourse", "Ma semaine de course") + "</a>" : "") +
    '<a href="#" id="course-changer" class="modifier">' + t("accueil.changerCourse", "Changer de course") + "</a>",
    null);

  document.getElementById("course-changer").addEventListener("click", function (evenement) {
    evenement.preventDefault();
    if (confirm(t("accueil.confirmerChanger", "Changer de course ? Ton objectif sera effacé."))) {
      localStorage.removeItem("course");
      location.reload();
    }
  });

  // ===== 2. Ma prochaine séance =====
  afficherEntrainement();

  // ===== 3. Mon objectif =====
  // 192 secondes -> "3 min 12"
  function formaterEcart(secondes) {
    const minutes = Math.floor(secondes / 60);
    const reste = Math.floor(secondes % 60);
    return minutes + " min " + String(reste).padStart(2, "0");
  }

  // Mon record dans ma catégorie actuelle
  const mesTemps = JSON.parse(localStorage.getItem("temps")) || [];
  let record = null;
  if (format !== null) {
    const maCategorie = majuscule(format) + " – " + division;
    for (const temps of mesTemps) {
      if (temps.categorie === maCategorie && (record === null || temps.secondes < record)) {
        record = temps.secondes;
      }
    }
  }
  const simulations = JSON.parse(localStorage.getItem("simulations")) || [];

  let blocObjectif;
  if (course.objectif === undefined) {
    blocObjectif =
      "<p>" + t("accueil.quelTemps", "Quel temps vises-tu ?") + "</p>" +
      '<div class="date-choix">' +
        '<input type="number" id="objectif-h" min="0" placeholder="h" inputmode="numeric">' +
        '<input type="number" id="objectif-m" min="0" max="59" placeholder="min" inputmode="numeric">' +
        '<input type="number" id="objectif-s" min="0" max="59" placeholder="s" inputmode="numeric">' +
      "</div>" +
      '<p id="objectif-message"></p>' +
      '<button id="objectif-enregistrer" class="secondaire">' + t("accueil.fixerObjectif", "Fixer mon objectif") + "</button>";
  } else {
    blocObjectif = '<p class="temps-total">' + formaterDuree(course.objectif) + "</p>";
    blocObjectif += '<ul class="chiffres">';

    // La prédiction, si j'ai fait au moins une simulation
    if (simulations.length > 0) {
      const prediction = calculerPrediction(simulations, course).temps;
      const ecart = prediction - course.objectif;
      blocObjectif += "<li><span>" + t("accueil.prediction", "Ma prédiction") + "</span><strong>" + formaterDuree(prediction) + "</strong></li>";
      if (ecart > 0) {
        blocObjectif += '<li><span>' + t("accueil.ilManque", "Il me manque") + '</span><strong class="perte">' + formaterEcart(ecart) + "</strong></li>";
      } else {
        blocObjectif += '<li><span>' + t("accueil.ceRythme", "À ce rythme") + '</span><strong class="gain">' + t("accueil.atteint", "objectif atteint") + "</strong></li>";
      }
    } else {
      blocObjectif += '<li><span>' + t("accueil.prediction", "Ma prédiction") + '</span><a href="simulation.html">' + t("accueil.faireSimulation", "Faire une simulation") + "</a></li>";
    }

    // Le record en course officielle
    if (record !== null) {
      blocObjectif += "<li><span>" + t("accueil.record", "Mon record") + "</span><strong>" + formaterDuree(record) + "</strong></li>";
    }
    blocObjectif += "</ul>";
    blocObjectif += '<a href="#" id="objectif-modifier" class="modifier">' + t("accueil.modifierObjectif", "Modifier mon objectif") + "</a>";
  }
  ajouterCarte(t("accueil.objectif", "Mon objectif"), blocObjectif, null);

  if (course.objectif === undefined) {
    document.getElementById("objectif-enregistrer").addEventListener("click", function () {
      const heures = Number(document.getElementById("objectif-h").value);
      const minutes = Number(document.getElementById("objectif-m").value);
      const secondes = Number(document.getElementById("objectif-s").value);
      const total = heures * 3600 + minutes * 60 + secondes;

      if (minutes > 59 || secondes > 59 || total <= 0) {
        document.getElementById("objectif-message").textContent = t("accueil.tempsValide", "Indique un temps valide.");
        return;
      }
      course.objectif = total;
      localStorage.setItem("course", JSON.stringify(course));
      location.reload();
    });
  } else {
    document.getElementById("objectif-modifier").addEventListener("click", function (evenement) {
      evenement.preventDefault();
      delete course.objectif;
      localStorage.setItem("course", JSON.stringify(course));
      location.reload();
    });
  }

}

// ===== Duo : notre plan de course, avec ou sans course prévue =====
if (format === "duo") {
  if (plan === null) {
    ajouterCarte(t("plus.notrePlan", "Notre plan de course"),
      "<p>" + t("accueil.planTexte", "Calculez qui fait quoi sur chaque station.") + "</p>" +
      '<a href="repartiteur.html" class="bouton secondaire">' + t("accueil.calculerPartage", "Calculer notre partage") + "</a>",
      null);
  } else {
    // Qui commence sur combien de stations
    let commenceA = 0;
    for (const station of plan.stations) {
      if (station.partA >= station.partB) commenceA++;
    }
    ajouterCarte(t("plus.notrePlan", "Notre plan de course"),
      "<p>" + t("accueil.planResume", "Plan enregistré pour {n} stations : A commence sur {a}, B sur {b}.", { n: plan.stations.length, a: commenceA, b: plan.stations.length - commenceA }) + "</p>" +
      '<a href="plan.html" class="bouton secondaire">' + t("accueil.voirPlan", "Voir notre plan") + "</a>",
      null);
  }
}

// ===== Relais : mes parties =====
if (format === "relais") {
  const parties = mesPartiesRelais();
  let contenu;
  if (parties === null) {
    contenu = "<p>" + t("accueil.partiesPasEncore", "Ton équipe n'a pas encore choisi qui fait quoi : ton planning travaille toutes les stations en attendant.") + "</p>" +
      '<a href="parties.html" class="bouton secondaire">' + t("accueil.choisirParties", "Choisir mes parties") + "</a>" +
      '<a href="relais.html" class="modifier">' + t("relaisPage.titre", "Répartiteur relais") + "</a>";
  } else {
    contenu = '<ul class="chiffres">' + parties.map(function (numero) {
      return "<li><span>" + nomPartie(numero) + "</span></li>";
    }).join("") + "</ul>" +
      '<a href="parties.html" class="modifier">' + t("accueil.modifierParties", "Modifier mes parties") + "</a>";
  }
  ajouterCarte(t("partiesPage.titre", "Mes parties de relais"), contenu, null);
}
