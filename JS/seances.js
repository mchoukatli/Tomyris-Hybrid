// ===== Le contenu détaillé des séances =====
// Ce fichier est chargé avant planning.js : il ne fait que préparer le texte des séances.

// Plus ou moins de travail selon le niveau
const facteursNiveau = { "Débutant": 0.75, "Confirmé": 1, "Pro": 1.25 };

// Les 8 stations, dans l'ordre de la course
const ordreStations = ["ski", "push", "pull", "burpees", "row", "farmer", "fente", "ball"];

// Pour chaque station : le nom de l'exercice et sa dose en séance de technique,
// selon le matériel choisi dans « Mon matériel »
const exercices = {
  ski: { officiel: ["SkiErg", "250 m"], rameur: [t("seances.1", "Rameur (à la place du SkiErg)"), "250 m"], aucune: ["Burpees", t("seances.2", "15 répétitions")] },
  push: { officiel: ["Sled push", t("seances.dose125", "2 × 12,5 m")], presse: [t("seances.3", "Presse à cuisses"), t("seances.4", "2 × 12 répétitions")], aucune: [t("seances.5", "Squats sautés"), t("seances.2", "15 répétitions")] },
  pull: { officiel: ["Sled pull", t("seances.dose125", "2 × 12,5 m")], tirage: [t("seances.6", "Tirage horizontal"), t("seances.4", "2 × 12 répétitions")], aucune: [t("seances.7", "Gainage planche"), t("seances.8", "45 secondes")] },
  burpees: { officiel: ["Burpee broad jumps", t("seances.9", "10 répétitions")] },
  row: { officiel: [t("seances.10", "Rameur"), "250 m"], velo: [t("seances.11", "Vélo"), "1 minute"], aucune: [t("seances.12", "Montées de genoux"), "1 minute"] },
  farmer: { officiel: ["Farmer carry (kettlebells)", "50 m"], haltere: [t("seances.13", "Farmer carry (haltères)"), "50 m"], bidon: [t("seances.14", "Farmer carry (bidons)"), "50 m"],
    sac: [t("seances.15", "Farmer carry (sacs lestés)"), "50 m"], aucune: [t("seances.16", "Chaise contre un mur"), t("seances.8", "45 secondes")] },
  fente: { officiel: [t("seances.17", "Fentes avec sandbag"), "20 m"], haltere: [t("seances.18", "Fentes avec haltères"), "20 m"], disque: [t("seances.19", "Fentes avec un disque"), "20 m"],
    sac: [t("seances.20", "Fentes avec sac à dos lesté"), "20 m"], aucune: [t("seances.21", "Fentes au poids du corps"), "20 m"] },
  ball: { officiel: ["Wall balls", t("seances.2", "15 répétitions")], thruster: [t("seances.23", "Thrusters avec haltères"), t("seances.22", "12 répétitions")], squat: [t("seances.5", "Squats sautés"), t("seances.2", "15 répétitions")],
    aucune: [t("seances.24", "Squats au poids du corps"), t("seances.25", "20 répétitions")] }
};

// Adaptive : les versions adaptées des stations, par famille de division
// Pour chaque station : [avec le matériel], [sans matériel] (null = l'exercice habituel sans matériel)
const exercicesAdaptive = {
  assis: {
    ski: [[t("adaptive.exSki", "SkiErg assis"), "250 m"], [t("adaptive.exPropulsionRapide", "Propulsion rapide"), "1 minute"]],
    push: [[t("adaptive.exPush", "Sled push attaché au fauteuil"), t("seances.dose125", "2 × 12,5 m")], [t("adaptive.exPushSans", "Poussées de fauteuil en montée ou contre un élastique"), t("seances.dose125", "2 × 12,5 m")]],
    pull: [[t("adaptive.exPull", "Sled pull assis"), t("seances.dose125", "2 × 12,5 m")], [t("adaptive.exElastique", "Tirage avec un élastique"), t("seances.4", "2 × 12 répétitions")]],
    burpees: [[t("adaptive.exDips", "Dips au fauteuil, puis 2 poussées"), t("seances.9", "10 répétitions")], [t("adaptive.exDips", "Dips au fauteuil, puis 2 poussées"), t("seances.9", "10 répétitions")]],
    row: [[t("adaptive.exRow", "Rameur depuis ton fauteuil"), "250 m"], [t("adaptive.exElastique", "Tirage avec un élastique"), "1 minute"]],
    farmer: [[t("adaptive.exFarmer", "1 kettlebell sur les genoux, en propulsion"), "50 m"], [t("adaptive.exFarmerSans", "Sac lesté sur les genoux, en propulsion"), "50 m"]],
    fente: [[t("adaptive.exFente", "Levés de sandbag sur les genoux, côtés alternés"), t("seances.9", "10 répétitions")], [t("adaptive.exFenteSans", "Levés de sac lesté sur les genoux, côtés alternés"), t("seances.9", "10 répétitions")]],
    ball: [[t("adaptive.exBall", "Wall balls assis, balle sur les genoux entre deux lancers"), t("seances.2", "15 répétitions")], [t("adaptive.exBallSans", "Développés au-dessus de la tête avec un sac lesté"), t("seances.2", "15 répétitions")]]
  },
  "membre-inferieur": {
    pull: [[t("adaptive.exPullMI", "Sled pull, assis ou debout"), t("seances.dose125", "2 × 12,5 m")], null],
    burpees: [[t("adaptive.exBurpeesMI", "Burpees sur place (ou walkouts), puis 4 pas, si tu ne peux pas sauter"), t("seances.9", "10 répétitions")], null]
  },
  "membre-superieur": {
    ball: [[t("adaptive.exBallSquat", "Wall balls, ou squats avec la balle sans la lancer"), t("seances.2", "15 répétitions")], null]
  },
  vision: {
    ball: [[t("adaptive.exBallSquat", "Wall balls, ou squats avec la balle sans la lancer"), t("seances.2", "15 répétitions")], null]
  }
};

