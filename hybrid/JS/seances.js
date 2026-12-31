// ===== Le contenu détaillé des séances =====
// Ce fichier est chargé avant planning.js : il ne fait que préparer le texte des séances.

// Plus ou moins de travail selon le niveau
const facteursNiveau = { "Débutant": 0.75, "Confirmé": 1, "Pro": 1.25 };

// Les 8 stations, dans l'ordre de la course
const ordreStations = ["ski", "push", "pull", "burpees", "row", "farmer", "fente", "ball"];

// Les burpees se font sans matériel ; les autres stations sont dans options-materiel.js
const exerciceBurpees = ["Burpee broad jumps", t("seances.9", "10 répétitions")];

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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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

// ===== La progression : chaque séance change selon la phase et la semaine du cycle =====

// Les exercices secondaires de la muscu changent un cycle sur deux (les gros exercices restent, pour voir ses progrès).
// Position dans le programme -> [nom, clé pour les zones à ménager]
const variantesMuscu = {
  jambes: {
    avec: { 1: [t("variante.1", "Montées sur un banc avec haltères"), "fentes"], 2: [t("variante.2", "Leg extension, 2 secondes de pause en haut"), "legext"], 3: [t("variante.3", "Mollets assis"), "mollets"] },
    sans: { 1: [t("variante.4", "Fentes arrière"), "fentes"], 2: [t("variante.5", "Squat avec 2 secondes de pause en bas"), "squatlent"], 3: [t("variante.6", "Mollets sur une marche, 2 secondes de pause en haut"), "mollets"] }
  },
  post: {
    avec: { 1: [t("variante.7", "Hip thrust, 2 secondes de pause en haut")], 2: [t("variante.8", "Leg curl assis")], 3: [t("variante.9", "Good morning léger"), "goodmorning"], 4: [t("variante.10", "Abducteurs à la machine, buste penché en avant")] },
    sans: { 1: [t("variante.11", "Good morning avec un sac à dos, descente en 4 secondes"), "goodmorning"], 2: [t("variante.12", "Pont fessier, pieds surélevés")], 3: [t("variante.13", "Élévations de jambe, couché sur le côté")], 4: [t("variante.14", "Nageur, à plat ventre"), "superman"] }
  },
  push: {
    avec: { 1: [t("variante.15", "Développé épaules avec haltères"), "militaire"], 2: [t("variante.16", "Écarté avec haltères ou à la poulie"), "incline"], 3: [t("variante.17", "Élévations latérales à la poulie"), "lateral"], 4: [t("variante.18", "Triceps à la corde")] },
    sans: { 1: [t("variante.19", "Pompes prise serrée"), "pompes"], 2: [t("variante.20", "Pike push-ups, descente en 3 secondes"), "pike"], 3: [t("variante.21", "Pompes diamant, sur les genoux si besoin"), "dips"], 4: [t("variante.22", "Élévations frontales avec des bouteilles"), "lateral"] }
  },
  pull: {
    avec: { 1: [t("variante.23", "Rowing à un bras à la poulie"), "rowing"], 2: [t("variante.24", "Tirage horizontal, prise large")], 3: [t("variante.25", "Oiseau à la machine ou à la poulie")], 4: [t("variante.26", "Curl marteau")] },
    sans: { 1: [t("variante.27", "Rowing avec un sac à dos, 2 secondes de pause en haut"), "rowing"], 2: [t("variante.14", "Nageur, à plat ventre"), "superman"], 3: [t("variante.28", "Curl avec un sac à dos, descente en 3 secondes")] }
  },
  haut: {
    avec: { 2: [t("variante.24", "Tirage horizontal, prise large")], 3: [t("variante.17", "Élévations latérales à la poulie"), "lateral"], 4: [t("variante.29", "Curl marteau puis triceps à la corde")] },
    sans: { 2: [t("variante.20", "Pike push-ups, descente en 3 secondes"), "pike"], 3: [t("variante.14", "Nageur, à plat ventre"), "superman"], 4: [t("variante.21", "Pompes diamant, sur les genoux si besoin"), "dips"] }
  },
  bas: {
    avec: { 2: [t("variante.1", "Montées sur un banc avec haltères"), "fentes"], 3: [t("variante.8", "Leg curl assis")], 4: [t("variante.3", "Mollets assis"), "mollets"] },
    sans: { 2: [t("variante.4", "Fentes arrière"), "fentes"], 3: [t("variante.11", "Good morning avec un sac à dos, descente en 4 secondes"), "goodmorning"], 4: [t("variante.6", "Mollets sur une marche, 2 secondes de pause en haut"), "mollets"] }
  },
  corps: {
    avec: { 3: [t("variante.23", "Rowing à un bras à la poulie"), "rowing"], 4: [t("variante.15", "Développé épaules avec haltères"), "militaire"] },
    sans: { 4: [t("variante.20", "Pike push-ups, descente en 3 secondes"), "pike"] }
  }
};
// En fauteuil
const variantesMuscuAssis = {
  push: { avec: { 3: [t("variante.30", "Élévations latérales assis, à la poulie"), "lateral"], 4: [t("variante.18", "Triceps à la corde")] }, sans: {} },
  pull: { avec: { 1: [t("variante.31", "Rowing à la poulie, prise large")], 3: [t("variante.25", "Oiseau à la machine ou à la poulie")], 4: [t("variante.26", "Curl marteau")] }, sans: {} },
  haut: { avec: { 3: [t("variante.31", "Rowing à la poulie, prise large")] }, sans: {} }
};

// Les répétitions avec du matériel, semaine par semaine dans le cycle (la 4e est allégée)
// gros : les 2 premiers exercices · petits : les suivants
const repetitionsMuscu = {
  base: { gros: ["12", "10-12", "10", "10"], petits: ["15", "12-15", "12", "12"] },
  construction: { gros: ["8-10", "8", "6-8", "8"], petits: ["12", "10-12", "10", "10"] },
  construction2: { gros: ["8", "6-8", "6", "8"], petits: ["10-12", "10", "8-10", "10"] },
  intensite: { gros: ["6-8", "6", "5-6", "6"], petits: ["12-15", "15", "15-20", "12"] },
  affutage: { gros: ["6", "6"], petits: ["10", "10"] }
};
// Les répétitions gardées « en réserve » à la fin d'une série : de moins en moins, puis on souffle
const reserveMuscu = [3, 2, 1, 4];

function consigneReserve(travail, semaine) {
  const n = travail === "affutage" ? 3 : reserveMuscu[semaine];
  return n > 1 ? t("muscuSeance.reserves", "Charge : garde environ {n} répétitions en réserve.", { n: n })
    : t("muscuSeance.reserve1", "Charge : garde environ 1 répétition en réserve.");
}

// "10 par jambe" -> "8 par jambe" ; les durées et « au maximum, moins 2 » sont traitées à part
function repetitionsDuJour(texte, rang, travail, deuxiemeCycle, semaine, sansMateriel) {
  if (!/^\d/.test(texte)) return texte;
  if (/^\d+ s/.test(texte)) {
    // Gainage : 5 secondes de plus chaque semaine
    return texte.replace(/^\d+/, function (n) { return Number(n) + [0, 5, 10, 0][semaine]; });
  }
  if (sansMateriel) {
    // Au poids du corps, on ne peut pas charger : on ajoute des répétitions
    return texte.replace(/\d+/g, function (n) { return Math.max(6, Number(n) + (travail === "affutage" ? -2 : [0, 2, 3, -2][semaine])); });
  }
  const grille = repetitionsMuscu[travail === "construction" && deuxiemeCycle ? "construction2" : travail];
  return texte.replace(/^\d+(-\d+)?/, (rang < 2 ? grille.gros : grille.petits)[semaine]);
}

function consigneFinisher(travail, allegee) {
  if (allegee) return t("finisher.allegee", "Une série de moins, sans forcer.");
  return {
    base: t("finisher.base", "Rythme régulier, 1 min 30 de repos."),
    construction: t("finisher.construction", "1 min de repos."),
    intensite: t("finisher.intensite", "Au rythme de la course, 30 s de repos."),
    affutage: t("finisher.affutage", "La moitié des séries, sans forcer.")
  }[travail];
}

// La reprise après blessure, semaine par semaine : [minutes de course, blocs] avec 1 minute de marche entre les blocs,
// puis à partir de la 7e semaine [minutes en continu, accélérations]. Une semaine sur 4 est plus légère.
const reprises = [
  [2, 8], [3, 7], [5, 5], [4, 5],
  [8, 3], [10, 3], [25, 0], [20, 0],
  [30, 0], [35, 0], [40, 4], [30, 4]
];

// À quoi sert la séance, dans la phase en cours
function objectifSeance(type, travail, allegee, exigeant) {
  if (type === "Test d'allure" || type === "Récupération active") return "";
  if (allegee) return t("cycle.allegee", "semaine allégée, pour récupérer et repartir plus haut.");
  let famille = "hyrox";
  if (type === "Course d'endurance" || type === "Course fractionnée") famille = "course";
  if (type === "Renforcement" || partiesMuscu[type] !== undefined) famille = "muscu";
  return {
    course: {
      base: exigeant ? t("cycle.courseBaseVma", "faire monter ta VMA, et construire l'endurance qui va avec.") : tFauteuil("cycle.courseBase", "construire ton endurance et une foulée solide, avant de chercher la vitesse."),
      construction: exigeant ? tFauteuil("cycle.courseConstructionSeuil", "relever ton seuil et continuer la VMA, pour courir vite plus longtemps.") : t("cycle.courseConstruction", "tenir un effort soutenu de plus en plus longtemps."),
      intensite: t("cycle.courseIntensite", "installer ton allure de course, celle que tu tiendras entre les stations."),
      affutage: t("cycle.courseAffutage", "garder du rythme sans te fatiguer avant le jour J.")
    },
    muscu: {
      base: t("cycle.muscuBase", "du volume et un geste propre, avec des charges modérées."),
      construction: t("cycle.muscuConstruction", "gagner en force. Moins de répétitions, mais plus lourd."),
      intensite: t("cycle.muscuIntensite", "garder ta force sur les gros exercices, et l'endurance musculaire de la course sur les autres."),
      affutage: t("cycle.muscuAffutage", "entretenir ta force avec peu de séries, sans courbatures avant le jour J.")
    },
    hyrox: {
      base: t("cycle.hyroxBase", "apprendre les gestes des stations, sans chercher la vitesse."),
      construction: tFauteuil("cycle.hyroxConstruction", "t'habituer à courir avec les jambes lourdes."),
      intensite: t("cycle.hyroxIntensite", "te rapprocher des conditions du jour J."),
      affutage: t("cycle.hyroxAffutage", "réviser tes repères, sans te fatiguer.")
    }
  }[famille][travail];
}

