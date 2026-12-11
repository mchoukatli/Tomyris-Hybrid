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

// Prochaine course
const course = JSON.parse(localStorage.getItem("course"));
const aujourdhui = new Date();
aujourdhui.setHours(0, 0, 0, 0);

if (course === null) {
  let options = '<option value="" disabled selected>Choisis ta course</option>';
  for (let i = 0; i < coursesOfficielles.length; i++) {
    const debut = new Date(coursesOfficielles[i].date + "T00:00:00");
    if (debut >= aujourdhui) {
      options += '<option value="' + i + '">' + coursesOfficielles[i].nom + '</option>';
    }
  }
  options += '<option value="autre">Autre course</option>';

    ajouterCarte("Ma prochaine course",
    '<label>Course<select id="course-choix">' + options + '</select></label>' +
    '<label id="course-nom-zone" hidden>Nom de la course<input type="text" id="course-nom"></label>' +
    '<div id="course-jours"></div>' +
    '<p>Date de ma course</p>' +
    '<div class="date-choix">' +
      '<select id="course-jour"></select>' +
      '<select id="course-mois"></select>' +
      '<select id="course-annee"></select>' +
    '</div>' +
    '<p class="modifier">Un Hyrox dure plusieurs jours : indique le jour où tu cours vraiment.</p>' +
    '<p id="course-message"></p>' +
    '<button id="course-enregistrer">Enregistrer</button>',
    null);

  const menuCourse = document.getElementById("course-choix");
  const menuJour = document.getElementById("course-jour");
  const menuMois = document.getElementById("course-mois");
  const menuAnnee = document.getElementById("course-annee");
  const nomsMois = ["janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  // Remplir les trois menus
  menuJour.innerHTML = '<option value="">Jour</option>';
  for (let j = 1; j <= 31; j++) {
    menuJour.innerHTML += '<option value="' + String(j).padStart(2, "0") + '">' + j + '</option>';
  }
  menuMois.innerHTML = '<option value="">Mois</option>';
  for (let m = 0; m < 12; m++) {
    menuMois.innerHTML += '<option value="' + String(m + 1).padStart(2, "0") + '">' + nomsMois[m] + '</option>';
  }
  menuAnnee.innerHTML = '<option value="">Année</option>';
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
    return date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  }

  // Proposer les jours de passage de la catégorie enregistrée
  function afficherJours(courseChoisie) {
    const zoneJours = document.getElementById("course-jours");
    zoneJours.innerHTML = "";

    if (format === null) {
      return;
    }
    if (!courseChoisie.programme) {
      zoneJours.innerHTML = '<p class="modifier">Le programme de cette course n\'est pas encore publié : choisis ta date toi-même.</p>';
      return;
    }

    const jours = courseChoisie.programme[format + "-" + division];
    if (!jours) {
      zoneJours.innerHTML = '<p class="modifier">Ta catégorie n\'apparaît pas dans le programme : choisis ta date toi-même.</p>';
      return;
    }

    if (jours.length === 1) {
      ecrireDate(jours[0]);
      zoneJours.innerHTML = "<p>Ta catégorie court le " + dateEnLettres(jours[0]) + ".</p>";
      return;
    }

    zoneJours.innerHTML = "<p>Ta catégorie court plusieurs jours : choisis le tien.</p>";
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
    if (menuCourse.value === "autre") {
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
    const date = lireDate();

    if (menuCourse.value === "" || date === "") {
      message.textContent = "Choisis une course et une date complète.";
      return;
    }

    const verification = new Date(date + "T00:00:00");
    if (verification.getDate() !== Number(menuJour.value)) {
      message.textContent = "Cette date n'existe pas.";
      return;
    }

    let nom;
    if (menuCourse.value === "autre") {
      nom = document.getElementById("course-nom").value || "Ma course";
    } else {
      nom = coursesOfficielles[Number(menuCourse.value)].nom;
    }
    localStorage.setItem("course", JSON.stringify({ nom: nom, date: date }));
    location.reload();
  });
} else {
  // ===== 1. La course : le compte à rebours =====
  const jourCourse = new Date(course.date + "T00:00:00");
  const jours = Math.round((jourCourse - aujourdhui) / (1000 * 60 * 60 * 24));

  let compte;
  if (jours > 0) {
    compte = "J-" + jours;
  } else if (jours === 0) {
    compte = "C'est aujourd'hui !";
  } else {
    compte = "Course passée";
  }

  const dateLisible = jourCourse.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  let profil = dateLisible;
  if (format !== null) profil += " · " + majuscule(format) + " – " + division;
  if (niveau !== null) profil += " · " + niveau;

  ajouterCarte(course.nom,
    '<p class="compte">' + compte + "</p>" +
    '<p class="sous-titre">' + profil + "</p>" +
    '<a href="#" id="course-changer" class="modifier">Changer de course</a>',
    null);

  document.getElementById("course-changer").addEventListener("click", function (evenement) {
    evenement.preventDefault();
    if (confirm("Changer de course ? Ton objectif sera effacé.")) {
      localStorage.removeItem("course");
      location.reload();
    }
  });

  // ===== 2. Ma prochaine séance =====
  const planning = JSON.parse(localStorage.getItem("planning"));
  const journal = JSON.parse(localStorage.getItem("journalPlanning")) || {};

  if (planning === null) {
    ajouterCarte("Mon entraînement",
      "<p>Tu n'as pas encore de planning.</p>" +
      '<a href="planning.html" class="bouton">Créer mon planning</a>',
      null);
  } else {
    const profil = lireProfil();
    const semaine = semaineEnCours(planning, course, niveau || "Confirmé", journal, profil);
    if (semaine !== null) {
      // Compter les séances faites et trouver la prochaine à faire
      let nbFaites = 0;
      let prochaine = null;
      for (let i = 0; i < semaine.seances.length; i++) {
        const entree = semaine.notes.seances[i];
        if (entree !== undefined && entree.faite) nbFaites++;
        if (entree === undefined && prochaine === null) prochaine = semaine.seances[i];
      }

      let contenu = "";
      if (prochaine === null) {
        contenu += "<p>Toutes les séances de la semaine sont notées. Bravo !</p>";
      } else {
        const resume = resumeSeance(prochaine, {
          phase: semaine.phase,
          numeroSemaine: semaine.numero,
          niveau: niveau || "Confirmé",
          sansMateriel: false,
          aDeux: false,
          profil: profil
        });
        contenu += '<p class="seance-du-jour"><strong>' + prochaine + "</strong>";
        if (intenses.includes(prochaine)) contenu += '<span class="badge">Intense</span>';
        contenu += "<span>" + resume + "</span></p>";
      }
      contenu += '<div class="progression"><span>' + nbFaites + " sur " + semaine.seances.length + " faite" + (nbFaites > 1 ? "s" : "") + " cette semaine</span>" +
        "<span>Semaine " + (semaine.numero + 1) + "/" + semaine.nbSemaines + " · " + phasesInfos[semaine.phase].nom + "</span></div>";
      contenu += '<div class="barre"><div style="width: ' + Math.min(100, Math.round(nbFaites / semaine.seances.length * 100)) + '%"></div></div>';
      contenu += '<a href="planning.html" class="bouton">' + (prochaine === null ? "Voir mon planning" : "Ouvrir ma séance") + "</a>";
      ajouterCarte("Ma prochaine séance", contenu, null);
    }
  }

  // Le profil sportif n'a pas encore été rempli (ancienne version de l'application)
  if (localStorage.getItem("profil") === null) {
    ajouterCarte("Mon profil sportif",
      "<p>Indique ton temps disponible par séance, ton profil et une éventuelle reprise après blessure : ton planning sera plus précis.</p>" +
      '<a href="questionnaire.html" class="bouton secondaire">Compléter mon profil</a>',
      null);
  }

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
      "<p>Quel temps vises-tu ?</p>" +
      '<div class="date-choix">' +
        '<input type="number" id="objectif-h" min="0" placeholder="h" inputmode="numeric">' +
        '<input type="number" id="objectif-m" min="0" max="59" placeholder="min" inputmode="numeric">' +
        '<input type="number" id="objectif-s" min="0" max="59" placeholder="s" inputmode="numeric">' +
      "</div>" +
      '<p id="objectif-message"></p>' +
      '<button id="objectif-enregistrer" class="secondaire">Fixer mon objectif</button>';
  } else {
    blocObjectif = '<p class="temps-total">' + formaterDuree(course.objectif) + "</p>";
    blocObjectif += '<ul class="chiffres">';

    // La prédiction, si j'ai fait au moins une simulation
    if (simulations.length > 0) {
      const prediction = calculerPrediction(simulations, course).temps;
      const ecart = prediction - course.objectif;
      blocObjectif += "<li><span>Ma prédiction</span><strong>" + formaterDuree(prediction) + "</strong></li>";
      if (ecart > 0) {
        blocObjectif += '<li><span>Il me manque</span><strong class="perte">' + formaterEcart(ecart) + "</strong></li>";
      } else {
        blocObjectif += '<li><span>À ce rythme</span><strong class="gain">objectif atteint</strong></li>';
      }
    } else {
      blocObjectif += '<li><span>Ma prédiction</span><a href="simulation.html">Faire une simulation</a></li>';
    }

    // Le record en course officielle
    if (record !== null) {
      blocObjectif += "<li><span>Mon record</span><strong>" + formaterDuree(record) + "</strong></li>";
    }
    blocObjectif += "</ul>";
    blocObjectif += '<a href="#" id="objectif-modifier" class="modifier">Modifier mon objectif</a>';
  }
  ajouterCarte("Mon objectif", blocObjectif, null);

  if (course.objectif === undefined) {
    document.getElementById("objectif-enregistrer").addEventListener("click", function () {
      const heures = Number(document.getElementById("objectif-h").value);
      const minutes = Number(document.getElementById("objectif-m").value);
      const secondes = Number(document.getElementById("objectif-s").value);
      const total = heures * 3600 + minutes * 60 + secondes;

      if (minutes > 59 || secondes > 59 || total <= 0) {
        document.getElementById("objectif-message").textContent = "Indique un temps valide.";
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

  // ===== 4. Le plan de course, seulement s'il manque (duo) =====
  if (format === "duo" && plan === null) {
    ajouterCarte("Notre plan de course",
      "<p>Calculez qui fait quoi sur chaque station.</p>" +
      '<a href="repartiteur.html" class="bouton secondaire">Calculer notre partage</a>',
      null);
  }
}