// ===== La musculation (objectif « les deux » ou « mon physique d'abord ») =====
// Chaque exercice : [nom, nombre de séries, répétitions]. Avec le matériel d'une salle, ou sans matériel.
const programmeMuscu = {
  jambes: {
    avec: [
      [t("muscu.1", "Squat ou presse à cuisses"), 4, "8-10", "squat"],
      [t("muscu.3", "Fentes marchées avec haltères"), 3, t("muscu.2", "10 par jambe"), "fentes"],
      [t("muscu.4", "Leg extension"), 3, "12-15", "legext"],
      [t("muscu.5", "Mollets debout ou à la presse"), 3, "12-15", "mollets"]
    ],
    sans: [
      [t("muscu.7", "Squat bulgare (pied arrière sur une chaise)"), 4, t("muscu.6", "12 par jambe"), "bulgare"],
      [t("muscu.9", "Fentes marchées"), 3, t("muscu.8", "15 par jambe"), "fentes"],
      [t("muscu.10", "Squat lent (3 secondes à la descente)"), 3, "15", "squatlent"],
      [t("muscu.11", "Mollets sur une marche"), 3, "20", "mollets"]
    ],
    finisher: t("muscu.121", "3 × 15 wall balls (ou thrusters avec haltères, ou squats sautés)")
  },
  post: {
    avec: [
      [t("muscu.12", "Soulevé de terre roumain"), 4, "8-10", "rdl"],
      [t("muscu.13", "Hip thrust"), 4, "10"],
      [t("muscu.14", "Leg curl"), 3, "12"],
      [t("muscu.15", "Extensions lombaires"), 3, "12", "lombaires"],
      [t("muscu.16", "Abducteurs (machine ou élastique)"), 3, "15"]
    ],
    sans: [
      [t("muscu.18", "Pont fessier sur une jambe"), 4, t("muscu.17", "12 par jambe")],
      [t("muscu.19", "Good morning avec un sac à dos lesté"), 3, "15", "goodmorning"],
      [t("muscu.20", "Hip thrust avec un sac à dos lesté"), 3, "15"],
      [t("muscu.22", "Kickback fessier à quatre pattes"), 3, t("muscu.21", "15 par jambe"), "kickback"],
      [t("muscu.23", "Superman"), 3, "15", "superman"]
    ],
    finisher: t("muscu.122", "4 × 50 m de farmers carry (kettlebells, haltères ou sacs lestés)")
  },
  push: {
    avec: [
      [t("muscu.24", "Développé couché"), 4, "8-10", "devcouche"],
      [t("muscu.25", "Développé militaire"), 3, "8-10", "militaire"],
      [t("muscu.26", "Développé incliné avec haltères"), 3, "10-12", "incline"],
      [t("muscu.27", "Élévations latérales"), 3, "12-15", "lateral"],
      [t("muscu.28", "Extensions des triceps à la poulie"), 3, "12-15"]
    ],
    sans: [
      [t("muscu.30", "Pompes"), 4, t("muscu.29", "au maximum, moins 2"), "pompes"],
      [t("muscu.31", "Pompes pieds surélevés"), 3, "10", "pompes"],
      [t("muscu.32", "Pike push-ups"), 3, "10", "pike"],
      [t("muscu.33", "Dips sur une chaise"), 3, "12", "dips"],
      [t("muscu.34", "Élévations latérales avec des bouteilles"), 3, "15", "lateral"]
    ],
    finisher: t("muscu.123", "4 × 12,5 m de sled push (sans sled : 3 × 10 burpees)")
  },
  pull: {
    avec: [
      [t("muscu.35", "Tractions ou tirage vertical"), 4, "8-10", "tractions"],
      [t("muscu.37", "Rowing haltère"), 3, t("muscu.36", "10 par bras"), "rowing"],
      [t("muscu.38", "Tirage horizontal"), 3, "12"],
      [t("muscu.39", "Face pull"), 3, "15"],
      [t("muscu.40", "Curl biceps"), 3, "12"]
    ],
    sans: [
      [t("muscu.41", "Rowing inversé sous une table solide"), 4, "10"],
      [t("muscu.42", "Rowing avec un sac à dos lesté"), 3, "12", "rowing"],
      [t("muscu.43", "Superman en Y puis en T"), 3, "12", "superman"],
      [t("muscu.44", "Curl avec un sac à dos lesté"), 3, "15"],
      [t("muscu.46", "Gainage planche"), 3, t("muscu.45", "45 secondes"), "gainage"]
    ],
    finisher: t("muscu.124", "3 × 250 m de rameur (sans rameur : 3 × 1 min de montées de genoux)")
  },
  haut: {
    avec: [
      [t("muscu.47", "Développé avec haltères"), 3, "10"],
      [t("muscu.48", "Tirage vertical"), 3, "10"],
      [t("muscu.49", "Rowing à la poulie"), 3, "12"],
      [t("muscu.50", "Élévations latérales"), 3, "15", "lateral"],
      [t("muscu.51", "Curl biceps puis triceps à la poulie"), 2, "12"]
    ],
    sans: [
      [t("muscu.53", "Pompes"), 3, t("muscu.52", "au maximum, moins 2"), "pompes"],
      [t("muscu.54", "Rowing inversé sous une table solide"), 3, "10"],
      [t("muscu.55", "Pike push-ups"), 3, "10", "pike"],
      [t("muscu.56", "Superman en Y puis en T"), 3, "12", "superman"],
      [t("muscu.57", "Dips sur une chaise"), 2, "12", "dips"]
    ],
    finisher: t("muscu.125", "3 × 250 m de SkiErg (sans SkiErg : 3 × 15 burpees)")
  },
  bas: {
    avec: [
      [t("muscu.58", "Squat ou presse à cuisses"), 4, "8-10", "squat"],
      [t("muscu.59", "Soulevé de terre roumain"), 4, "8-10", "rdl"],
      [t("muscu.61", "Fentes marchées avec haltères"), 3, t("muscu.60", "10 par jambe"), "fentes"],
      [t("muscu.62", "Leg curl"), 3, "12"],
      [t("muscu.63", "Mollets debout ou à la presse"), 3, "12-15", "mollets"]
    ],
    sans: [
      [t("muscu.65", "Squat bulgare (pied arrière sur une chaise)"), 4, t("muscu.64", "12 par jambe"), "bulgare"],
      [t("muscu.67", "Pont fessier sur une jambe"), 4, t("muscu.66", "12 par jambe")],
      [t("muscu.69", "Fentes marchées"), 3, t("muscu.68", "15 par jambe"), "fentes"],
      [t("muscu.70", "Good morning avec un sac à dos lesté"), 3, "15", "goodmorning"],
      [t("muscu.71", "Mollets sur une marche"), 3, "20", "mollets"]
    ],
    finisher: t("muscu.126", "3 × 15 wall balls (ou thrusters avec haltères, ou squats sautés)")
  },
  corps: {
    avec: [
      [t("muscu.72", "Squat"), 3, "10", "squat"],
      [t("muscu.73", "Développé couché"), 3, "10", "devcouche"],
      [t("muscu.74", "Soulevé de terre roumain"), 3, "10", "rdl"],
      [t("muscu.76", "Rowing haltère"), 3, t("muscu.75", "10 par bras"), "rowing"],
      [t("muscu.77", "Développé militaire"), 3, "10", "militaire"],
      [t("muscu.79", "Gainage planche"), 3, t("muscu.78", "45 secondes"), "gainage"]
    ],
    sans: [
      [t("muscu.81", "Squat bulgare (pied arrière sur une chaise)"), 3, t("muscu.80", "12 par jambe"), "bulgare"],
      [t("muscu.83", "Pompes"), 3, t("muscu.82", "au maximum, moins 2"), "pompes"],
      [t("muscu.85", "Pont fessier sur une jambe"), 3, t("muscu.84", "12 par jambe")],
      [t("muscu.86", "Rowing inversé sous une table solide"), 3, "10"],
      [t("muscu.87", "Pike push-ups"), 3, "10", "pike"],
      [t("muscu.89", "Gainage planche"), 3, t("muscu.88", "45 secondes"), "gainage"]
    ],
    finisher: t("muscu.127", "2 tours : 15 wall balls puis 50 m de farmers carry")
  }
};
// En fauteuil : le haut du corps seulement
const programmeMuscuAssis = {
  push: {
    avec: [
      [t("muscu.90", "Développé assis avec haltères"), 4, "8-10"],
      [t("muscu.91", "Développé couché (si tu peux te transférer)"), 3, "8-10", "devcouche"],
      [t("muscu.92", "Dips au fauteuil"), 3, "8-10", "dips"],
      [t("muscu.93", "Élévations latérales assis"), 3, "12-15", "lateral"],
      [t("muscu.94", "Triceps à la poulie"), 3, "12-15"]
    ],
    sans: [
      [t("muscu.95", "Dips au fauteuil"), 4, "8-10", "dips"],
      [t("muscu.96", "Développé au-dessus de la tête avec un sac lesté"), 3, "12", "militaire"],
      [t("muscu.97", "Poussées contre un élastique"), 3, "15"],
      [t("muscu.98", "Élévations latérales avec des bouteilles"), 3, "15", "lateral"],
      [t("muscu.99", "Triceps avec un élastique"), 3, "15"]
    ],
    finisher: t("muscu.128", "3 × 250 m de SkiErg assis (sans SkiErg : 3 × 1 min de propulsion rapide)")
  },
  pull: {
    avec: [
      [t("muscu.100", "Tirage vertical assis"), 4, "8-10"],
      [t("muscu.101", "Rowing à la poulie"), 3, "10"],
      [t("muscu.103", "Rowing haltère, appuyé sur le fauteuil"), 3, t("muscu.102", "10 par bras")],
      [t("muscu.104", "Face pull"), 3, "15"],
      [t("muscu.105", "Curl biceps"), 3, "12"]
    ],
    sans: [
      [t("muscu.106", "Tirage avec un élastique fixé en hauteur"), 4, "12"],
      [t("muscu.107", "Tirage horizontal avec un élastique"), 3, "15"],
      [t("muscu.108", "Face pull avec un élastique"), 3, "15"],
      [t("muscu.109", "Curl avec un sac lesté"), 3, "15"],
      [t("muscu.110", "Gainage assis, adapté à ta fonction de tronc"), 3, "30 s"]
    ],
    finisher: t("muscu.129", "3 × 250 m de rameur depuis ton fauteuil (sans rameur : 3 × 1 min de tirage à l'élastique)")
  },
  haut: {
    avec: [
      [t("muscu.111", "Développé assis avec haltères"), 3, "10"],
      [t("muscu.112", "Tirage vertical assis"), 3, "10"],
      [t("muscu.113", "Dips au fauteuil"), 3, "8-10", "dips"],
      [t("muscu.114", "Rowing à la poulie"), 3, "12"],
      [t("muscu.115", "Rotations du buste avec un médecine-ball"), 2, t("muscu.parCote", "10 par côté")]
    ],
    sans: [
      [t("muscu.116", "Dips au fauteuil"), 3, "8-10", "dips"],
      [t("muscu.117", "Tirage avec un élastique"), 3, "15"],
      [t("muscu.118", "Développé avec un sac lesté"), 3, "12"],
      [t("muscu.119", "Face pull avec un élastique"), 3, "15"],
      [t("muscu.120", "Gainage assis, adapté à ta fonction de tronc"), 2, "30 s"]
    ],
    finisher: t("muscu.130", "2 × 50 m en propulsion avec une kettlebell sur les genoux")
  }
};
// Le type de séance -> sa partie du programme
// Zone à ménager : les exercices qui la sollicitent sont remplacés (même séries, mêmes répétitions)
const remplacementsZones = {
  genoux: {
    squat: t("zonesEx.1", "Presse à cuisses, amplitude confortable"),
    fentes: [t("zonesEx.2", "Pont fessier sur une jambe"), t("zonesEx.28", "Kickback fessier à quatre pattes")],
    legext: t("zonesEx.3", "Leg curl"),
    bulgare: t("zonesEx.4", "Pont fessier sur une jambe"),
    squatlent: t("zonesEx.5", "Squat sur une boîte : s'asseoir puis se relever")
  },
  dos: {
    squat: t("zonesEx.6", "Presse à cuisses"),
    rdl: t("zonesEx.7", "Pont fessier lesté"),
    goodmorning: [t("zonesEx.8", "Pont fessier sur une jambe"), t("zonesEx.29", "Kickback fessier à quatre pattes"), t("zonesEx.30", "Bird dog : à quatre pattes, bras et jambe opposés tendus")],
    lombaires: t("zonesEx.9", "Gainage planche, bassin neutre"),
    superman: t("zonesEx.10", "Gainage sur le côté"),
    militaire: t("zonesEx.11", "Développé militaire assis, dos calé"),
    rowing: t("zonesEx.12", "Rowing poitrine appuyée sur un banc incliné")
  },
  epaules: {
    militaire: t("zonesEx.13", "Développé avec haltères en prise neutre, amplitude confortable"),
    devcouche: t("zonesEx.14", "Développé couché aux haltères, prise neutre"),
    incline: [t("zonesEx.15", "Développé couché aux haltères, prise neutre"), t("zonesEx.31", "Écarté à la machine, amplitude confortable")],
    dips: t("zonesEx.16", "Extensions des triceps à la poulie ou à l'élastique"),
    pike: t("zonesEx.17", "Pompes sur les genoux"),
    tractions: t("zonesEx.18", "Tirage vertical, prise neutre"),
    lateral: t("zonesEx.19", "Élévations latérales légères, sous la hauteur des épaules")
  },
  poignets: {
    pompes: [t("zonesEx.20", "Pompes sur des poignées ou sur les poings"), t("zonesEx.32", "Pompes pieds surélevés, sur des poignées ou sur les poings")],
    pike: t("zonesEx.21", "Pike push-ups sur des poignées"),
    devcouche: t("zonesEx.22", "Développé couché aux haltères, prise neutre"),
    dips: t("zonesEx.23", "Extensions des triceps à la poulie ou à l'élastique"),
    gainage: t("zonesEx.24", "Gainage sur les avant-bras"),
    kickback: t("zonesEx.25", "Élévations de jambe couché sur le côté")
  },
  chevilles: {
    mollets: t("zonesEx.26", "Mollets assis, amplitude confortable"),
    fentes: t("zonesEx.27", "Fentes arrière sur place")
  }
};
const nomsZones = { genoux: t("zones.genoux", "Genoux"), dos: t("zones.dos", "Bas du dos"), epaules: t("zones.epaules", "Épaules"), poignets: t("zones.poignets", "Poignets"), chevilles: t("zones.chevilles", "Chevilles") };