// 30 -> "30 s", 90 -> "1 min 30"
function dureeCourte(secondes) {
  const minutes = Math.floor(secondes / 60);
  const reste = secondes % 60;
  if (minutes === 0) return reste + " s";
  return minutes + " min" + (reste > 0 ? " " + reste : "");
}

// Le fractionné, semaine par semaine dans le cycle : zone, répétitions, effort et récupération en secondes.
// distances : l'effort se fait à la distance, en mètres (la plus longue qui tient dans le temps disponible)
const fractionnes = {
  base: [
    { zone: "vite", fois: 8, effort: 30, recup: 60 },
    { zone: "vite", fois: 6, effort: 60, recup: 90 },
    { zone: "vite", fois: 8, effort: 45, recup: 90, cote: true },
    { zone: "vite", fois: 5, effort: 60, recup: 90 }
  ],
  construction: [
    { zone: "seuil", fois: 5, effort: 180, recup: 120 },
    { zone: "seuil", fois: 4, effort: 240, recup: 120 },
    { zone: "seuil", fois: 3, effort: 360, recup: 120 },
    { zone: "vite", fois: 6, effort: 60, recup: 90 }
  ],
  // Le 2e cycle : les mêmes efforts avec moins de récupération, puis des blocs plus longs
  construction2: [
    { zone: "seuil", fois: 5, effort: 180, recup: 90 },
    { zone: "seuil", fois: 4, effort: 300, recup: 120 },
    { zone: "seuil", fois: 3, effort: 420, recup: 120 },
    { zone: "vite", fois: 8, effort: 45, recup: 75 }
  ],
  intensite: [
    { zone: "hyrox", fois: 5, distances: [1000, 800], recup: 90 },
    { zone: "hyrox", fois: 8, distances: [500, 400], recup: 45 },
    { zone: "hyrox", fois: 6, distances: [1000, 800], recup: 60 },
    { zone: "hyrox", fois: 4, distances: [500, 400], recup: 60 }
  ],
  intensite2: [
    { zone: "hyrox", fois: 6, distances: [1000, 600], recup: 60 },
    { zone: "hyrox", fois: 3, distances: [2000, 1500, 1200, 1000], recup: 120, minimum: 2 },
    { zone: "hyrox", fois: 7, distances: [1000, 800], recup: 45 },
    { zone: "hyrox", fois: 4, distances: [500, 400], recup: 60 }
  ],
  affutage: [
    { zone: "vite", fois: 4, effort: 120, recup: 120 },
    { zone: "vite", fois: 4, effort: 60, recup: 120 }
  ]
};

// Dès le niveau Confirmé : VMA en base, seuil et VMA longue en construction, allure Hyrox en intensité.
// efforts : la plus longue durée qui tient dans le temps disponible · serie : répétitions par série · pause : entre les séries
const fractionnesExigeants = {
  base: [
    { nom: "vmaCourte", zone: "vma", fois: 16, efforts: [30], recup: 30, serie: 8, pause: 180, minimum: 8 },
    { nom: "cotes", zone: "vma", fois: 10, efforts: [45], recup: 75, cote: true },
    { nom: "vmaCourte", zone: "vma", fois: 12, efforts: [60], recup: 60, minimum: 8 },
    { nom: "vmaCourte", zone: "vma", fois: 10, efforts: [30], recup: 30, minimum: 8 }
  ],
  construction: [
    { nom: "seuil", zone: "seuil", fois: 3, efforts: [480, 360, 300, 240], recup: 120, minimum: 3 },
    { nom: "vmaLongue", zone: "vite", fois: 6, efforts: [180], recup: 120 },
    { nom: "seuil", zone: "seuil", fois: 2, efforts: [900, 720, 480], recup: 120, minimum: 2 },
    { nom: "vmaCourte", zone: "vma", fois: 8, efforts: [60], recup: 60, minimum: 6 }
  ],
  construction2: [
    { nom: "seuil", zone: "seuil", fois: 4, efforts: [480, 300, 240], recup: 90, minimum: 3 },
    { nom: "vmaLongue", zone: "vite", fois: 5, efforts: [240, 180], recup: 150, minimum: 3 },
    { nom: "seuil", zone: "seuil", fois: 2, efforts: [1200, 900, 720, 480], recup: 90, minimum: 2 },
    { nom: "vmaCourte", zone: "vma", fois: 12, efforts: [30], recup: 30, minimum: 8 }
  ],
  intensite: [
    { nom: "hyrox", zone: "hyrox", fois: 6, distances: [1000, 800], recup: 90 },
    { nom: "vmaCourte", zone: "vma", fois: 20, efforts: [30], recup: 30, serie: 10, pause: 180, minimum: 8 },
    { nom: "hyrox", zone: "hyrox", fois: 3, distances: [2000, 1500, 1200, 1000], recup: 120, minimum: 2 },
    { nom: "hyrox", zone: "hyrox", fois: 4, distances: [500, 400], recup: 60 }
  ],
  intensite2: [
    { nom: "hyrox", zone: "hyrox", fois: 7, distances: [1000, 600], recup: 60 },
    { nom: "vmaLongue", zone: "vite", fois: 5, efforts: [180], recup: 120 },
    { nom: "hyrox", zone: "hyrox", fois: 8, distances: [1000, 800], recup: 45 },
    { nom: "hyrox", zone: "hyrox", fois: 4, distances: [500, 400], recup: 60 }
  ],
  affutage: [
    { nom: "vmaCourte", zone: "vma", fois: 6, efforts: [60], recup: 90 },
    { nom: "vmaCourte", zone: "vma", fois: 6, efforts: [30], recup: 60 }
  ]
};
const nomsFractionnes = {
  vmaCourte: t("fractionne.vmaCourte", "VMA courte"),
  vmaLongue: t("fractionne.vmaLongue", "VMA longue"),
  cotes: t("fractionne.cotes", "Côtes"),
  seuil: t("fractionne.nomSeuil", "Seuil"),
  hyrox: t("fractionne.nomHyrox", "Allure Hyrox")
};
// À quoi doit ressembler l'effort
const consignesFractionnes = {
  vmaCourte: tFauteuil("fractionne.consigneVmaCourte", "Tu ne peux plus parler. Garde la même vitesse de la première à la dernière répétition."),
  vmaLongue: t("fractionne.consigneVmaLongue", "Un peu en dessous de ta VMA : ne pars pas trop vite."),
  seuil: tFauteuil("fractionne.consigneSeuil", "Dur mais régulier : tu ne peux dire que quelques mots."),
  hyrox: tFauteuil("fractionne.consigneHyrox", "Ton rythme du jour J : tiens-le sans ralentir.")
};

// Dès le niveau Confirmé, des exercices en plus quand la séance dure 1 h 30 ou plus
// (laissés de côté si l'exercice sollicite une zone à ménager)
const supplementsMuscu = {
  jambes: {
    avec: [[t("supplement.1", "Presse à cuisses, pieds hauts"), 3, "12", "squat"], [t("supplement.2", "Adducteurs à la machine"), 3, "15"]],
    sans: [[t("muscu.18", "Pont fessier sur une jambe"), 3, t("muscu.17", "12 par jambe")], [t("seances.16", "Chaise contre un mur"), 3, t("muscu.45", "45 secondes"), "squat"]]
  },
  post: {
    avec: [[t("supplement.3", "Kettlebell swings"), 3, "15", "rdl"], [t("muscu.46", "Gainage planche"), 3, t("muscu.45", "45 secondes"), "gainage"]],
    sans: [[t("supplement.4", "Gainage sur le côté"), 3, t("supplement.5", "30 secondes par côté")], [t("supplement.6", "Bird dog, à quatre pattes"), 3, t("supplement.7", "10 par côté")]]
  },
  push: {
    avec: [[t("supplement.8", "Dips"), 3, "10", "dips"], [t("muscu.46", "Gainage planche"), 3, t("muscu.45", "45 secondes"), "gainage"]],
    sans: [[t("supplement.9", "Pompes mains surélevées, lentes"), 3, "12", "pompes"], [t("muscu.46", "Gainage planche"), 3, t("muscu.45", "45 secondes"), "gainage"]]
  },
  pull: {
    avec: [[t("supplement.10", "Pull-over à la poulie"), 3, "12", "lateral"], [t("supplement.4", "Gainage sur le côté"), 3, t("supplement.5", "30 secondes par côté")]],
    sans: [[t("supplement.4", "Gainage sur le côté"), 3, t("supplement.5", "30 secondes par côté")], [t("supplement.6", "Bird dog, à quatre pattes"), 3, t("supplement.7", "10 par côté")]]
  },
  haut: {
    avec: [[t("supplement.11", "Développé incliné avec haltères"), 3, "12", "incline"], [t("muscu.39", "Face pull"), 3, "15"]],
    sans: [[t("muscu.42", "Rowing avec un sac à dos lesté"), 3, "12", "rowing"], [t("muscu.46", "Gainage planche"), 3, t("muscu.45", "45 secondes"), "gainage"]]
  },
  bas: {
    avec: [[t("muscu.13", "Hip thrust"), 3, "10"], [t("muscu.46", "Gainage planche"), 3, t("muscu.45", "45 secondes"), "gainage"]],
    sans: [[t("seances.16", "Chaise contre un mur"), 3, t("muscu.45", "45 secondes"), "squat"], [t("muscu.46", "Gainage planche"), 3, t("muscu.45", "45 secondes"), "gainage"]]
  },
  corps: {
    avec: [[t("muscu.3", "Fentes marchées avec haltères"), 3, t("muscu.2", "10 par jambe"), "fentes"], [t("muscu.48", "Tirage vertical"), 3, "10"]],
    sans: [[t("muscu.9", "Fentes marchées"), 3, t("muscu.8", "15 par jambe"), "fentes"], [t("muscu.23", "Superman"), 3, "15", "superman"]]
  }
};

