// ===== Le contenu détaillé des séances =====
// Ce fichier est chargé avant planning.js : il ne fait que préparer le texte des séances.

// Plus ou moins de travail selon le niveau
const facteursNiveau = { "Débutant": 0.75, "Confirmé": 1, "Pro": 1.25 };

// Les 8 stations, dans l'ordre de la course
const ordreStations = ["ski", "push", "pull", "burpees", "row", "farmer", "fente", "ball"];

// Pour chaque station : le nom de l'exercice et sa dose en séance de technique,
// selon le matériel choisi dans « Mon matériel »
const exercices = {
  ski: { officiel: ["SkiErg", "250 m"], rameur: ["Rameur (à la place du SkiErg)", "250 m"], aucune: ["Burpees", "15 répétitions"] },
  push: { officiel: ["Sled push", "2 × 12,5 m"], presse: ["Presse à cuisses", "2 × 12 répétitions"], aucune: ["Squats sautés", "15 répétitions"] },
  pull: { officiel: ["Sled pull", "2 × 12,5 m"], tirage: ["Tirage horizontal", "2 × 12 répétitions"], aucune: ["Gainage planche", "45 secondes"] },
  burpees: { officiel: ["Burpee broad jumps", "10 répétitions"] },
  row: { officiel: ["Rameur", "250 m"], velo: ["Vélo", "1 minute"], aucune: ["Montées de genoux", "1 minute"] },
  farmer: { officiel: ["Farmer carry (kettlebells)", "50 m"], haltere: ["Farmer carry (haltères)", "50 m"], bidon: ["Farmer carry (bidons)", "50 m"],
    sac: ["Farmer carry (sacs lestés)", "50 m"], aucune: ["Chaise contre un mur", "45 secondes"] },
  fente: { officiel: ["Fentes avec sandbag", "20 m"], haltere: ["Fentes avec haltères", "20 m"], disque: ["Fentes avec un disque", "20 m"],
    sac: ["Fentes avec sac à dos lesté", "20 m"], aucune: ["Fentes au poids du corps", "20 m"] },
  ball: { officiel: ["Wall balls", "15 répétitions"], thruster: ["Thrusters avec haltères", "12 répétitions"], squat: ["Squats sautés", "15 répétitions"],
    aucune: ["Squats au poids du corps", "20 répétitions"] }
};

// L'exercice d'une station avec le matériel du jour : "Nom (dose)"
function exerciceDuJour(station, sansMateriel) {
  const materielHabituel = JSON.parse(localStorage.getItem("materiel")) || {};
  let choix = materielHabituel[station] || "officiel";
  if (sansMateriel) choix = "aucune";
  const exercice = exercices[station][choix] || exercices[station].officiel;
  return exercice[0] + " : " + exercice[1];
}

// Multiplier un nombre par le facteur du niveau, sans descendre sous un minimum
function dose(nombre, niveauChoisi, minimum) {
  const facteur = facteursNiveau[niveauChoisi] || 1;
  return Math.max(minimum, Math.round(nombre * facteur));
}

// ===== Les allures personnelles, calculées à partir du temps sur 5 km =====