const partiesMuscu = {"Muscu – Jambes": "jambes", "Muscu – Face postérieure": "post", "Muscu – Push": "push", "Muscu – Pull": "pull", "Muscu – Haut du corps": "haut", "Muscu – Bas du corps": "bas", "Muscu – Corps entier": "corps"};

// La version adaptée d'une station pour ma division, ou null s'il n'y en a pas
function exerciceAdaptive(station, sansMateriel) {
  const versions = exercicesAdaptive[familleAdaptive()];
  if (versions === undefined || versions[station] === undefined) return null;
  const exercice = sansMateriel ? versions[station][1] : versions[station][0];
  if (exercice === null) return null;
  return t("seances.exerciceDose", "{nom} : {dose}", { nom: exercice[0], dose: exercice[1] });
}

// L'exercice d'une station avec le matériel du jour : "Nom (dose)"
function exerciceDuJour(station, sansMateriel) {
  const adaptee = exerciceAdaptive(station, sansMateriel);
  if (adaptee !== null) return adaptee;
  const materielHabituel = JSON.parse(localStorage.getItem("materiel")) || {};
  let choix = materielHabituel[station] || "officiel";
  if (sansMateriel) choix = "aucune";
  const exercice = exercices[station][choix] || exercices[station].officiel;
  return t("seances.exerciceDose", "{nom} : {dose}", { nom: exercice[0], dose: exercice[1] });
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

// Les allures de la séance, en secondes par kilomètre, ou null sans référence (voir mesAllures dans commun.js)
// L'allure Hyrox se rapproche de l'objectif au fil des phases :
// hyrox = actuelle + (objectif - actuelle) × progression (0 en base, 50 % en construction, 100 % en intensité et en affûtage)
function calculerAllures(profil, phase) {
  const allures = mesAllures(profil);
  if (allures === null) return null;
  let hyrox = allures.hyroxActuelle;
  if (allures.hyroxObjectif !== null && allures.hyroxObjectif < allures.hyroxActuelle) {
    const progression = { base: 0, libre: 0.5, construction: 0.5, intensite: 1, affutage: 1 }[phase];
    hyrox = allures.hyroxActuelle + (allures.hyroxObjectif - allures.hyroxActuelle) * (progression === undefined ? 0.5 : progression);
  }
  return {
    enduranceMin: allures.enduranceMin,
    enduranceMax: allures.enduranceMax,
    vite: allures.vite,
    seuil: allures.seuil,
    hyrox: hyrox * ajustementAllure("hyrox"),
    viteBase: allures.viteBase,
    seuilBase: allures.seuilBase,
    hyroxBase: hyrox
  };
}

function liste(lignes) {
  return "<ul>" + lignes.map(function (ligne) { return "<li>" + ligne + "</li>"; }).join("") + "</ul>";
}

// Préparer toutes les parties d'une séance
// options = { phase, numeroSemaine, niveau, sansMateriel, aDeux, profil }
function preparerSeance(type, options) {
  // En entraînement libre, les volumes sont ceux de la phase de construction
  const phase = options.phase === "libre" ? "construction" : options.phase;
  const niveauChoisi = options.niveau;
  const profil = options.profil;
  const dureeMax = profil.duree;   // le temps disponible pour une séance, en minutes
  let minutesEstimees = 0;
  // Adaptive : la famille de ma division (assis, membre inférieur…) et la distance d'un segment de course
  const famille = familleAdaptive();
  const assis = famille === "assis";
  const valeursDivision = valeursAdaptive();
  const segment = valeursDivision !== null ? valeursDivision.course.distance.replace("8 × ", "") : "1 km";
  // En fauteuil, les allures de course ne s'appliquent pas
  // En fauteuil, les allures sont des allures de propulsion (d'après un test sur 1 km)
  const allures = calculerAllures(profil, options.phase);
  let echauffement = assis ? t("adaptive.echauffementAssis", "10 minutes de propulsion facile en fauteuil, puis mobilité des épaules et des poignets.")
    : t("seances.26", "10 minutes de footing très lent, puis quelques gammes (montées de genoux, talons-fesses).");
  let corps = [];
  let retour = assis ? t("adaptive.retourAssis", "5 à 10 minutes de propulsion lente, puis étirements doux des épaules, des bras et du dos.")
    : t("seances.27", "5 à 10 minutes de marche, puis quelques étirements doux.");
  let conseilDuo = "";
  let resume = "";
  let intervalles = null;   // pour le minuteur : { repetitions, effort, recup, distance } (effort null = à la distance)

  if (type === "Course d'endurance") {
    echauffement = assis ? t("adaptive.echauffementEndurance", "5 minutes de propulsion très lente, puis mobilité des épaules et des poignets.")
      : t("seances.28", "5 minutes de marche rapide, puis 5 minutes de footing très lent.");
    const minutes = { base: 30, construction: 40, intensite: 45, affutage: 25 };
    // Jamais plus long que le temps disponible, échauffement et retour au calme compris
    const duree = Math.min(dose(minutes[phase], niveauChoisi, 15), dureeMax - 15);
    minutesEstimees = duree + 15;
    if (profil.reprise === "course") {
      // Reprise : on alterne course et marche
      const blocs = Math.max(4, Math.min(10, Math.floor(duree / 3)));
      resume = t("seances.repriseResume", "{n} × (2 min course + 1 min marche)", { n: blocs });
      corps.push(t("seances.repriseDetail", "{n} fois : 2 minutes de course très facile, puis 1 minute de marche.", { n: blocs }));
      corps.push(t("seances.29", "Tu reprends après une blessure : suis l'avis de ton kiné ou de ton médecin, et arrête-toi si la douleur revient."));
    } else {
      resume = t("seances.footingResume", "{n} min de footing tranquille", { n: duree });
      corps.push(t("seances.footingDetail", "{n} minutes de footing en aisance respiratoire : tu dois pouvoir parler en courant.", { n: duree }));
      if (assis) {
        resume = t("adaptive.propulsionResume", "{n} min de propulsion tranquille", { n: duree });
        corps = [t("adaptive.propulsionDetail", "{n} minutes de propulsion en fauteuil, en aisance respiratoire : tu dois pouvoir parler en poussant.", { n: duree })];
      }
      if (allures !== null && assis) {
        resume = t("adaptive.propulsionAllure", "{n} min de propulsion à {min}–{max}/km", { n: duree, min: formaterAllure(allures.enduranceMin), max: formaterAllure(allures.enduranceMax) });
        corps.push(t("adaptive.allureEndurance", "Ton allure de propulsion : entre {min} et {max} par km. Si tu ne peux plus parler, ralentis.", { min: formaterAllure(allures.enduranceMin), max: formaterAllure(allures.enduranceMax) }));
      } else if (allures !== null) {
        resume = t("seances.footingAllure", "{n} min de footing à {min}–{max}/km", { n: duree, min: formaterAllure(allures.enduranceMin), max: formaterAllure(allures.enduranceMax) });
        corps.push(t("seances.allureEndurance", "Ton allure : entre {min} et {max} par km. Si tu ne peux plus parler, ralentis.", { min: formaterAllure(allures.enduranceMin), max: formaterAllure(allures.enduranceMax) }));
      }
    }
    conseilDuo = t("seances.30", "Courez ensemble, au rythme de celui ou celle qui va le moins vite.");
  }

  if (type === "Course fractionnée") {
    // [répétitions, résumé, détail]
    const seriesAssis = {
      base: [6, t("adaptive.fr1", "1 min rapide"), t("adaptive.fr1Detail", "1 minute de propulsion rapide, puis 1 min 30 de propulsion lente")],
      construction: [5, t("adaptive.fr3", "3 min rapide"), t("adaptive.fr3Detail", "3 minutes de propulsion rapide, puis 2 minutes lente")],
      intensite: [6, t("adaptive.frSegment", "{segment} allure course", { segment: segment }), t("adaptive.frSegmentDetail", "{segment} de propulsion au rythme que tu vises le jour de la course, puis 1 min 30 lente", { segment: segment })],
      affutage: [4, t("adaptive.fr2", "2 min rapide"), t("adaptive.fr2Detail", "2 minutes de propulsion rapide, puis 2 minutes lente")]
    };
    const series = assis ? seriesAssis : {
      base: [6, t("seances.31", "1 min vite"), t("seances.32", "1 minute vite, puis 1 min 30 de trot")],
      construction: [5, t("seances.33", "3 min vite"), t("seances.34", "3 minutes vite, puis 2 minutes de trot")],
      intensite: [6, t("seances.35", "1 km allure course"), t("seances.36", "1 km au rythme que tu vises le jour de la course, puis 1 min 30 de trot")],
      affutage: [4, t("seances.37", "2 min vite"), t("seances.38", "2 minutes vite, puis 2 minutes de trot")]
    };
    const choix = series[phase];
    // Minutes par répétition (effort + récupération) dans chaque phase
    const minutesParRepetition = { base: 2.5, construction: 5, intensite: 6.5, affutage: 4 };
    const repetitionsMax = Math.floor((dureeMax - 25) / minutesParRepetition[phase]);
    const repetitions = Math.max(3, Math.min(dose(choix[0], niveauChoisi, 3), repetitionsMax));
    minutesEstimees = 25 + Math.round(repetitions * minutesParRepetition[phase]);
    resume = repetitions + " × " + choix[1];
    // Le minuteur : la durée des efforts et des récupérations, en secondes (null = effort à la distance)
    const minuteurParPhase = { base: [60, 90], construction: [180, 120], intensite: [null, 90], affutage: [120, 120] };
    intervalles = { repetitions: repetitions, effort: minuteurParPhase[phase][0], recup: minuteurParPhase[phase][1], distance: segment };
    corps.push(t("seances.fois", "{n} fois : {detail}.", { n: repetitions, detail: choix[2] }));
    if (allures !== null) {
      // L'allure dépend de la phase : vite sur les efforts courts, plus posé sur les longs
      const allureCible = { base: allures.vite, construction: allures.seuil, intensite: allures.hyrox, affutage: allures.vite }[phase];
      resume += t("seances.aAllure", " à {allure}/km", { allure: formaterAllure(allureCible) });
      intervalles.allure = formaterAllure(allureCible);   // affichée dans le minuteur
      // Pour noter l'allure tenue à la fin : la zone et l'allure de base (avant ajustement par les séances)
      intervalles.zone = { base: "vite", construction: "seuil", intensite: "hyrox", affutage: "vite" }[phase];
      intervalles.base = Math.round({ base: allures.viteBase, construction: allures.seuilBase, intensite: allures.hyroxBase, affutage: allures.viteBase }[phase]);
      corps.push(t("seances.allureRapide", "Ton allure sur les parties rapides : {allure} par km.", { allure: formaterAllure(allureCible) }));
    } else if (phase !== "intensite" && assis) {
      corps.push(t("adaptive.rapide", "« Rapide » veut dire un effort difficile, mais que tu tiens jusqu'à la dernière répétition."));
    } else if (phase !== "intensite") {
      corps.push(t("seances.39", "« Vite » veut dire un effort difficile, mais que tu tiens jusqu'à la dernière répétition."));
    }
    if (allures === null && assis) {
      corps.push(t("adaptive.sansReference", 'Pour voir tes allures de propulsion en chiffres, fais un test sur 1 km et note-le dans <a href="allures.html">Mes allures</a>.'));
    } else if (allures === null) {
      corps.push(t("allures.sansReference", 'Pour voir tes allures en chiffres, indique ton temps sur 5 km ou fais un test dans <a href="allures.html">Mes allures</a>.'));
    }
    conseilDuo = t("seances.41", "Partez ensemble sur chaque répétition, et récupérez ensemble.");
  }

  if (type === "Test d'allure" && assis) {
    // En fauteuil : 1 km de propulsion chronométré, la distance d'un segment de la course
    echauffement = t("adaptive.testEchauffement", "15 minutes de propulsion lente, mobilité des épaules et des poignets, puis 3 accélérations progressives d'environ 50 m.");
    resume = t("adaptive.testResume", "1 km de propulsion chronométré");
    minutesEstimees = 35;
    corps.push(t("adaptive.testDetail", "1 km de propulsion le plus vite possible, à une allure régulière : pars un peu moins vite que tu ne le penses, puis accélère sur les 200 derniers mètres."));
    corps.push(t("adaptive.testOu", "Sur une piste ou un parcours plat et lisse que tu connais, toujours le même, avec ton fauteuil de course Hyrox."));
    corps.push(t("allures.testEnregistrer", 'Note ensuite ton temps dans <a href="allures.html">Mes allures</a> : toutes tes allures d\'entraînement se mettront à jour.'));
    conseilDuo = t("allures.testDuo", "Faites le test ensemble, mais chacun à son rythme, et notez chacun votre temps.");
  } else if (type === "Test d'allure") {
    // Un 5 km chronométré (un 3 km si les séances sont courtes) : il met à jour toutes les allures
    const distanceTest = profil.duree < 50 ? 3 : 5;
    echauffement = t("allures.testEchauffement", "15 minutes de footing lent, puis 3 accélérations progressives d'environ 100 m.");
    resume = t("allures.testResume", "{d} km chronométrés", { d: distanceTest });
    minutesEstimees = 25 + distanceTest * 6;
    corps.push(t("allures.testDetail", "{d} km le plus vite possible, à une allure régulière : pars un peu moins vite que tu ne le penses, puis accélère sur le dernier kilomètre.", { d: distanceTest }));
    corps.push(t("allures.testOu", "Sur une piste, sur un parcours plat que tu connais, ou sur un tapis incliné à 1 %."));
    corps.push(t("allures.testEnregistrer", 'Note ensuite ton temps dans <a href="allures.html">Mes allures</a> : toutes tes allures d\'entraînement se mettront à jour.'));
    conseilDuo = t("allures.testDuo", "Faites le test ensemble, mais chacun à son rythme, et notez chacun votre temps.");
  }

  if (type === "Technique des stations") {
    echauffement = assis ? t("adaptive.echauffementTechnique", "10 minutes de propulsion légère, puis la mobilité des épaules et des poignets.")
      : t("seances.42", "10 minutes de footing léger (ou de rameur, ou de vélo), puis la mobilité des épaules et des hanches.");
    // Un tour des 8 stations prend environ 20 minutes
    const tours = Math.max(1, Math.min(dose(2, niveauChoisi, 1), Math.floor((dureeMax - 20) / 20)));
    minutesEstimees = 20 + tours * 20;
    // Relais : seulement mes 2 stations, mais 3 fois plus de tours (un tour est beaucoup plus court)
    const toursRelais = tours * 3;
    resume = mesStationsRelais() !== null ? t("seances.relaisResume", "{n} tours de tes 2 stations, sans chrono", { n: toursRelais }) : tours > 1 ? t("seances.toursResume", "{n} tours des 8 stations, sans chrono", { n: tours }) : t("seances.tourResume", "{n} tour des 8 stations, sans chrono", { n: tours });
    corps.push(mesStationsRelais() !== null ? t("seances.relaisDetail", "{n} tours de tes 2 stations de relais, sans chercher la vitesse :", { n: toursRelais }) : tours > 1 ? t("seances.toursDetail", "{n} tours des 8 stations, sans chercher la vitesse :", { n: tours }) : t("seances.tourDetail", "{n} tour des 8 stations, sans chercher la vitesse :", { n: tours }));
    // Les stations faibles en premier, avec une dose doublée
    const faibles = stationsFaibles().map(function (station) { return station.cle; });
    const ordre = faibles.concat(ordreStations.filter(function (station) { return !faibles.includes(station); }));
    const stationsRelais = mesStationsRelais();
    if (stationsRelais !== null) {
      // Relais : seulement mes 2 stations, plus de fois
      corps.push(liste(stationsRelais.map(function (station) {
        return "<strong>" + exerciceDuJour(station, options.sansMateriel) + "</strong>";
      })));
    } else {
      corps.push(liste(ordre.map(function (station) {
        const ligne = exerciceDuJour(station, options.sansMateriel);
        return faibles.includes(station) ? "<strong>" + ligne + t("seances.deuxFois", " · 2 fois (point faible)") + "</strong>" : ligne;
      })));
    }
    corps.push(t("seances.43", "Le but est un geste propre et économique. Repose-toi autant que nécessaire entre les stations."));
    conseilDuo = t("seances.44", "Regardez-vous travailler à tour de rôle et corrigez le geste de l'autre.");
  }

  if (type === "Renforcement") {
    // Une série des 5 exercices, repos compris, prend environ 12 minutes
    const seriesRenfo = Math.max(2, Math.min(dose(3, niveauChoisi, 2), Math.floor((dureeMax - 15) / 12)));
    minutesEstimees = 15 + seriesRenfo * 12;
    resume = t("seances.renfoResume", "5 exercices × {n} séries", { n: seriesRenfo });
    corps.push(t("seances.renfoDetail", "{n} séries de chaque exercice, avec 1 min 30 de repos entre les séries :", { n: seriesRenfo }));
    if (options.sansMateriel) {
      corps.push(liste([t("seances.45", "Squats : 15 répétitions"), t("seances.46", "Fentes : 10 par jambe"), t("seances.47", "Pompes (sur les genoux si besoin) : 10 répétitions"),
        t("seances.48", "Pont fessier : 15 répétitions"), t("seances.49", "Gainage planche : 30 à 45 secondes")]));
    } else {
      corps.push(liste([t("seances.50", "Squat (goblet ou barre) : 10 répétitions"), t("seances.51", "Soulevé de terre jambes tendues : 10 répétitions"),
        t("seances.52", "Développé couché ou militaire : 10 répétitions"), t("seances.53", "Tirage (rowing ou tirage horizontal) : 10 répétitions"),
        t("seances.49", "Gainage planche : 30 à 45 secondes")]));
      corps.push(t("seances.54", "Choisis une charge qui te laisse 2 répétitions « en réserve » à la fin de chaque série."));
    }
    // En fauteuil : tout le travail passe par le haut du corps et le gainage
    if (assis) {
      corps[1] = options.sansMateriel
        ? liste([t("adaptive.r1", "Dips au fauteuil : 8 répétitions"), t("adaptive.r2", "Tirage avec un élastique : 12 répétitions"), t("adaptive.r3", "Développé avec un sac lesté ou des bouteilles : 12 répétitions"),
          t("adaptive.r4", "Rotations du buste : 10 par côté"), t("adaptive.r5", "Gainage assis, adapté à ta fonction de tronc : 30 secondes")])
        : liste([t("adaptive.r6", "Développé assis avec haltères : 10 répétitions"), t("adaptive.r7", "Tirage assis (poulie ou élastique) : 10 répétitions"), t("adaptive.r1", "Dips au fauteuil : 8 répétitions"),
          t("adaptive.r8", "Rotations du buste avec un médecine-ball : 10 par côté"), t("adaptive.r5", "Gainage assis, adapté à ta fonction de tronc : 30 secondes")]);
    }
    conseilDuo = t("seances.55", "L'un fait sa série pendant que l'autre récupère : vous n'attendez jamais.");
  }

  if (partiesMuscu[type] !== undefined) {
    const partie = partiesMuscu[type];
    const programme = (assis && programmeMuscuAssis[partie]) ? programmeMuscuAssis[partie] : programmeMuscu[partie];
    // Copie des exercices, pour pouvoir ajuster les séries sans toucher au programme
    let exercicesDuJour = (options.sansMateriel ? programme.sans : programme.avec).map(function (e) { return e.slice(); });
    // Zone à ménager : on remplace les exercices qui la sollicitent
    for (const zone of profil.zones || []) {
      const remplacements = remplacementsZones[zone] || {};
      exercicesDuJour.forEach(function (e) {
        if (e[3] === undefined || remplacements[e[3]] === undefined) return;
        // Plusieurs remplaçants possibles : le premier qui n'est pas déjà dans la séance
        const candidats = [].concat(remplacements[e[3]]);
        const dejaLa = exercicesDuJour.map(function (autre) { return autre[0]; });
        e[0] = candidats.find(function (nom) { return !dejaLa.includes(nom); }) || candidats[0];
      });
    }
    // Moins de séries pour les débutants et pendant l'affûtage
    let enMoins = (niveauChoisi === "Débutant" ? 1 : 0) + (phase === "affutage" ? 1 : 0);
    exercicesDuJour.forEach(function (e) { e[1] = Math.max(2, e[1] - enMoins); });
    const avecFinisher = profil.finisher !== false;
    // Environ 2 min 20 par série, repos compris, plus l'échauffement et le finisher
    function duree() {
      const series = exercicesDuJour.reduce(function (somme, e) { return somme + e[1]; }, 0);
      return 10 + Math.round(series * 2.3) + (avecFinisher ? 7 : 0);
    }
    // Trop long pour le temps disponible : on enlève le dernier exercice, puis une série aux exercices à 4 séries
    while (duree() > dureeMax && exercicesDuJour.length > 3) exercicesDuJour.pop();
    if (duree() > dureeMax) exercicesDuJour.forEach(function (e) { if (e[1] > 3) e[1] = 3; });
    minutesEstimees = duree();
    resume = t("muscuSeance.resume", "{n} exercices, 8 à 12 répétitions", { n: exercicesDuJour.length }) +
      (avecFinisher ? t("muscuSeance.resumeFinisher", " + finisher") : "");
    echauffement = assis ? t("muscuSeance.echauffementAssis", "5 minutes de propulsion ou d'ergocycle à bras, mobilité des épaules et des poignets, puis 2 séries légères du premier exercice.")
      : t("muscuSeance.echauffement", "5 minutes de cardio léger (rameur, vélo ou SkiErg), puis 2 séries légères du premier exercice.");
    corps.push(t("muscuSeance.repos", "1 min 30 à 2 min de repos entre les séries :"));
    corps.push(liste(exercicesDuJour.map(function (e) {
      return t("muscuSeance.ligne", "{nom} : {series} × {reps}", { nom: e[0], series: e[1], reps: e[2] });
    })));
    corps.push(t("muscuSeance.reserve", "Choisis une charge qui te laisse 1 à 2 répétitions « en réserve » à la fin de chaque série."));
    corps.push(t("muscuSeance.progression", "Pour progresser : quand tu réussis toutes tes séries en haut de la fourchette (par exemple 4 × 10), monte un peu la charge la fois suivante."));
    if (avecFinisher) {
      corps.push("<strong>" + t("muscuSeance.finisher", "Finisher Hyrox :") + "</strong> " + programme.finisher + ".");
    }
    retour = t("muscuSeance.retour", "5 minutes d'étirements doux des muscles travaillés.");
    conseilDuo = t("seances.55", "L'un fait sa série pendant que l'autre récupère : vous n'attendez jamais.");
  }

  if (type === "Enchaînement Hyrox") {
    const toursParPhase = { base: 2, construction: 3, intensite: 4, affutage: 2 };
    // Un tour (1 km + 1 station) prend environ 10 minutes
    const tours = Math.max(2, Math.min(dose(toursParPhase[phase], niveauChoisi, 2), Math.floor((dureeMax - 20) / 10)));
    minutesEstimees = 20 + tours * 10;
    resume = tours + " × (" + segment + " + 1 station)";
    if (valeursDivision !== null) {
      corps.push(t("adaptive.enchainementDetail", "{n} tours sans pause : {segment} de {mode}, puis une station.",
        { n: tours, segment: segment, mode: assis ? t("adaptive.modePropulsion", "propulsion") : t("adaptive.modeCourse", "course") }));
    } else {
      corps.push(t("seances.enchainementDetail", "{n} tours sans pause : 1 km de course, puis une station.", { n: tours }));
    }
    if (allures !== null && assis) {
      corps.push(t("adaptive.allureHyrox", "Vise ton allure de propulsion Hyrox : {allure} par km, même avec les bras fatigués par les stations.", { allure: formaterAllure(allures.hyrox) }));
    } else if (allures !== null && profil.reprise !== "course") {
      corps.push(t("seances.allureHyrox", "Vise ton allure de course Hyrox : {allure} par km, même avec les jambes lourdes.", { allure: formaterAllure(allures.hyrox) }));
    }
    // Les stations faibles d'abord, puis les autres, qui changent chaque semaine
    const faibles = stationsFaibles().map(function (station) { return station.cle; });
    let choisies = faibles.slice(0, tours - 1);
    let decalage = options.numeroSemaine * 2;
    while (choisies.length < tours) {
      const station = ordreStations[decalage % ordreStations.length];
      if (!choisies.includes(station)) choisies.push(station);
      decalage++;
    }
    // Relais : on enchaîne seulement mes stations, à tour de rôle
    const stationsRelaisEnchainement = mesStationsRelais();
    if (stationsRelaisEnchainement !== null) {
      choisies = [];
      for (let tour = 0; tour < tours; tour++) {
        choisies.push(stationsRelaisEnchainement[tour % stationsRelaisEnchainement.length]);
      }
    }
    const stations = [];
    for (let tour = 0; tour < tours; tour++) {
      let ligne = valeursDivision !== null
        ? t("adaptive.tour", "Tour {n} : {segment}, puis {exercice}", { n: tour + 1, segment: segment, exercice: exerciceDuJour(choisies[tour], options.sansMateriel) })
        : t("seances.tour", "Tour {n} : 1 km, puis {exercice}", { n: tour + 1, exercice: exerciceDuJour(choisies[tour], options.sansMateriel) });
      if (faibles.includes(choisies[tour])) ligne = "<strong>" + ligne + t("seances.pointFaible", " (point faible)") + "</strong>";
      stations.push(ligne);
    }
    corps.push(liste(stations));
    if (phase === "intensite" && valeursDivision !== null) {
      corps.push(t("adaptive.chargesDivision", 'Utilise les charges de ta division (voir <a href="poids.html">Mes charges</a>).'));
    } else if (phase === "intensite") {
      corps.push(t("seances.56", 'Utilise les charges de ta catégorie (voir <a href="toutes-charges.html">Toutes les charges</a>).'));
    } else {
      corps.push(t("seances.57", "Utilise des charges un peu plus légères que celles de ta catégorie, pour garder un geste propre."));
    }
    conseilDuo = t("seances.58", "Courez ensemble, puis partagez la station comme le jour de la course.");
  }

  if (type === "Simulation") {
    echauffement = assis ? t("adaptive.echauffementSimu", "15 minutes : propulsion lente, mobilité des épaules, puis quelques répétitions légères de chaque station.")
      : t("seances.59", "15 minutes : footing lent, gammes, puis quelques répétitions légères de chaque station.");
    if (dureeMax >= 120) {
      resume = t("seances.60", "La course complète, chronométrée");
      minutesEstimees = 120;
      corps.push(valeursDivision !== null
        ? t("adaptive.simuComplete", 'La course complète : 8 × ({segment} + 1 station), aux distances de ta division. Lance le chrono de la page <a href="simulation.html">Simulation</a> pour enregistrer tes temps.', { segment: segment })
        : t("seances.61", 'La course complète : 8 × (1 km + 1 station). Lance le chrono de la page <a href="simulation.html">Simulation</a> pour enregistrer tes temps.'));
    } else {
      // Pas assez de temps pour tout : une demi-simulation
      resume = valeursDivision !== null ? t("adaptive.demiSimuResume", "Demi-simulation : 4 × ({segment} + 1 station)", { segment: segment })
        : t("seances.62", "Demi-simulation : 4 × (1 km + 1 station)");
      minutesEstimees = Math.min(dureeMax, 75);
      corps.push(valeursDivision !== null
        ? t("adaptive.demiSimu", "Une demi-simulation : les 4 premiers tours ({segment} + 1 station), au rythme de la course. Note ton temps.", { segment: segment })
        : t("seances.63", "Une demi-simulation : les 4 premiers tours (1 km + 1 station), au rythme de la course. Note ton temps."));
      corps.push(t("seances.64", 'Quand tu auras 2 heures devant toi, fais la course complète avec le chrono de la page <a href="simulation.html">Simulation</a>.'));
    }
    corps.push(t("seances.65", "Garde un rythme que tu peux tenir jusqu'au bout : le but est de bien gérer ton effort."));
    if (allures !== null && assis) {
      corps.push(t("adaptive.repere", "Repère : environ {allure} par km sur les segments de propulsion.", { allure: formaterAllure(allures.hyrox) }));
    } else if (allures !== null && profil.reprise !== "course") {
      corps.push(t("seances.repere", "Repère : environ {allure} par km sur les parties de course.", { allure: formaterAllure(allures.hyrox) }));
    }
    if (options.sansMateriel) {
      corps.push(t("seances.66", "Sans matériel, fais-la avec les exercices de remplacement de la séance « Technique des stations »."));
    }
    conseilDuo = t("seances.67", 'Répartissez les stations comme dans votre <a href="plan.html">plan de course</a>.');
  }

  if (type === "Récupération active") {
    echauffement = t("seances.68", "Pas besoin d'échauffement : commence très doucement.");
    resume = t("seances.69", "20 à 30 min très léger + mobilité");
    minutesEstimees = 40;
    if (assis) {
      corps.push(t("adaptive.recup1", "20 à 30 minutes d'effort très léger : propulsion, ergocycle à bras, natation ou rameur adapté."));
      corps.push(t("adaptive.recup2", "Puis 10 minutes de mobilité : épaules, poignets, nuque et dos."));
    } else {
      corps.push(t("seances.70", "20 à 30 minutes d'effort très léger : vélo, marche, natation ou rameur."));
      corps.push(t("seances.71", "Puis 10 minutes de mobilité : hanches, chevilles, épaules et dos."));
    }
    retour = t("seances.72", "Tu dois finir la séance plus en forme qu'au début.");
    conseilDuo = t("seances.73", "Une séance tranquille à faire ensemble, en discutant.");
  }

  // Relais : la simulation, c'est mes 2 parties au rythme de la course
  if (type === "Simulation" && mesPartiesRelais() !== null) {
    resume = t("seances.relaisSimuResume", "Tes 2 parties de relais, chronométrées");
    minutesEstimees = 45;
    corps = [t("seances.relaisSimu", "Tes 2 parties de relais, au rythme de la course, avec 3 à 5 minutes de récupération entre les deux. Note ton temps sur chaque partie :"),
      liste(mesPartiesRelais().map(function (numero) { return nomPartie(numero); })),
      t("seances.65", "Garde un rythme que tu peux tenir jusqu'au bout : le but est de bien gérer ton effort.")];
  }

  // Reprise après blessure : la course des enchaînements et des simulations est allégée
  if (profil.reprise === "course" && (type === "Enchaînement Hyrox" || type === "Simulation")) {
    corps.push(t("seances.74", "Tu reprends la course : remplace chaque 1 km par 500 m de footing très facile ou de la marche rapide, selon l'avis de ton kiné ou de ton médecin."));
  }

  // Zone à ménager : un conseil adapté au type de séance
  const zones = profil.zones || [];
  if (zones.length > 0) {
    const listeZones = zones.map(function (zone) { return nomsZones[zone].toLowerCase(); }).join(", ");
    const courseOuStations = ["Course d'endurance", "Course fractionnée", "Test d'allure"].includes(type);
    const stations = ["Technique des stations", "Enchaînement Hyrox", "Simulation"].includes(type);
    let conseil;
    if (partiesMuscu[type] !== undefined) {
      conseil = t("zones.conseilMuscu", "Zone à ménager ({zones}) : les exercices qui la sollicitent ont été remplacés. Si un mouvement fait mal, arrête-le, et choisis la version sans saut du finisher.", { zones: listeZones });
    } else if (courseOuStations && zones.some(function (zone) { return ["genoux", "chevilles", "dos"].includes(zone); })) {
      conseil = t("zones.conseilCourse", "Zone à ménager ({zones}) : cours sur un sol souple, avec une foulée courte, et remplace une partie de la course par du vélo ou du rameur si ça tire.", { zones: listeZones });
    } else if (stations) {
      conseil = t("zones.conseilStations", "Zone à ménager ({zones}) : sur les stations qui la sollicitent, réduis la charge ou l'amplitude, ou passe à la suivante.", { zones: listeZones });
    } else {
      conseil = t("zones.conseilAutre", "Zone à ménager ({zones}) : adapte ou saute les mouvements qui la sollicitent.", { zones: listeZones });
    }
    corps.push('<p class="adaptation">' + conseil + " " + t("zones.douleur", "Une douleur qui dure demande l'avis d'un médecin ou d'un kiné.") + "</p>");
  }

  // Adaptive : la séance s'adapte à la famille de ma division (assis, membre inférieur…)
  let conseilAdaptive = "";
  if (famille !== null) {
    const course = ["Course d'endurance", "Course fractionnée", "Récupération active"].includes(type);
    const stations = ["Technique des stations", "Enchaînement Hyrox", "Simulation"].includes(type);
    const renfo = type === "Renforcement" || partiesMuscu[type] !== undefined;
    if (famille === "assis") {
      if (course) conseilAdaptive = t("adaptive.coursAssis2", "fie-toi à ton ressenti : en fauteuil, les allures en minutes par kilomètre ne s'appliquent pas.");
      if (stations) conseilAdaptive = t("adaptive.stationsAssis2", "les distances et les charges de ta division sont dans « Mes charges ». Entraîne-toi avec le fauteuil que tu utiliseras le jour de la course.");
      if (renfo) conseilAdaptive = t("adaptive.renfoAssis2", "si ta fonction de tronc est limitée, fais le gainage calé ou sanglé dans ton fauteuil.");
    }
    if (famille === "membre-inferieur") {
      if (course) conseilAdaptive = t("adaptive.coursMI", "adapte la course à ta prothèse, à tes béquilles ou à ta douleur. Réduis le nombre d'impacts si besoin et complète avec du rameur ou du SkiErg au même ressenti d'effort.");
      if (stations) conseilAdaptive = t("adaptive.stationsMI2", "les distances et les charges de ta division sont dans « Mes charges ». Les variantes autorisées sont déjà dans la liste des stations.");
      if (renfo) conseilAdaptive = t("adaptive.renfoMI", "garde les exercices de jambes que tu fais sans douleur, en unilatéral si besoin, et renforce davantage le haut du corps et le gainage.");
    }
    if (famille === "membre-superieur") {
      if (stations) conseilAdaptive = t("adaptive.stationsMS", "trouve ta prise sur le SkiErg, le rameur et les sleds, et entraîne les wall balls en squat seul si tu ne lances pas la balle. Sangles et crochets ne sont permis qu'en déficit majeur.");
      if (renfo) conseilAdaptive = t("adaptive.renfoMS", "fais les exercices de bras en unilatéral ou avec ton équipement adapté, et garde tout le travail de jambes et de gainage.");
    }
    if (famille === "vision") {
      if (course) conseilAdaptive = t("adaptive.coursVision", "cours avec ton guide et votre cordon (non élastique, environ 50 cm) dès que possible : c'est aussi un entraînement pour lui.");
      if (stations) conseilAdaptive = t("adaptive.stationsVision", "répète les enchaînements avec ton guide pour caler les transitions et vos repères à chaque station.");
    }
    if (famille === "audition" && stations) {
      conseilAdaptive = t("adaptive.stationsAudition", "le jour J, beaucoup d'annonces se font au micro : repère à l'avance les signaux visuels et convenez de gestes avec ton accompagnant si tu en as un.");
    }
    if (famille === "neuro") {
      conseilAdaptive = t("adaptive.neuro", "adapte le volume à ta forme du jour et arrête-toi avant de perdre le contrôle du mouvement. Les distances de ta division sont dans « Mes charges ».");
    }
    if (famille === "petite-stature" && stations) {
      conseilAdaptive = t("adaptive.stationsPetite", "entraîne-toi avec les distances et les charges de ta division, qui sont réduites (par exemple 50 wall balls à une cible plus basse). Tu les trouves dans « Mes charges ».");
    }
  }

  // La durée estimée, ajoutée au résumé
  resume += " · ≈ " + minutesEstimees + " min";
  return { resume: resume, echauffement: echauffement, corps: corps, retour: retour, conseilDuo: conseilDuo, conseilAdaptive: conseilAdaptive, intervalles: intervalles };
}

// Une ligne courte pour la liste : "6 × 1 min vite"
function resumeSeance(type, options) {
  return preparerSeance(type, options).resume;
}

// Le contenu complet, affiché quand on ouvre la séance
function contenuSeance(type, options) {
  const seance = preparerSeance(type, options);
  let html = '<div class="contenu">';
  html += "<p><strong>" + t("seances.echauffement", "Échauffement :") + "</strong> " + seance.echauffement + "</p>";
  html += "<p><strong>" + t("seances.seance", "Séance :") + "</strong></p>";
  for (const ligne of seance.corps) {
    // Une ligne est soit une phrase, soit déjà une liste d'exercices
    html += (ligne.startsWith("<ul>") || ligne.startsWith("<p")) ? ligne : "<p>" + ligne + "</p>";
  }
  // Le fractionné : un bouton pour lancer le minuteur avec les durées de la séance
  if (seance.intervalles !== null) {
    const i = seance.intervalles;
    let adresse = "minuteur.html?rep=" + i.repetitions + "&effort=" + (i.effort === null ? 0 : i.effort) + "&recup=" + i.recup;
    if (i.effort === null) adresse += "&distance=" + encodeURIComponent(i.distance);
    if (i.allure !== undefined) adresse += "&allure=" + encodeURIComponent(i.allure) + "&zone=" + i.zone + "&base=" + i.base;
    html += '<a class="bouton secondaire" href="' + adresse + '">' + t("minuteur.lancer", "Lancer le minuteur") + "</a>";
  }
  html += "<p><strong>" + t("seances.retour", "Retour au calme :") + "</strong> " + seance.retour + "</p>";
  if (seance.conseilAdaptive !== "") {
    html += '<p class="adaptation">' + t("adaptive.pourToi", "Adapté pour toi : ") + seance.conseilAdaptive + "</p>";
  }
  if (options.aDeux && seance.conseilDuo !== "") {
    html += '<p class="adaptation">' + t("seances.aDeux", "À deux : ") + seance.conseilDuo + "</p>";
  }
  html += "</div>";
  return html;
}