// En fauteuil : de quoi protéger les épaules, dans toutes les séances
const supplementsMuscuAssis = {
  avec: [[t("supplement.12", "Rotations externes de l'épaule à la poulie, légères"), 3, "15"], [t("supplement.13", "Rapprochement des omoplates à la poulie"), 3, "15"]],
  sans: [[t("supplement.14", "Rotations externes de l'épaule avec un élastique, légères"), 3, "15"], [t("supplement.15", "Rapprochement des omoplates avec un élastique"), 3, "15"]]
};

// L'endurance, semaine par semaine : la forme de la séance et la part du temps maximum de la phase
const endurances = {
  base: [["simple", 0.8], ["accelerations", 0.9], ["vallonne", 1], ["simple", 0.7]],
  construction: [["progressif", 0.85], ["blocs", 0.9], ["longue", 1], ["simple", 0.7]],
  intensite: [["accelerations", 0.8], ["blocs", 0.9], ["fatigue", 0.9], ["simple", 0.65]],
  affutage: [["accelerations", 1], ["accelerations", 0.7]]
};

// Le conseil technique de chaque station, pour les 2 stations à soigner dans la semaine
const conseilsStations = {
  ski: t("technique.ski", "engage le poids du corps vers le bas avant de tirer avec les bras."),
  push: t("technique.push", "bras fixes, buste penché, petits pas réguliers."),
  pull: t("technique.pull", "recule avec les jambes et garde le dos droit, les bras ne font que suivre."),
  burpees: t("technique.burpees", "cherche un rythme régulier plutôt que des sauts très longs."),
  row: t("technique.row", "pousse d'abord avec les jambes, puis le dos, puis les bras."),
  farmer: t("technique.farmer", "épaules basses, buste droit, pas courts et rapides."),
  fente: t("technique.fente", "le genou arrière frôle le sol, le buste reste droit."),
  ball: t("technique.ball", "lance avec la poussée des jambes, et respire à chaque répétition.")
};

// La version adaptée d'une station pour ma division, ou null s'il n'y en a pas
// (sans le matériel de la station, on prend la version sans matériel)
function exerciceAdaptive(station, sansMateriel) {
  const versions = exercicesAdaptive[familleAdaptive()];
  if (versions === undefined || versions[station] === undefined) return null;
  const remplacee = station !== "burpees" && choixMateriel(station) !== "officiel";
  return sansMateriel || remplacee ? versions[station][1] : versions[station][0];
}

// L'exercice d'une station avec le matériel du jour : [nom, dose]
// rang : avec plusieurs remplaçants, il change d'une semaine et d'une séance à l'autre
function exerciceStation(station, sansMateriel, rang) {
  const adaptee = exerciceAdaptive(station, sansMateriel);
  if (adaptee !== null) return adaptee;
  if (station === "burpees") return exerciceBurpees;
  return exerciceMateriel(station, sansMateriel ? "aucune" : choixMateriel(station), rang);
}

// Le même, en une ligne : "Nom : dose"
function exerciceDuJour(station, sansMateriel, rang) {
  const exercice = exerciceStation(station, sansMateriel, rang);
  return t("seances.exerciceDose", "{nom} : {dose}", { nom: exercice[0], dose: exercice[1] });
}

// Les finishers de la muscu : [nombre de séries, station]
const finishers = {
  jambes: [[3, "ball"]], post: [[4, "farmer"]], push: [[2, "push"]], pull: [[3, "row"]], haut: [[3, "ski"]], bas: [[3, "ball"]], corps: [[2, "ball"], [2, "farmer"]]
};
const finishersAssis = { push: [[3, "ski"]], pull: [[3, "row"]], haut: [[2, "farmer"]] };