// 312 secondes -> "5:12"
function formaterAllure(secondes) {
  const total = Math.round(secondes);
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

// Les allures en secondes par kilomètre, ou null si le temps sur 5 km n'est pas connu
function calculerAllures(profil) {
  if (profil.temps5k === null) return null;
  const allure5k = profil.temps5k / 5;   // l'allure du 5 km, en secondes par km
  return {
    enduranceMin: allure5k * 1.25,       // footing : 25 à 35 % plus lent que le 5 km
    enduranceMax: allure5k * 1.35,
    vite: allure5k * 0.97,               // fractionné court : un peu plus vite que le 5 km
    seuil: allure5k * 1.05,              // fractionné long : un peu plus lent que le 5 km
    hyrox: allure5k * 1.15               // 1 km de course Hyrox, avec les jambes fatiguées par les stations
  };
}

function liste(lignes) {
  return "<ul>" + lignes.map(function (ligne) { return "<li>" + ligne + "</li>"; }).join("") + "</ul>";
}

// Préparer toutes les parties d'une séance
// options = { phase, numeroSemaine, niveau, sansMateriel, aDeux, profil }
function preparerSeance(type, options) {
  const phase = options.phase;
  const niveauChoisi = options.niveau;
  const profil = options.profil;
  const dureeMax = profil.duree;   // le temps disponible pour une séance, en minutes
  let minutesEstimees = 0;
  const allures = calculerAllures(profil);
  let echauffement = "10 minutes de footing très lent, puis quelques gammes (montées de genoux, talons-fesses).";
  let corps = [];
  let retour = "5 à 10 minutes de marche, puis quelques étirements doux.";
  let conseilDuo = "";
  let resume = "";

  if (type === "Course d'endurance") {
    echauffement = "5 minutes de marche rapide, puis 5 minutes de footing très lent.";
    const minutes = { base: 30, construction: 40, intensite: 45, affutage: 25 };
    // Jamais plus long que le temps disponible, échauffement et retour au calme compris
    const duree = Math.min(dose(minutes[phase], niveauChoisi, 15), dureeMax - 15);
    minutesEstimees = duree + 15;
    if (profil.reprise === "course") {
      // Reprise : on alterne course et marche
      const blocs = Math.max(4, Math.min(10, Math.floor(duree / 3)));
      resume = blocs + " × (2 min course + 1 min marche)";
      corps.push(blocs + " fois : 2 minutes de course très facile, puis 1 minute de marche.");
      corps.push("Tu reprends après une blessure : suis l'avis de ton kiné ou de ton médecin, et arrête-toi si la douleur revient.");
    } else {
      resume = duree + " min de footing tranquille";
      corps.push(duree + " minutes de footing en aisance respiratoire : tu dois pouvoir parler en courant.");
      if (allures !== null) {
        resume = duree + " min de footing à " + formaterAllure(allures.enduranceMin) + "–" + formaterAllure(allures.enduranceMax) + "/km";
        corps.push("Ton allure : entre " + formaterAllure(allures.enduranceMin) + " et " + formaterAllure(allures.enduranceMax) + " par km. Si tu ne peux plus parler, ralentis.");
      }
    }
    conseilDuo = "Courez ensemble, au rythme de celui ou celle qui va le moins vite.";
  }

  if (type === "Course fractionnée") {
    // [répétitions, résumé, détail]
    const series = {
      base: [6, "1 min vite", "1 minute vite, puis 1 min 30 de trot"],
      construction: [5, "3 min vite", "3 minutes vite, puis 2 minutes de trot"],
      intensite: [6, "1 km allure course", "1 km au rythme que tu vises le jour de la course, puis 1 min 30 de trot"],
      affutage: [4, "2 min vite", "2 minutes vite, puis 2 minutes de trot"]
    };
    const choix = series[phase];
    // Minutes par répétition (effort + récupération) dans chaque phase
    const minutesParRepetition = { base: 2.5, construction: 5, intensite: 6.5, affutage: 4 };
    const repetitionsMax = Math.floor((dureeMax - 25) / minutesParRepetition[phase]);
    const repetitions = Math.max(3, Math.min(dose(choix[0], niveauChoisi, 3), repetitionsMax));
    minutesEstimees = 25 + Math.round(repetitions * minutesParRepetition[phase]);
    resume = repetitions + " × " + choix[1];
    corps.push(repetitions + " fois : " + choix[2] + ".");
    if (allures !== null) {
      // L'allure dépend de la phase : vite sur les efforts courts, plus posé sur les longs
      const allureCible = { base: allures.vite, construction: allures.seuil, intensite: allures.hyrox, affutage: allures.vite }[phase];
      resume += " à " + formaterAllure(allureCible) + "/km";
      corps.push("Ton allure sur les parties rapides : " + formaterAllure(allureCible) + " par km.");
    } else if (phase !== "intensite") {
      corps.push("« Vite » veut dire un effort difficile, mais que tu tiens jusqu'à la dernière répétition.");
    }
    if (allures === null) {
      corps.push('Pour voir tes allures en chiffres, indique ton temps sur 5 km dans <a href="questionnaire.html">ton profil</a>.');
    }
    conseilDuo = "Partez ensemble sur chaque répétition, et récupérez ensemble.";
  }

  if (type === "Technique des stations") {
    echauffement = "10 minutes de footing léger (ou de rameur, ou de vélo), puis la mobilité des épaules et des hanches.";
    // Un tour des 8 stations prend environ 20 minutes
    const tours = Math.max(1, Math.min(dose(2, niveauChoisi, 1), Math.floor((dureeMax - 20) / 20)));
    minutesEstimees = 20 + tours * 20;
    resume = tours + " tour" + (tours > 1 ? "s" : "") + " des 8 stations, sans chrono";
    corps.push(tours + " tour" + (tours > 1 ? "s" : "") + " des 8 stations, sans chercher la vitesse :");
    // Les stations faibles en premier, avec une dose doublée
    const faibles = stationsFaibles().map(function (station) { return station.cle; });
    const ordre = faibles.concat(ordreStations.filter(function (station) { return !faibles.includes(station); }));
    corps.push(liste(ordre.map(function (station) {
      const ligne = exerciceDuJour(station, options.sansMateriel);
      return faibles.includes(station) ? "<strong>" + ligne + " · 2 fois (point faible)</strong>" : ligne;
    })));
    corps.push("Le but est un geste propre et économique. Repose-toi autant que nécessaire entre les stations.");
    conseilDuo = "Regardez-vous travailler à tour de rôle et corrigez le geste de l'autre.";
  }

  if (type === "Renforcement") {
    // Une série des 5 exercices, repos compris, prend environ 12 minutes
    const seriesRenfo = Math.max(2, Math.min(dose(3, niveauChoisi, 2), Math.floor((dureeMax - 15) / 12)));
    minutesEstimees = 15 + seriesRenfo * 12;
    resume = "5 exercices × " + seriesRenfo + " séries";
    corps.push(seriesRenfo + " séries de chaque exercice, avec 1 min 30 de repos entre les séries :");
    if (options.sansMateriel) {
      corps.push(liste(["Squats : 15 répétitions", "Fentes : 10 par jambe", "Pompes (sur les genoux si besoin) : 10 répétitions",
        "Pont fessier : 15 répétitions", "Gainage planche : 30 à 45 secondes"]));
    } else {
      corps.push(liste(["Squat (goblet ou barre) : 10 répétitions", "Soulevé de terre jambes tendues : 10 répétitions",
        "Développé couché ou militaire : 10 répétitions", "Tirage (rowing ou tirage horizontal) : 10 répétitions",
        "Gainage planche : 30 à 45 secondes"]));
      corps.push("Choisis une charge qui te laisse 2 répétitions « en réserve » à la fin de chaque série.");
    }
    conseilDuo = "L'un fait sa série pendant que l'autre récupère : vous n'attendez jamais.";
  }

  if (type === "Enchaînement Hyrox") {
    const toursParPhase = { base: 2, construction: 3, intensite: 4, affutage: 2 };
    // Un tour (1 km + 1 station) prend environ 10 minutes
    const tours = Math.max(2, Math.min(dose(toursParPhase[phase], niveauChoisi, 2), Math.floor((dureeMax - 20) / 10)));
    minutesEstimees = 20 + tours * 10;
    resume = tours + " × (1 km + 1 station)";
    corps.push(tours + " tours sans pause : 1 km de course, puis une station.");
    if (allures !== null && profil.reprise !== "course") {
      corps.push("Vise ton allure de course Hyrox : " + formaterAllure(allures.hyrox) + " par km, même avec les jambes lourdes.");
    }
    // Les stations faibles d'abord, puis les autres, qui changent chaque semaine
    const faibles = stationsFaibles().map(function (station) { return station.cle; });
    const choisies = faibles.slice(0, tours - 1);
    let decalage = options.numeroSemaine * 2;
    while (choisies.length < tours) {
      const station = ordreStations[decalage % ordreStations.length];
      if (!choisies.includes(station)) choisies.push(station);
      decalage++;
    }
    const stations = [];
    for (let t = 0; t < tours; t++) {
      let ligne = "Tour " + (t + 1) + " : 1 km, puis " + exerciceDuJour(choisies[t], options.sansMateriel);
      if (faibles.includes(choisies[t])) ligne = "<strong>" + ligne + " (point faible)</strong>";
      stations.push(ligne);
    }
    corps.push(liste(stations));
    if (phase === "intensite") {
      corps.push('Utilise les charges de ta catégorie (voir <a href="toutes-charges.html">Toutes les charges</a>).');
    } else {
      corps.push("Utilise des charges un peu plus légères que celles de ta catégorie, pour garder un geste propre.");
    }
    conseilDuo = "Courez ensemble, puis partagez la station comme le jour de la course.";
  }

  if (type === "Simulation") {
    echauffement = "15 minutes : footing lent, gammes, puis quelques répétitions légères de chaque station.";
    if (dureeMax >= 120) {
      resume = "La course complète, chronométrée";
      minutesEstimees = 120;
      corps.push('La course complète : 8 × (1 km + 1 station). Lance le chrono de la page <a href="simulation.html">Simulation</a> pour enregistrer tes temps.');
    } else {
      // Pas assez de temps pour tout : une demi-simulation
      resume = "Demi-simulation : 4 × (1 km + 1 station)";
      minutesEstimees = Math.min(dureeMax, 75);
      corps.push("Une demi-simulation : les 4 premiers tours (1 km + 1 station), au rythme de la course. Note ton temps.");
      corps.push('Quand tu auras 2 heures devant toi, fais la course complète avec le chrono de la page <a href="simulation.html">Simulation</a>.');
    }
    corps.push("Garde un rythme que tu peux tenir jusqu'au bout : le but est de bien gérer ton effort.");
    if (allures !== null && profil.reprise !== "course") {
      corps.push("Repère : environ " + formaterAllure(allures.hyrox) + " par km sur les parties de course.");
    }
    if (options.sansMateriel) {
      corps.push("Sans matériel, fais-la avec les exercices de remplacement de la séance « Technique des stations ».");
    }
    conseilDuo = 'Répartissez les stations comme dans votre <a href="plan.html">plan de course</a>.';
  }

  if (type === "Récupération active") {
    echauffement = "Pas besoin d'échauffement : commence très doucement.";
    resume = "20 à 30 min très léger + mobilité";
    minutesEstimees = 40;
    corps.push("20 à 30 minutes d'effort très léger : vélo, marche, natation ou rameur.");
    corps.push("Puis 10 minutes de mobilité : hanches, chevilles, épaules et dos.");
    retour = "Tu dois finir la séance plus en forme qu'au début.";
    conseilDuo = "Une séance tranquille à faire ensemble, en discutant.";
  }

  // Reprise après blessure : la course des enchaînements et des simulations est allégée
  if (profil.reprise === "course" && (type === "Enchaînement Hyrox" || type === "Simulation")) {
    corps.push("Tu reprends la course : remplace chaque 1 km par 500 m de footing très facile ou de la marche rapide, selon l'avis de ton kiné ou de ton médecin.");
  }

  // La durée estimée, ajoutée au résumé
  resume += " · ≈ " + minutesEstimees + " min";
  return { resume: resume, echauffement: echauffement, corps: corps, retour: retour, conseilDuo: conseilDuo };
}

// Une ligne courte pour la liste : "6 × 1 min vite"
function resumeSeance(type, options) {
  return preparerSeance(type, options).resume;
}

// Le contenu complet, affiché quand on ouvre la séance
function contenuSeance(type, options) {
  const seance = preparerSeance(type, options);
  let html = '<div class="contenu">';
  html += "<p><strong>Échauffement :</strong> " + seance.echauffement + "</p>";
  html += "<p><strong>Séance :</strong></p>";
  for (const ligne of seance.corps) {
    // Une ligne est soit une phrase, soit déjà une liste d'exercices
    html += ligne.startsWith("<ul>") ? ligne : "<p>" + ligne + "</p>";
  }
  html += "<p><strong>Retour au calme :</strong> " + seance.retour + "</p>";
  if (options.aDeux && seance.conseilDuo !== "") {
    html += '<p class="adaptation">À deux : ' + seance.conseilDuo + "</p>";
  }
  html += "</div>";
  return html;
}