function texteFinisher(partie, assis, sansMateriel, rang) {
  return (assis && finishersAssis[partie] ? finishersAssis : finishers)[partie].map(function ([series, station]) {
    const exercice = exerciceStation(station, sansMateriel, rang);
    return t("finisher.series", "{n} séries de {nom} ({dose})", { n: series, nom: exercice[0], dose: exercice[1] });
  }).join(t("finisher.puis", ", puis "));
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
    vma: allures.vma,
    vmaBase: allures.vmaBase,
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
// options = { phase, numeroSemaine, position, occurrence, niveau, sansMateriel, aDeux, profil }
function preparerSeance(type, options) {
  // En entraînement libre, les volumes sont ceux de la phase de construction
  const phase = options.phase === "libre" ? "construction" : options.phase;
  // La place de la semaine dans son cycle de 4 semaines (voir positionDansPhase dans calcul-planning.js)
  const position = options.position;
  const semaine = position.semaine;
  // Avec plusieurs remplaçants pour une station, on change à chaque séance
  const rangMateriel = options.numeroSemaine + (options.occurrence || 0);
  const allegee = semaine === 3;
  const occurrence = options.occurrence || 0;
  // Le travail du moment. En entraînement libre : un cycle « base », puis un cycle « construction », et ainsi de suite
  const travail = options.phase === "libre" ? (position.rang % 8 < 4 ? "base" : "construction") : options.phase;
  // Le 1er ou le 2e cycle de la phase : le 2e est un peu plus exigeant
  const deuxiemeCycle = options.phase === "libre" ? Math.floor(position.rang / 8) % 2 === 1 : Math.floor(position.rang / 4) % 2 === 1;
  const niveauChoisi = options.niveau;
  const profil = options.profil;
  // La musculation : salle complète, sans matériel, ou avec une partie du matériel
  const materielSalle = options.sansMateriel ? "aucune" : choixMateriel("muscu");
  const sansMuscu = materielSalle === "aucune";
  const muscuPartielle = Array.isArray(materielSalle) || (sansMuscu && (profil.zones || []).length > 0);
  const materielPossede = Array.isArray(materielSalle) ? materielSalle : [];
  // Dès le niveau Confirmé : VMA, seuil et endurance fondamentale, et des séances qui remplissent le temps choisi
  const exigeant = profilExigeant(profil, niveauChoisi);
  const seanceLongue = exigeant && profil.duree >= 90;
  // En salle, la reprise de la course ne raccourcit pas les séances
  const salleLongue = profilExperimente(niveauChoisi) && profil.duree >= 90;
  // La reprise après blessure : le nombre de semaines déjà passées, ou null
  const semaineReprise = semaineDeReprise(options.numeroSemaine, profil);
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
  let echauffement = assis ? t("adaptive.echauffementAssis", "10 min de propulsion facile, puis mobilité épaules et poignets.")
    : t("seances.26", "10 min de footing lent, puis quelques gammes.");
  let corps = [];
  let conseils = [];   // les explications, repliées sous la séance
  let retour = assis ? t("adaptive.retourAssis", "5 min de propulsion lente, puis étirements doux du haut du corps.")
    : t("seances.27", "5 min de marche, puis étirements doux.");
  let conseilDuo = "";
  let resume = "";
  let intervalles = null;   // pour le minuteur : { repetitions, effort, recup, distance } (effort null = à la distance)
  let chrono = null;        // le chrono de simulation à ouvrir : "complete", "demi-1", "demi-2" ou rien

  if (type === "Course d'endurance") {
    // Pas d'échauffement à part : l'allure est déjà facile. Les 5 premières minutes très relâchées sont comptées dans la durée.
    echauffement = "";
    retour = "";
    const depart = t("endurance.depart", "Les 5 premières minutes très relâchées.");
    const minutesDepart = exigeant ? 15 : 5;
    // Le temps maximum de la phase, sans jamais dépasser le temps disponible.
    // Chaque semaine en prend une part : la progression se voit même avec des séances courtes.
    const minutes = { base: 35, construction: 45, intensite: 50, affutage: 25 };
    let plafond = Math.min(dose(minutes[phase], niveauChoisi, 20), dureeMax - 15);
    if (seanceLongue) {
      // 1 h 30 ou plus : de vraies sorties d'endurance fondamentale
      plafond = Math.min(dose({ base: 65, construction: 75, intensite: 70, affutage: 40 }[phase], niveauChoisi, 20), dureeMax - 15);
    }
    // En fauteuil, on protège les épaules ; avec une prothèse ou une douleur de jambe, on limite les impacts
    let minutesSansImpact = 0;
    if (assis) plafond = Math.min(plafond, 60);
    // La 2e course d'endurance de la semaine prend la forme de la semaine suivante, en plus court
    const formes = endurances[travail];
    let forme = formes[(semaine + occurrence) % formes.length][0];
    // Une semaine allégée sur deux, quelques accélérations au lieu du footing simple
    if (allegee && forme === "simple" && position.cycle % 2 === 1) forme = "accelerations";
    const part = formes[semaine][1] * Math.pow(0.85, occurrence);
    // Arrondie à 5 minutes pour les longues sorties
    const arrondi = exigeant ? 5 : 1;
    const duree = Math.min(dureeMax, Math.round((Math.max(12, plafond * part) + minutesDepart) / arrondi) * arrondi);
    minutesEstimees = duree;
    if (famille === "membre-inferieur" && duree > 40) minutesSansImpact = duree - 40;
    // La course sur jambes fatiguées ajoute des fentes : pas en fauteuil, en Adaptive ou avec une zone à ménager
    if (forme === "fatigue" && ((famille !== null && famille !== "audition") || (profil.zones || []).length > 0)) forme = "blocs";
    // Le rythme revient doucement : pas encore de côtes, de blocs ni de jambes fatiguées
    if (semaineReprise !== null && semaineReprise < REPRISE_PHASE && forme !== "simple") forme = "accelerations";
    if (semaineReprise !== null && semaineReprise < REPRISE_RYTHME) {
      const etape = reprises[semaineReprise];
      // La 2e course de la semaine et l'affûtage : la même étape, en plus court
      const reduction = Math.pow(0.8, occurrence) * (phase === "affutage" ? 0.7 : 1);
      if (semaineReprise < REPRISE_CONTINU) {
        const blocs = Math.max(2, Math.min(Math.round(etape[1] * reduction), Math.floor((dureeMax - 15) / (etape[0] + 1))));
        minutesEstimees = 5 + blocs * (etape[0] + 1);
        echauffement = assis ? t("reprise.echauffementAssis", "5 min de propulsion très lente.") : t("reprise.echauffement", "5 min de marche rapide.");
        resume = tFauteuil("seances.repriseResume2", "{n} × ({m} min course + 1 min marche)", { n: blocs, m: etape[0] });
        corps.push(tFauteuil("reprise.blocs", "{n} × ({m} min de course en EF + 1 min de marche).", { n: blocs, m: etape[0] }));
      } else {
        const minutesContinu = Math.min(Math.round(etape[0] * reduction), dureeMax - 15) + minutesDepart;
        minutesEstimees = minutesContinu;
        // Pas assez de temps pour courir plus longtemps : on progresse avec quelques accélérations de plus
        const minutesManquantes = Math.max(0, etape[0] - (dureeMax - 15));
        const accelerations = Math.min(6, etape[1] + Math.round(minutesManquantes / 2.5));
        resume = tFauteuil("reprise.continuResume", "EF · {n} min sans marcher", { n: minutesContinu });
        corps.push(tFauteuil("reprise.continu", "{n} min de course en continu : tu dois pouvoir parler.", { n: minutesContinu }) + " " + depart);
        if (accelerations > 0) {
          resume += t("reprise.accelerationsResume", " + {n} accélérations", { n: accelerations });
          corps.push(tFauteuil("reprise.accelerations", "À la fin : {n} accélérations souples de 15 s, 1 min de trot entre chaque.", { n: accelerations }));
        }
      }
      corps.push(t("reprise.regle", "Aucune douleur pendant ni le lendemain ? Passe à la semaine suivante. Sinon, refais celle d'avant."));
      corps.push(t("seances.29", "Si la douleur revient : arrête-toi et demande l'avis de ton kiné ou de ton médecin."));
    } else {
      const noms = {
        simple: t("endurance.simple", "{n} min tranquilles", { n: duree }),
        accelerations: t("endurance.accelerations", "{n} min + accélérations", { n: duree }),
        vallonne: t("endurance.vallonne", "{n} min vallonnées", { n: duree }),
        progressif: t("endurance.progressif", "{n} min progressives", { n: duree }),
        blocs: t("endurance.blocs", "{n} min avec blocs à allure Hyrox", { n: duree }),
        longue: tFauteuil("endurance.longue", "Sortie longue : {n} min", { n: duree }),
        fatigue: t("endurance.fatigue", "{n} min sur jambes fatiguées", { n: duree })
      };
      resume = noms[forme];
      if (exigeant) {
        if (forme === "simple") noms.simple = t("endurance.continu", "{n} min en continu", { n: duree });
        resume = t("endurance.ef", "EF · {nom}", { nom: noms[forme] });
        conseils.push(t("endurance.pourquoiEF", "L'EF développe ton endurance sans te fatiguer. Si tu ne peux plus parler, ralentis."));
      }
      corps.push((assis
        ? t("adaptive.propulsionDetail", "{n} min de propulsion : tu dois pouvoir parler en poussant.", { n: duree })
        : t("seances.footingDetail", "{n} min de course : tu dois pouvoir parler en courant.", { n: duree })) + " " + depart);
      if (allures !== null) {
        resume += t("endurance.allure", " à {min}–{max}/km", { min: formaterAllure(allures.enduranceMin), max: formaterAllure(allures.enduranceMax) });
        corps.push(assis
          ? t("adaptive.allureEndurance", "Allure : {min} à {max} par km.", { min: formaterAllure(allures.enduranceMin), max: formaterAllure(allures.enduranceMax) })
          : t("seances.allureEndurance", "Allure : {min} à {max} par km.", { min: formaterAllure(allures.enduranceMin), max: formaterAllure(allures.enduranceMax) }));
      }
      if (minutesSansImpact > 0) {
        corps.push(t("adaptive.sansImpact", "Cours 40 min au maximum, puis {n} min de rameur, vélo ou SkiErg. Change plus tôt si l'appui devient douloureux.", { n: minutesSansImpact }));
      }
      // Ce qui change cette semaine
      if (forme === "accelerations") {
        corps.push(t("endurance.accelerationsDetail", "Dans les 10 dernières minutes : {n} accélérations souples de 20 s, 1 min lente entre chaque.", { n: travail === "affutage" ? 4 - semaine : 6 }));
      }
      if (forme === "vallonne") {
        corps.push(assis
          ? t("endurance.vallonneAssis", "Parcours avec quelques faux plats : garde le même effort en montée.")
          : t("endurance.vallonneDetail", "Parcours avec quelques montées, même effort partout. Sur tapis : 3 min à plat, 2 min à 3 %."));
      }
      if (forme === "progressif") {
        corps.push(t("endurance.progressifDetail", "Accélère un peu à chaque tiers, sans jamais être à bout de souffle."));
      }
      if (forme === "blocs") {
        const minutesBloc = (travail === "intensite" ? 5 : 4) + (deuxiemeCycle ? 1 : 0) + (seanceLongue ? 3 : 0);
        const nombreBlocs = Math.max(2, Math.min(seanceLongue ? 5 : 4, Math.floor((duree - minutesDepart - 8) / (minutesBloc + 3))));
        corps.push(tFauteuil("endurance.blocsDetail", "Au milieu : {n} × {m} min à ton allure Hyrox, 3 min faciles entre les blocs.", { n: nombreBlocs, m: minutesBloc }) +
          (allures !== null ? " " + t("endurance.blocsAllure", "Vise {allure} par km.", { allure: formaterAllure(allures.hyrox) }) : ""));
      }
      if (forme === "longue") {
        corps.push(tFauteuil("endurance.longueDetail", "La plus longue du cycle : la durée compte plus que la vitesse."));
      }
      if (forme === "fatigue") {
        corps.push(t("endurance.fatigueDetail", "Après 15 min, puis toutes les 8 min : 20 fentes au poids du corps, et tu repars tout de suite."));
      }
    }
    conseilDuo = tFauteuil("seances.30", "Courez ensemble, au rythme de celui ou celle qui va le moins vite.");
  }

  if (type === "Course fractionnée") {
    const tableau = exigeant ? fractionnesExigeants : fractionnes;
    // Reprise : le rythme revient par le fractionné court de la base, avant les séances de la phase
    const retourDuRythme = semaineReprise !== null && semaineReprise < REPRISE_PHASE;
    const grille = retourDuRythme ? fractionnes.base : tableau[deuxiemeCycle && tableau[travail + "2"] !== undefined ? travail + "2" : travail];
    // Le 2e fractionné de la semaine prend le format de la semaine suivante
    let choix = Object.assign({}, grille[(semaine + occurrence) % grille.length]);
    if (retourDuRythme) choix = { zone: "vite", fois: [5, 6, 8, 6][semaineReprise - REPRISE_RYTHME], effort: [30, 45, 60, 45][semaineReprise - REPRISE_RYTHME], recup: 90 };
    // Pas de côtes en fauteuil, en Adaptive (sauf sourd ou malentendant), ou avec les genoux ou les chevilles à ménager : la même chose à plat
    if (choix.cote && ((famille !== null && famille !== "audition") || (profil.zones || []).some(function (zone) { return zone === "genoux" || zone === "chevilles"; }))) {
      choix = exigeant ? { nom: "vmaCourte", zone: "vma", fois: 14, efforts: [45], recup: 45, minimum: 8 } : { zone: "vite", fois: 6, effort: 90, recup: 90 };
    }
    // Les 4 premières semaines avec les séances de la phase : 60 %, puis 80 % des répétitions
    if (semaineReprise !== null && semaineReprise >= REPRISE_PHASE && semaineReprise < REPRISE_PHASE + 4) {
      choix.fois = Math.max(2, Math.round(choix.fois * (semaineReprise < REPRISE_PHASE + 2 ? 0.6 : 0.8)));
    }
    const allureCible = allures === null ? null : { vma: allures.vma, vite: allures.vite, seuil: allures.seuil, hyrox: allures.hyrox }[choix.zone];
    // Sans l'échauffement ni le retour au calme (plus longs quand la séance dure 1 h 30 ou plus)
    let minutesAutour = seanceLongue ? 40 : 25;
    const tempsDisponible = dureeMax - minutesAutour;
    const minimum = choix.minimum || (choix.effort >= 240 ? 2 : 3);
    let distance = null;
    let minutesParRepetition;
    if (choix.distances !== undefined && valeursDivision !== null) {
      // Adaptive : toujours la distance d'un segment de ma division
      distance = segment;
      minutesParRepetition = 5 + choix.recup / 60;
      // Les blocs de 2 km deviennent 5 segments, avec leur récupération longue
      choix.fois = choix.distances[0] === 2000 ? 5 : Math.min(choix.fois, 6);
    } else if (choix.distances !== undefined) {
      // La plus longue distance qui permet de faire assez de répétitions dans le temps disponible
      const minutesPour = function (metres) { return metres / 1000 * (allureCible === null ? 5.5 : allureCible / 60) + choix.recup / 60; };
      const metres = choix.distances.find(function (m) { return minutesPour(m) * minimum <= tempsDisponible; }) || choix.distances[choix.distances.length - 1];
      distance = metres % 1000 === 0 ? metres / 1000 + " km" : metres + " m";
      minutesParRepetition = minutesPour(metres);
    } else {
      if (choix.efforts !== undefined) {
        // Le plus long effort qui permet de faire assez de répétitions dans le temps disponible
        choix.effort = choix.efforts.find(function (e) { return (e + choix.recup) / 60 * minimum <= tempsDisponible; }) || choix.efforts[choix.efforts.length - 1];
      }
      minutesParRepetition = (choix.effort + choix.recup) / 60;
    }
    // Entre deux séries, la récupération est plus longue
    const minutesPause = choix.serie !== undefined ? (choix.pause - choix.recup) / 60 : 0;
    const repetitionsMax = Math.floor((tempsDisponible - minutesPause) / minutesParRepetition);
    // Les très longs blocs au seuil n'augmentent pas avec le niveau : c'est déjà beaucoup
    const foisVoulues = choix.effort >= 720 ? choix.fois : dose(choix.fois, niveauChoisi, minimum);
    let repetitions = Math.max(minimum, Math.min(foisVoulues, repetitionsMax));
    let parSerie = 0;
    if (choix.serie !== undefined) {
      // Toujours 2 séries égales
      parSerie = Math.floor(repetitions / 2);
      repetitions = parSerie * 2;
    }
    // Séance de 1 h 30 ou plus : un retour au calme plus long, en endurance fondamentale
    const minutesCorps = Math.round(repetitions * minutesParRepetition + minutesPause);
    let minutesRetour = 10;
    if (seanceLongue && !allegee && travail !== "affutage") {
      minutesRetour += Math.min(15, Math.max(0, dureeMax - 5 - minutesAutour - minutesCorps));
      minutesAutour += minutesRetour - 10;
    }
    minutesEstimees = minutesAutour + minutesCorps;
    if (exigeant) {
      echauffement = seanceLongue
        ? tFauteuil("fractionne.echauffementLong", "20 min en EF, des gammes, puis 4 accélérations de 80 m.")
        : tFauteuil("fractionne.echauffement", "10 min en EF, quelques gammes, puis 3 accélérations de 80 m.");
      retour = seanceLongue ? tFauteuil("fractionne.retourLong", "{n} min en EF, puis étirements doux.", { n: minutesRetour })
        : tFauteuil("fractionne.retour", "5 min de trot lent, puis étirements doux.");
    }

    const effort = distance !== null ? distance : dureeCourte(choix.effort);
    const intensite = choix.cote ? t("fractionne.cote", "en côte")
      : { vma: t("fractionne.vma", "à VMA"), vite: t("fractionne.vite", "vite"), seuil: t("fractionne.seuil", "à allure soutenue"), hyrox: t("fractionne.hyrox", "à allure course") }[choix.zone];
    const combien = parSerie > 0 ? "2 × " + parSerie : repetitions;
    resume = choix.nom !== undefined
      ? t("fractionne.resume", "{nom} : {n} × {effort}", { nom: nomsFractionnes[choix.nom], n: combien, effort: effort })
      : repetitions + " × " + effort + " " + intensite;
    // Le minuteur : la durée des efforts et des récupérations, en secondes (null = effort à la distance)
    intervalles = { repetitions: repetitions, effort: distance !== null ? null : choix.effort, recup: choix.recup, distance: distance || segment, serie: parSerie, pause: choix.pause };
    const valeurs = { n: repetitions, effort: effort, intensite: intensite, recup: dureeCourte(choix.recup) };
    if (choix.cote && exigeant) {
      corps.push(t("fractionne.coteDetailVma", "{n} × {effort} en côte, à fond mais avec une belle foulée. Récup : {recup}, en redescendant en trottinant.", valeurs));
      corps.push(t("fractionne.coteConseilVma", "Pente de 5 à 8 %, aussi sur tapis. Fie-toi à ton effort, pas à ton allure."));
    } else if (parSerie > 0) {
      corps.push(tFauteuil("fractionne.detailSeries", "2 séries de {n} × ({effort} {intensite} + {recup} de trot). Entre les séries : {pause} de trot.", { n: parSerie, effort: effort, intensite: intensite, recup: dureeCourte(choix.recup), pause: dureeCourte(choix.pause) }));
    } else if (choix.cote) {
      corps.push(t("fractionne.coteDetail", "{n} × {effort} en côte, d'un pas dynamique. Récup : {recup}, en redescendant doucement.", valeurs));
      corps.push(t("fractionne.coteConseil", "Pente de 4 à 6 %, aussi sur tapis. Fie-toi à ton effort, pas à ton allure."));
    } else if (assis) {
      corps.push(t("fractionne.detailAssis", "{n} × {effort} de propulsion {intensite}. Récup : {recup} lente.", valeurs));
    } else {
      corps.push(t("fractionne.detail", "{n} × {effort} {intensite}. Récup : {recup} de trot.", valeurs));
    }
    // Sans allure chiffrée, la consigne d'effort reste visible
    if (consignesFractionnes[choix.nom] !== undefined) (allureCible === null ? corps : conseils).push(consignesFractionnes[choix.nom]);
    if (exigeant && assis) {
      corps.push(t("adaptive.epaules", "Arrête si l'épaule ou le poignet fait mal. Garde 48 h avant la prochaine séance intense du haut du corps."));
    }
    if (exigeant && famille === "membre-inferieur") {
      conseils.push(t("adaptive.impactFractionne", "Si les impacts te gênent, fais une partie des répétitions sur rameur, vélo ou SkiErg."));
    }
    if (allureCible !== null && !choix.cote) {
      resume += t("seances.aAllure", " à {allure}/km", { allure: formaterAllure(allureCible) });
      intervalles.allure = formaterAllure(allureCible);   // affichée dans le minuteur
      // Pour noter l'allure tenue à la fin : la zone et l'allure de base (avant ajustement par les séances)
      intervalles.zone = choix.zone;
      intervalles.base = Math.round({ vma: allures.vmaBase, vite: allures.viteBase, seuil: allures.seuilBase, hyrox: allures.hyroxBase }[choix.zone]);
      corps.push(t("seances.allureRapide", "Allure : {allure} par km.", { allure: formaterAllure(allureCible) }));
    } else if (exigeant) {
      // La consigne de la séance est déjà écrite au-dessus
    } else if (choix.zone === "seuil") {
      corps.push(t("fractionne.seuilConseil", "Allure soutenue : tu ne peux dire que quelques mots."));
    } else if (choix.zone === "vite" && !choix.cote) {
      corps.push(assis ? t("adaptive.rapide", "Rapide : difficile, mais tenable jusqu'à la dernière répétition.")
        : t("seances.39", "Vite : difficile, mais tenable jusqu'à la dernière répétition."));
    }
    if (allures === null && assis) {
      corps.push(t("adaptive.sansReference", 'Pour avoir tes allures en chiffres : fais un test sur 1 km dans <a href="allures.html">Mes allures</a>.'));
    } else if (allures === null) {
      corps.push(t("allures.sansReference", 'Pour avoir tes allures en chiffres : note ton temps sur 5 km dans <a href="allures.html">Mes allures</a>.'));
    }
    if (semaineReprise !== null) {
      corps.push(tFauteuil("reprise.rythme", "Finis en pouvant faire 2 répétitions de plus. Si la douleur revient, arrête et refais une semaine en endurance."));
    }
    resume += t("fractionne.recup", ", récup {recup}", valeurs);
    conseilDuo = t("seances.41", "Partez ensemble sur chaque répétition, et récupérez ensemble.");
  }

  if (type === "Test d'allure" && assis) {
    // En fauteuil : 1 km de propulsion chronométré, la distance d'un segment de la course
    echauffement = t("adaptive.testEchauffement", "15 min de propulsion lente, mobilité épaules et poignets, puis 3 accélérations de 50 m.");
    resume = t("adaptive.testResume", "1 km de propulsion chronométré");
    minutesEstimees = 35;
    if (seanceLongue) {
      minutesEstimees += 20;
      echauffement = tFauteuil("fractionne.echauffementLong", "");
      retour = tFauteuil("fractionne.retourLong", "", { n: 20 });
    }
    corps.push(t("adaptive.testDetail", "1 km de propulsion le plus vite possible. Pars un peu en dedans, accélère sur les 200 derniers mètres."));
    conseils.push(t("adaptive.testOu", "Sur un parcours plat et lisse, toujours le même, avec ton fauteuil de course Hyrox."));
    corps.push(t("allures.testEnregistrer", 'Note ton temps dans <a href="allures.html">Mes allures</a> : tout se met à jour.'));
    conseilDuo = t("allures.testDuo", "Faites le test ensemble, mais chacun à son rythme, et notez chacun votre temps.");
  } else if (type === "Test d'allure") {
    // Un 5 km chronométré (un 3 km si les séances sont courtes) : il met à jour toutes les allures
    const distanceTest = profil.duree < 50 ? 3 : 5;
    echauffement = t("allures.testEchauffement", "15 min de footing lent, puis 3 accélérations de 100 m.");
    resume = t("allures.testResume", "{d} km chronométrés", { d: distanceTest });
    minutesEstimees = 25 + distanceTest * 6;
    if (seanceLongue) {
      // 1 h 30 ou plus : plus d'endurance fondamentale autour du test
      minutesEstimees += 15;
      echauffement = t("allures.testEchauffementLong", "20 min en EF, quelques gammes, puis 3 accélérations de 100 m.");
      retour = tFauteuil("fractionne.retourLong", "{n} min en EF, puis étirements doux.", { n: 15 });
    } else if (exigeant) {
      retour = tFauteuil("fractionne.retour", "5 min de trot lent, puis étirements doux.");
    }
    corps.push(t("allures.testDetail", "{d} km le plus vite possible. Pars un peu en dedans, accélère sur le dernier kilomètre.", { d: distanceTest }));
    conseils.push(t("allures.testOu", "Sur piste, sur un parcours plat, ou sur tapis à 1 %."));
    corps.push(t("allures.testEnregistrer", 'Note ton temps dans <a href="allures.html">Mes allures</a> : tout se met à jour.'));
    conseilDuo = t("allures.testDuo", "Faites le test ensemble, mais chacun à son rythme, et notez chacun votre temps.");
  }

  if (type === "Technique des stations") {
    echauffement = assis ? t("adaptive.echauffementTechnique", "10 min de propulsion légère, puis mobilité épaules et poignets.")
      : t("seances.42", "10 min de footing, rameur ou vélo léger, puis mobilité épaules et hanches.");
    // Un tour des 8 stations prend environ 20 minutes
    const tours = Math.max(1, Math.min(dose(2, niveauChoisi, 1) + (salleLongue && !allegee && phase !== "affutage" ? 1 : 0), Math.floor((dureeMax - 20) / 20)));
    minutesEstimees = 20 + tours * 20;
    // Relais : seulement mes 2 stations, mais 3 fois plus de tours (un tour est beaucoup plus court)
    const toursRelais = tours * 3;
    resume = mesStationsRelais() !== null ? t("seances.relaisResume", "{n} tours de tes 2 stations, sans chrono", { n: toursRelais }) : tours > 1 ? t("seances.toursResume", "{n} tours des 8 stations, sans chrono", { n: tours }) : t("seances.tourResume", "{n} tour des 8 stations, sans chrono", { n: tours });
    corps.push(mesStationsRelais() !== null ? t("seances.relaisDetail", "{n} tours de tes 2 stations, sans chrono :", { n: toursRelais }) : tours > 1 ? t("seances.toursDetail", "{n} tours, sans chrono :", { n: tours }) : t("seances.tourDetail", "{n} tour, sans chrono :", { n: tours }));
    // Les stations faibles en premier, avec une dose doublée
    const faibles = stationsFaibles().map(function (station) { return station.cle; });
    const ordre = faibles.concat(ordreStations.filter(function (station) { return !faibles.includes(station); }));
    const stationsRelais = mesStationsRelais();
    if (stationsRelais !== null) {
      // Relais : seulement mes 2 stations, plus de fois
      corps.push(liste(stationsRelais.map(function (station) {
        return "<strong>" + exerciceDuJour(station, options.sansMateriel, rangMateriel) + "</strong>";
      })));
    } else {
      corps.push(liste(ordre.map(function (station) {
        const ligne = exerciceDuJour(station, options.sansMateriel, rangMateriel);
        return faibles.includes(station) ? "<strong>" + ligne + t("seances.deuxFois", " · 2 fois (point faible)") + "</strong>" : ligne;
      })));
    }
    // Chaque semaine, 2 stations différentes à soigner, avec leur conseil technique
    if (stationsRelais === null) {
      const soignees = [0, 1].map(function (i) { return ordreStations[(options.numeroSemaine * 2 + occurrence * 4 + i) % ordreStations.length]; });
      const nomCourt = function (station) { return exerciceDuJour(station, options.sansMateriel, rangMateriel).split(/ ?: /)[0]; };
      corps.push(t("technique.semaine", "À soigner cette semaine, en premier : {a} et {b}.", { a: "<strong>" + nomCourt(soignees[0]) + "</strong>", b: "<strong>" + nomCourt(soignees[1]) + "</strong>" }));
      resume = t("technique.resume", "{n} × les 8 stations, à soigner : {a} et {b}", { n: tours, a: nomCourt(soignees[0]), b: nomCourt(soignees[1]) });
      // Les conseils valent pour les vraies stations, pas pour les exercices de remplacement ni les versions Adaptive
      if (famille === null && !options.sansMateriel) {
        for (const station of soignees) {
          if (station === "burpees" || choixMateriel(station) === "officiel") conseils.push(t("technique.conseil", "{nom} : {conseil}", { nom: "<strong>" + nomCourt(station) + "</strong>", conseil: conseilsStations[station] }));
        }
      }
    }
    conseils.push(t("seances.43", "Cherche un geste propre, et repose-toi autant que nécessaire."));
    conseilDuo = t("seances.44", "Regardez-vous travailler à tour de rôle et corrigez le geste de l'autre.");
  }

  if (type === "Renforcement") {
    // Une série des 5 exercices, repos compris, prend environ 12 minutes
    const seriesVoulues = dose(3, niveauChoisi, 2) + (salleLongue ? 1 : 0) - (allegee || phase === "affutage" ? 1 : 0);
    const seriesRenfo = Math.max(2, Math.min(seriesVoulues, Math.floor((dureeMax - 15) / 12)));
    minutesEstimees = 15 + seriesRenfo * 12;
    // Deux listes d'exercices : elles alternent d'un cycle à l'autre, et entre les 2 séances d'une même semaine
    const listeB = (position.cycle + occurrence) % 2 === 1;
    const reps = repetitionsDuJour("10", 0, travail, deuxiemeCycle, semaine, sansMuscu || assis);
    resume = assis ? t("seances.renfoResume", "5 exercices × {n} séries", { n: seriesRenfo }) : t("seances.renfoResume2", "5 exercices : {n} × {reps} répétitions", { n: seriesRenfo, reps: reps });
    corps.push(t("seances.renfoDetail", "{n} séries par exercice, 1 min 30 de repos :", { n: seriesRenfo }));
    const planche = t("renfo.planche", "Gainage planche : {n} secondes", { n: [30, 40, 45, 30][semaine] });
    const cote = t("renfo.cote", "Gainage sur le côté : {n} secondes par côté", { n: [20, 25, 30, 20][semaine] });
    const ligneRenfo = function (nom) { return t("renfo.ligne", "{nom} : {reps} répétitions", { nom: nom, reps: reps }); };
    const ligneJambe = function (nom) { return t("renfo.ligneJambe", "{nom} : {reps} par jambe", { nom: nom, reps: reps }); };
    if (sansMuscu) {
      corps.push(liste(listeB
        ? [ligneJambe(t("renfo.b1", "Squat bulgare, pied arrière sur une chaise")), ligneJambe(t("renfo.b2", "Pont fessier sur une jambe")), ligneRenfo("Pike push-ups"), ligneRenfo(t("renfo.b3", "Rowing avec un sac à dos lesté")), cote]
        : [ligneRenfo("Squats"), ligneJambe(t("renfo.a1", "Fentes")), ligneRenfo(t("renfo.a2", "Pompes (sur les genoux si besoin)")), ligneRenfo(t("renfo.a3", "Pont fessier")), planche]));
    } else {
      corps.push(liste(listeB
        ? [ligneJambe(t("renfo.b4", "Fentes marchées avec haltères")), ligneRenfo("Hip thrust"), ligneRenfo(t("renfo.b5", "Développé militaire")), ligneRenfo(t("renfo.b6", "Tirage vertical ou tractions")), cote]
        : [ligneRenfo(t("renfo.a4", "Squat (goblet ou barre)")), ligneRenfo(t("renfo.a5", "Soulevé de terre jambes tendues")), ligneRenfo(t("renfo.a6", "Développé couché")), ligneRenfo(t("renfo.a7", "Tirage (rowing ou tirage horizontal)")), planche]));
      corps.push(consigneReserve(travail, semaine));
    }
    // Avec une partie du matériel : les mêmes mouvements, avec ce que j'ai
    if (muscuPartielle && !assis) {
      const choisis = choisirExercices(listeB ? [["fentes", 1], ["hanches", 1], ["militaire", 1], ["vertical", 1]] : [["squat", 1], ["rdl", 1], ["couche", 1], ["rowing", 1]], materielPossede, profil.zones || [], false);
      corps[1] = liste(choisis.map(function (e) {
        const nombre = repetitionsDuJour(e[2], 0, travail, deuxiemeCycle, semaine, e[3]);
        return /^[\d-]+$/.test(nombre) ? t("renfo.ligne", "{nom} : {reps} répétitions", { nom: e[0], reps: nombre }) : e[0] + (langue === "fr" ? " : " : ": ") + nombre;
      }).concat(listeB ? cote : planche));
      resume = t("seances.renfoResume", "5 exercices × {n} séries", { n: seriesRenfo });
    }
    // En fauteuil : tout le travail passe par le haut du corps et le gainage
    if (assis) {
      corps[1] = sansMuscu
        ? liste([t("adaptive.r1", "Dips au fauteuil : 8 répétitions"), t("adaptive.r2", "Tirage avec un élastique : 12 répétitions"), t("adaptive.r3", "Développé avec un sac lesté ou des bouteilles : 12 répétitions"),
          t("adaptive.r4", "Rotations du buste : 10 par côté"), t("adaptive.r5", "Gainage assis, adapté à ta fonction de tronc : 30 secondes")])
        : liste([t("adaptive.r6", "Développé assis avec haltères : 10 répétitions"), t("adaptive.r7", "Tirage assis (poulie ou élastique) : 10 répétitions"), t("adaptive.r1", "Dips au fauteuil : 8 répétitions"),
          t("adaptive.r8", "Rotations du buste avec un médecine-ball : 10 par côté"), t("adaptive.r5", "Gainage assis, adapté à ta fonction de tronc : 30 secondes")]);
      if (muscuPartielle) {
        corps[1] = liste(choisirExercices([["a_dev", 1], ["a_rowing", 1], ["a_dips", 1], ["a_arriere", 1], ["a_tronc", 1]], materielPossede, profil.zones || [], listeB).map(function (e) {
          return e[0] + (langue === "fr" ? " : " : ": ") + e[2];
        }));
      }
      // Les répétitions suivent aussi la semaine du cycle
      corps[1] = corps[1].replace(/: (\d+)/g, function (_, n) { return ": " + (Number(n) + [0, 2, 3, -2][semaine]); });
    }
    conseilDuo = t("seances.55", "L'un fait sa série pendant que l'autre récupère : vous n'attendez jamais.");
  }

  if (partiesMuscu[type] !== undefined) {
    const partie = partiesMuscu[type];
    const programme = (assis && programmeMuscuAssis[partie]) ? programmeMuscuAssis[partie] : programmeMuscu[partie];
    // Copie des exercices, pour pouvoir ajuster les séries sans toucher au programme
    let exercicesDuJour = (sansMuscu ? programme.sans : programme.avec).map(function (e) { return e.slice(); });
    // Les exercices secondaires changent un cycle sur deux
    const deuxiemeChoix = (position.cycle + occurrence) % 2 === 1;
    if (deuxiemeChoix) {
      const variantes = (assis && variantesMuscuAssis[partie]) ? variantesMuscuAssis[partie] : variantesMuscu[partie];
      const duMateriel = sansMuscu ? variantes.sans : variantes.avec;
      exercicesDuJour.forEach(function (e, i) {
        if (duMateriel[i] === undefined) return;
        e[0] = duMateriel[i][0];
        e[3] = duMateriel[i][1];
      });
    }
    // 1 h 30 ou plus : 2 exercices de plus, et une série de plus sur les gros
    if (salleLongue) {
      const sensibles = (profil.zones || []).map(function (zone) { return Object.keys(remplacementsZones[zone] || {}); }).flat();
      const supplements = (assis ? supplementsMuscuAssis : supplementsMuscu[partie])[sansMuscu ? "sans" : "avec"];
      exercicesDuJour.forEach(function (e, i) { if (i < 2) e[1]++; });
      exercicesDuJour = exercicesDuJour.concat(supplements.filter(function (e) { return !sensibles.includes(e[3]); }).map(function (e) { return e.slice(); }));
    }
    // Avec une partie du matériel : les mêmes mouvements, avec les exercices que je peux faire
    if (muscuPartielle) {
      const listeMouvements = (assis && seancesMouvementsAssis[partie] ? seancesMouvementsAssis : seancesMouvements)[partie];
      const choisis = choisirExercices(salleLongue ? listeMouvements : listeMouvements.slice(0, -2), materielPossede, profil.zones || [], deuxiemeChoix);
      exercicesDuJour = choisis.map(function (e, i) { return [e[0], e[1] + (salleLongue && i < 2 ? 1 : 0), e[2], undefined, e[3]]; });
    }
    // Les répétitions suivent la phase et la semaine
    exercicesDuJour.forEach(function (e, i) {
      e[2] = repetitionsDuJour(e[2], i, travail, deuxiemeCycle, semaine, sansMuscu || e[4] === true);
    });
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
    // Moins de séries pour les débutants
    const retirerUneSerie = function (e) { e[1] = Math.max(2, e[1] - 1); };
    if (niveauChoisi === "Débutant") exercicesDuJour.forEach(retirerUneSerie);
    const avecFinisher = profil.finisher !== false;
    // Environ 2 min 20 par série, repos compris, plus l'échauffement et le finisher
    function duree() {
      const series = exercicesDuJour.reduce(function (somme, e) { return somme + e[1]; }, 0);
      return 10 + Math.round(series * 2.3) + (avecFinisher ? 7 : 0);
    }
    // Trop long pour le temps disponible : on enlève le dernier exercice, puis une série aux exercices à 4 séries
    while (duree() > dureeMax && exercicesDuJour.length > 3) exercicesDuJour.pop();
    if (duree() > dureeMax) exercicesDuJour.forEach(function (e) { if (e[1] > 3) e[1] = 3; });
    // Semaine allégée ou affûtage : les mêmes exercices, avec une série de moins
    if (allegee || phase === "affutage") exercicesDuJour.forEach(retirerUneSerie);
    minutesEstimees = duree();
    const premier = exercicesDuJour[0];
    resume = /^\d/.test(premier[2])
      ? t("muscuSeance.resume2", "{n} exercices, les gros en {series} × {reps}", { n: exercicesDuJour.length, series: premier[1], reps: premier[2] })
      : !sansMuscu ? t("muscuSeance.resumeSimple", "{n} exercices", { n: exercicesDuJour.length })
      : t("muscuSeance.resume3", "{n} exercices au poids du corps", { n: exercicesDuJour.length });
    if (avecFinisher) resume += t("muscuSeance.resumeFinisher", " + finisher");
    echauffement = assis ? t("muscuSeance.echauffementAssis", "5 min de propulsion ou d'ergocycle à bras, mobilité épaules et poignets, puis 2 séries légères du premier exercice.")
      : t("muscuSeance.echauffement", "5 min de cardio léger, puis 2 séries légères du premier exercice.");
    corps.push({
      base: t("muscuSeance.reposBase", "Repos : 1 min 30."),
      construction: t("muscuSeance.reposConstruction", "Repos : 2 min sur les 2 premiers exercices, 1 min 30 ensuite."),
      intensite: t("muscuSeance.reposIntensite", "Repos : 2 min sur les 2 premiers exercices, 1 min ensuite."),
      affutage: t("muscuSeance.reposAffutage", "Repos : 2 min.")
    }[travail]);
    corps.push(liste(exercicesDuJour.map(function (e) {
      return t("muscuSeance.ligne", "{nom} : {series} × {reps}", { nom: e[0], series: e[1], reps: e[2] });
    })));
    if (sansMuscu) {
      const tempo = {
        base: t("muscuSeance.tempoBase", "Répétitions lentes, avec toute l'amplitude."),
        construction: t("muscuSeance.tempoConstruction", "Descends en 3 secondes sur chaque répétition."),
        intensite: t("muscuSeance.tempoIntensite", "Descends en contrôlant, remonte vite."),
        affutage: t("muscuSeance.tempoAffutage", "Arrête chaque série bien avant la fatigue.")
      };
      corps.push(tempo[travail]);
    } else {
      corps.push(consigneReserve(travail, semaine));
    }
    if (!allegee && phase !== "affutage") conseils.push(t("muscuSeance.progression", "Toutes tes séries réussies ? Monte un peu la charge la prochaine fois."));
    if (avecFinisher) {
      corps.push("<strong>" + t("muscuSeance.finisher", "Finisher Hyrox :") + "</strong> " + texteFinisher(partie, assis, options.sansMateriel, rangMateriel) + ". " + consigneFinisher(travail, allegee));
    }
    retour = t("muscuSeance.retour", "5 min d'étirements doux.");
    conseilDuo = t("seances.55", "L'un fait sa série pendant que l'autre récupère : vous n'attendez jamais.");
  }

  if (type === "Enchaînement Hyrox") {
    const toursParPhase = { base: 2, construction: 3, intensite: 4, affutage: 2 };
    // La 2e semaine du cycle : des tours plus courts et plus nombreux (500 m au lieu de 1 km)
    const toursCourts = semaine === 1 && phase !== "affutage" && valeursDivision === null;
    const distanceTour = valeursDivision !== null ? segment : toursCourts ? "500 m" : "1 km";
    // Un tour (1 km + 1 station) prend environ 10 minutes, 7 avec 500 m
    const minutesParTour = toursCourts ? 7 : 10;
    const toursVoulus = dose(toursParPhase[phase], niveauChoisi, 2) + (toursCourts ? 2 : 0) + (semaine === 2 && deuxiemeCycle ? 1 : 0) + (seanceLongue && !allegee && phase !== "affutage" ? 2 : 0) + (seanceLongue && allegee ? 1 : 0) - (allegee ? 1 : 0);
    const tours = Math.max(2, Math.min(toursVoulus, 8, Math.floor((dureeMax - 20) / minutesParTour)));
    minutesEstimees = 20 + tours * minutesParTour;
    resume = tours + " × (" + distanceTour + " + 1 station)";
    if (valeursDivision !== null) {
      corps.push(t("adaptive.enchainementDetail", "{n} tours sans pause ({segment} de {mode} + 1 station) :",
        { n: tours, segment: segment, mode: assis ? t("adaptive.modePropulsion", "propulsion") : t("adaptive.modeCourse", "course") }));
    } else {
      corps.push(t("seances.enchainementDistance", "{n} tours sans pause ({d} de course + 1 station) :", { n: tours, d: distanceTour }));
    }
    if (allures !== null && assis) {
      corps.push(t("adaptive.allureHyrox", "Allure de propulsion : {allure} par km.", { allure: formaterAllure(allures.hyrox) }));
    } else if (allures !== null && (semaineReprise === null || semaineReprise >= REPRISE_PHASE)) {
      corps.push(t("seances.allureHyrox", "Allure de course : {allure} par km.", { allure: formaterAllure(allures.hyrox) }));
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
      let ligne = t("seances.tourStation", "Tour {n} : {exercice}", { n: tour + 1, exercice: exerciceDuJour(choisies[tour], options.sansMateriel, rangMateriel) });
      if (faibles.includes(choisies[tour])) ligne = "<strong>" + ligne + t("seances.pointFaible", " (point faible)") + "</strong>";
      stations.push(ligne);
    }
    corps.push(liste(stations));
    if (phase === "intensite" && valeursDivision !== null) {
      corps.push(t("adaptive.chargesDivision", 'Charges : celles de ta division (<a href="poids.html">Mes charges</a>).'));
    } else if (phase === "intensite") {
      corps.push(t("seances.56", 'Charges : celles de ta catégorie (<a href="toutes-charges.html">Toutes les charges</a>).'));
    } else {
      corps.push(t("seances.57", "Charges : un peu plus légères que celles de ta catégorie."));
    }
    conseilDuo = tFauteuil("seances.58", "Courez ensemble, puis partagez la station comme le jour de la course.");
  }

  if (type === "Simulation") {
    chrono = "complete";   // le chrono à ouvrir avec le bouton de la séance
    echauffement = assis ? t("adaptive.echauffementSimu", "15 min de propulsion lente et de mobilité des épaules, puis quelques répétitions légères de chaque station.")
      : t("seances.59", "15 min de footing lent et de gammes, puis quelques répétitions légères de chaque station.");
    if (dureeMax >= 120) {
      resume = t("seances.60", "La course complète, chronométrée");
      minutesEstimees = 120;
      corps.push(valeursDivision !== null
        ? t("adaptive.simuComplete", 'La course complète : 8 × ({segment} + 1 station), avec le chrono de la page <a href="simulation.html">Simulation</a>.', { segment: segment })
        : t("seances.61", 'La course complète : 8 × (1 km + 1 station), avec le chrono de la page <a href="simulation.html">Simulation</a>.'));
    } else {
      // Pas assez de temps pour tout : une demi-simulation
      resume = valeursDivision !== null ? t("adaptive.demiSimuResume", "Demi-simulation : 4 × ({segment} + 1 station)", { segment: segment })
        : t("seances.62", "Demi-simulation : 4 × (1 km + 1 station)");
      minutesEstimees = Math.min(dureeMax, 75);
      // Une fois les 4 premiers tours, une fois les 4 derniers
      const derniers = Math.floor(position.rang / 2) % 2 === 1;
      chrono = derniers ? "demi-2" : "demi-1";
      resume += derniers ? t("seances.simuDerniers", ", les derniers tours") : t("seances.simuPremiers", ", les premiers tours");
      if (valeursDivision !== null) {
        corps.push(derniers ? t("adaptive.demiSimuFin", "Les 4 derniers tours ({segment} + 1 station), du rameur aux wall balls, au rythme de la course.", { segment: segment })
          : t("adaptive.demiSimu", "Les 4 premiers tours ({segment} + 1 station), au rythme de la course.", { segment: segment }));
      } else {
        corps.push(derniers ? t("seances.demiSimuFin", "Les 4 derniers tours (1 km + 1 station), du rameur aux wall balls, au rythme de la course.")
          : t("seances.63", "Les 4 premiers tours (1 km + 1 station), au rythme de la course."));
      }
      conseils.push(t("seances.64", 'Si tu as 2 heures, fais la course complète avec la page <a href="simulation.html">Simulation</a>.'));
    }
    conseils.push(t("seances.65", "Garde un rythme que tu peux tenir jusqu'au bout."));
    if (allures !== null && assis) {
      corps.push(t("adaptive.repere", "Allure de propulsion : environ {allure} par km.", { allure: formaterAllure(allures.hyrox) }));
    } else if (allures !== null && (semaineReprise === null || semaineReprise >= REPRISE_PHASE)) {
      corps.push(t("seances.repere", "Allure de course : environ {allure} par km.", { allure: formaterAllure(allures.hyrox) }));
    }
    // Les stations de cette simulation que je n'ai pas : par quoi les remplacer
    const stationsSimu = chrono === "demi-1" ? ordreStations.slice(0, 4) : chrono === "demi-2" ? ordreStations.slice(4) : ordreStations;
    const remplacees = stationsSimu.filter(function (station) {
      return station !== "burpees" && (options.sansMateriel || choixMateriel(station) !== "officiel");
    });
    if (remplacees.length > 0) {
      corps.push(t("seances.simuRemplacer", "Avec ton matériel, remplace ces stations, avec un effort de 3 à 5 minutes pour chacune :"));
      corps.push(liste(remplacees.map(function (station) {
        return t("seances.simuRemplacement", "{station} : {exercice}", { station: stationsMateriel[station].nom, exercice: exerciceStation(station, options.sansMateriel, rangMateriel)[0] });
      })));
    }
    conseilDuo = t("seances.67", 'Répartissez les stations comme dans votre <a href="plan.html">plan de course</a>.');
  }

  if (type === "Récupération active") {
    echauffement = "";
    resume = t("seances.69", "20 à 30 min très léger + mobilité");
    minutesEstimees = 40;
    if (assis) {
      corps.push(t("adaptive.recup1", "20 à 30 min très légères : propulsion, ergocycle à bras, natation ou rameur adapté."));
      corps.push(t("adaptive.recup2", "Puis 10 min de mobilité : épaules, poignets, nuque et dos."));
    } else {
      corps.push(t("seances.70", "20 à 30 min très légères : vélo, marche, natation ou rameur."));
      corps.push(t("seances.71", "Puis 10 min de mobilité : hanches, chevilles, épaules et dos."));
    }
    retour = "";
    conseils.push(t("seances.72", "Tu dois finir la séance plus en forme qu'au début."));
    conseilDuo = t("seances.73", "Une séance tranquille à faire ensemble, en discutant.");
  }

  // Relais : la simulation, c'est mes 2 parties au rythme de la course
  if (type === "Simulation" && mesPartiesRelais() !== null) {
    resume = t("seances.relaisSimuResume", "Tes 2 parties de relais, chronométrées");
    minutesEstimees = 45;
    chrono = "complete";   // en relais, la page Simulation ne chronomètre déjà que mes parties
    corps = [t("seances.relaisSimu", "Tes 2 parties au rythme de la course, 3 à 5 min de récup entre les deux. Note tes temps :"),
      liste(mesPartiesRelais().map(function (numero) { return nomPartie(numero); }))];
    conseils = [t("seances.65", "Garde un rythme que tu peux tenir jusqu'au bout.")];
  }

  // Reprise après blessure : la course des enchaînements et des simulations est allégée
  if (semaineReprise !== null && semaineReprise < REPRISE_PHASE && (type === "Enchaînement Hyrox" || type === "Simulation")) {
    corps.push(semaineReprise < REPRISE_CONTINU
      ? tFauteuil("seances.74", "Reprise : remplace chaque 1 km par 500 m de footing très facile ou de marche rapide, selon l'avis de ton kiné ou de ton médecin.")
      : tFauteuil("reprise.enchainement", "Reprise : cours en EF, sans chercher ton allure Hyrox."));
  }

  // Zone à ménager : un conseil adapté au type de séance
  const zones = profil.zones || [];
  if (zones.length > 0) {
    const listeZones = zones.map(function (zone) { return nomsZones[zone].toLowerCase(); }).join(", ");
    const courseOuStations = ["Course d'endurance", "Course fractionnée", "Test d'allure"].includes(type);
    const stations = ["Technique des stations", "Enchaînement Hyrox", "Simulation"].includes(type);
    let conseil;
    if (partiesMuscu[type] !== undefined) {
      conseil = t("zones.conseilMuscu", "Zone à ménager ({zones}) : exercices remplacés. Si un mouvement fait mal, arrête-le, et fais le finisher sans saut.", { zones: listeZones });
    } else if (!assis && courseOuStations && zones.some(function (zone) { return ["genoux", "chevilles", "dos"].includes(zone); })) {
      conseil = t("zones.conseilCourse", "Zone à ménager ({zones}) : sol souple, foulée courte, et vélo ou rameur si ça tire.", { zones: listeZones });
    } else if (stations) {
      conseil = t("zones.conseilStations", "Zone à ménager ({zones}) : réduis la charge ou l'amplitude, ou passe la station.", { zones: listeZones });
    } else {
      conseil = t("zones.conseilAutre", "Zone à ménager ({zones}) : adapte ou saute les mouvements qui la sollicitent.", { zones: listeZones });
    }
    corps.push('<p class="adaptation">' + conseil + " " + t("zones.douleur", "Douleur qui dure : vois un médecin ou un kiné.") + "</p>");
  }

  // Adaptive : la séance s'adapte à la famille de ma division (assis, membre inférieur…)
  let conseilAdaptive = "";
  if (famille !== null) {
    const course = ["Course d'endurance", "Course fractionnée", "Récupération active"].includes(type);
    const stations = ["Technique des stations", "Enchaînement Hyrox", "Simulation"].includes(type);
    const renfo = type === "Renforcement" || partiesMuscu[type] !== undefined;
    if (famille === "assis") {
      if (course) conseilAdaptive = allures !== null ? t("adaptive.coursAssis3", "tes allures viennent de ton test de propulsion. Le sol, la pente et le vent changent beaucoup la vitesse : en cas de doute, fie-toi à ton effort.")
        : t("adaptive.coursAssis2", "fie-toi à ton ressenti : en fauteuil, les allures en minutes par kilomètre ne s'appliquent pas.");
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
      conseilAdaptive = t("adaptive.neuro", "adapte le volume à ta forme du jour et arrête-toi avant de perdre le contrôle du mouvement.");
    }
    if (famille === "petite-stature" && stations) {
      conseilAdaptive = t("adaptive.stationsPetite", "entraîne-toi avec les distances et les charges de ta division, qui sont réduites (par exemple 50 wall balls à une cible plus basse). Tu les trouves dans « Mes charges ».");
    }
  }

  // Fatigue et contrôle du mouvement : cette consigne reste visible
  if (famille === "neuro") {
    corps.push('<p class="adaptation">' + t("adaptive.pourToi", "Adapté pour toi : ") + conseilAdaptive + "</p>");
    conseilAdaptive = "";
  }

  // Pendant la reprise, le but des courses suit les étapes de la reprise, pas la phase
  let objectif = objectifSeance(type, travail, allegee, exigeant);
  if (semaineReprise !== null && semaineReprise < REPRISE_PHASE && (type === "Course d'endurance" || type === "Course fractionnée")) {
    objectif = tFauteuil("reprise.but1", "réhabituer ton corps aux impacts, avec un peu plus de course à chaque étape.");
    if (semaineReprise >= REPRISE_CONTINU) objectif = tFauteuil("reprise.but2", "courir en continu, de plus en plus longtemps.");
    if (semaineReprise >= REPRISE_RYTHME) objectif = t("reprise.but3", "retrouver du rythme, sans aller à fond.");
  }

  // La durée estimée, ajoutée au résumé
  // (l'endurance affiche déjà sa durée totale, sauf quand la reprise alterne course et marche)
  if (type !== "Course d'endurance" || echauffement !== "") resume += " · ≈ " + minutesEstimees + " min";
  return { resume: resume, echauffement: echauffement, corps: corps, conseils: conseils, minutes: minutesEstimees, retour: retour, conseilDuo: conseilDuo, conseilAdaptive: conseilAdaptive, intervalles: intervalles, chrono: chrono, objectif: objectif };
}

// Une ligne courte pour la liste : "6 × 1 min vite"
function resumeSeance(type, options) {
  return preparerSeance(type, options).resume;
}

// Le contenu complet, affiché quand on ouvre la séance
function contenuSeance(type, options) {
  const seance = preparerSeance(type, options);
  let html = '<div class="contenu">';
  if (seance.echauffement !== "") {
    html += "<p><strong>" + t("seances.echauffement", "Échauffement :") + "</strong> " + seance.echauffement + "</p>";
    html += "<p><strong>" + t("seances.seance", "Séance :") + "</strong></p>";
  }
  for (const ligne of seance.corps) {
    // Une ligne est soit une phrase, soit déjà une liste d'exercices
    html += (ligne.startsWith("<ul>") || ligne.startsWith("<p")) ? ligne : "<p>" + ligne + "</p>";
  }
  // Le fractionné : un bouton pour lancer le minuteur avec les durées de la séance
  if (seance.intervalles !== null) {
    const i = seance.intervalles;
    let adresse = "minuteur.html?rep=" + i.repetitions + "&effort=" + (i.effort === null ? 0 : i.effort) + "&recup=" + i.recup;
    if (i.effort === null) adresse += "&distance=" + encodeURIComponent(i.distance);
    if (i.serie > 0) adresse += "&serie=" + i.serie + "&pause=" + i.pause;
    if (i.allure !== undefined) adresse += "&allure=" + encodeURIComponent(i.allure) + "&zone=" + i.zone + "&base=" + i.base;
    html += '<a class="bouton secondaire" href="' + adresse + '">' + t("minuteur.lancer", "Lancer le minuteur") + "</a>";
  }
  // La simulation : un bouton vers le bon chrono (complète, 4 premiers tours ou 4 derniers)
  if (seance.chrono === "complete") {
    html += '<a class="bouton" href="simulation.html">' + t("seances.lancerSimu", "Lancer la simulation") + "</a>";
  } else if (seance.chrono !== null) {
    html += '<a class="bouton" href="simulation.html?demi=' + seance.chrono.slice(-1) + '">' + t("seances.lancerDemi", "Lancer la demi-simulation") + "</a>";
  }
  if (seance.retour !== "") {
    html += "<p><strong>" + t("seances.retour", "Retour au calme :") + "</strong> " + seance.retour + "</p>";
  }
  // Le but, les explications et les conseils : repliés, pour garder la séance courte
  const conseils = seance.conseils.slice();
  if (seance.objectif !== "") conseils.unshift("<strong>" + t("cycle.objectif", "Le but :") + "</strong> " + seance.objectif);
  if (seance.conseilAdaptive !== "") conseils.push("<strong>" + t("adaptive.pourToi", "Adapté pour toi : ") + "</strong>" + seance.conseilAdaptive);
  if (options.aDeux && seance.conseilDuo !== "") conseils.push("<strong>" + t("seances.aDeux", "À deux : ") + "</strong>" + seance.conseilDuo);
  if (conseils.length > 0) {
    html += '<details class="nutrition"><summary>' + t("seances.conseils", "Conseils") + "</summary>" + liste(conseils) + "</details>";
  }
  html += "</div>";
  return html;
}
