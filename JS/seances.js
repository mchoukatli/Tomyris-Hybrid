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
  return n > 1 ? t("muscuSeance.reserves", "Choisis une charge qui te laisse environ {n} répétitions « en réserve » à la fin de chaque série.", { n: n })
    : t("muscuSeance.reserve1", "Choisis une charge qui te laisse environ 1 répétition « en réserve » à la fin de chaque série.");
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
  if (allegee) return t("finisher.allegee", "Semaine allégée : une série de moins, sans forcer.");
  return {
    base: t("finisher.base", "Rythme régulier et geste propre, 1 min 30 de repos entre les séries."),
    construction: t("finisher.construction", "1 minute de repos entre les séries."),
    intensite: t("finisher.intensite", "Au rythme de la course, 30 secondes de repos entre les séries."),
    affutage: t("finisher.affutage", "La moitié des séries seulement, sans forcer.")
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
  if (allegee) return t("cycle.allegee", "semaine allégée. Tu en fais un peu moins pour récupérer et repartir plus haut la semaine prochaine.");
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
  vmaCourte: tFauteuil("fractionne.consigneVmaCourte", "Cours à ta VMA : tu ne peux plus parler, et les dernières répétitions doivent être vraiment dures. Garde la même vitesse de la première à la dernière."),
  vmaLongue: t("fractionne.consigneVmaLongue", "Un peu en dessous de ta VMA : très essoufflé dès la 2e minute. C'est la séance qui fait le plus monter ton moteur, ne pars pas trop vite."),
  seuil: tFauteuil("fractionne.consigneSeuil", "Le seuil, c'est l'allure que tu tiendrais environ une heure en course : c'est dur mais régulier, et tu ne peux dire que quelques mots."),
  hyrox: tFauteuil("fractionne.consigneHyrox", "C'est ton rythme du jour J : apprends à le tenir sans ralentir, même quand les jambes deviennent lourdes.")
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
  const allegee = semaine === 3;
  const occurrence = options.occurrence || 0;
  // Le travail du moment. En entraînement libre : un cycle « base », puis un cycle « construction », et ainsi de suite
  const travail = options.phase === "libre" ? (position.rang % 8 < 4 ? "base" : "construction") : options.phase;
  // Le 1er ou le 2e cycle de la phase : le 2e est un peu plus exigeant
  const deuxiemeCycle = options.phase === "libre" ? Math.floor(position.rang / 8) % 2 === 1 : Math.floor(position.rang / 4) % 2 === 1;
  const niveauChoisi = options.niveau;
  const profil = options.profil;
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
    // Le temps maximum de la phase, sans jamais dépasser le temps disponible (échauffement et retour au calme compris).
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
    const duree = Math.max(12, Math.round(plafond * part));
    minutesEstimees = duree + 15;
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
        minutesEstimees = 15 + blocs * (etape[0] + 1);
        resume = tFauteuil("seances.repriseResume2", "{n} × ({m} min course + 1 min marche)", { n: blocs, m: etape[0] });
        corps.push(tFauteuil("reprise.blocs", "{n} fois : {m} minutes de course en endurance fondamentale, puis 1 minute de marche.", { n: blocs, m: etape[0] }));
      } else {
        const minutesContinu = Math.min(Math.round(etape[0] * reduction), dureeMax - 15);
        minutesEstimees = 15 + minutesContinu;
        // Pas assez de temps pour courir plus longtemps : on progresse avec quelques accélérations de plus
        const minutesManquantes = Math.max(0, etape[0] - (dureeMax - 15));
        const accelerations = Math.min(6, etape[1] + Math.round(minutesManquantes / 2.5));
        resume = tFauteuil("reprise.continuResume", "EF · {n} min sans marcher", { n: minutesContinu });
        corps.push(tFauteuil("reprise.continu", "{n} minutes de course en continu, en endurance fondamentale : tu dois pouvoir parler en courant.", { n: minutesContinu }));
        if (accelerations > 0) {
          resume += t("reprise.accelerationsResume", " + {n} accélérations", { n: accelerations });
          corps.push(tFauteuil("reprise.accelerations", "À la fin : {n} accélérations de 15 secondes, souples et progressives, avec 1 minute de trot entre chaque.", { n: accelerations }));
        }
      }
      corps.push(t("reprise.regle", "Passe à la semaine suivante seulement si tu n'as pas eu mal pendant la séance, ni le lendemain. Sinon, refais celle d'avant."));
      corps.push(t("seances.29", "Tu reprends après une blessure : suis l'avis de ton kiné ou de ton médecin, et arrête-toi si la douleur revient."));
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
        echauffement = tFauteuil("endurance.echauffementEF", "Les 10 premières minutes en trottinant, très lentement, puis monte à ton allure.");
        retour = tFauteuil("endurance.retourEF", "5 minutes de trot très lent, puis quelques étirements doux.");
        corps.push(t("endurance.pourquoiEF", "C'est ton endurance fondamentale (EF) : elle développe le moteur sans te fatiguer, pour pouvoir tout donner sur la VMA et le seuil. Si tu vas trop vite ici, tu le paies là-bas."));
      }
      corps.push(assis
        ? t("adaptive.propulsionDetail", "{n} minutes de propulsion en fauteuil, en aisance respiratoire : tu dois pouvoir parler en poussant.", { n: duree })
        : t("seances.footingDetail", "{n} minutes de footing en aisance respiratoire : tu dois pouvoir parler en courant.", { n: duree }));
      if (allures !== null) {
        resume += t("endurance.allure", " à {min}–{max}/km", { min: formaterAllure(allures.enduranceMin), max: formaterAllure(allures.enduranceMax) });
        corps.push(assis
          ? t("adaptive.allureEndurance", "Ton allure de propulsion : entre {min} et {max} par km. Si tu ne peux plus parler, ralentis.", { min: formaterAllure(allures.enduranceMin), max: formaterAllure(allures.enduranceMax) })
          : t("seances.allureEndurance", "Ton allure : entre {min} et {max} par km. Si tu ne peux plus parler, ralentis.", { min: formaterAllure(allures.enduranceMin), max: formaterAllure(allures.enduranceMax) }));
      }
      if (minutesSansImpact > 0) {
        corps.push(t("adaptive.sansImpact", "Cours 40 minutes au maximum, puis fais les {n} minutes restantes sur le rameur, le vélo ou le SkiErg, au même effort. Arrête la course plus tôt si l'appui devient douloureux.", { n: minutesSansImpact }));
      }
      // Ce qui change cette semaine
      if (forme === "accelerations") {
        corps.push(t("endurance.accelerationsDetail", "Dans les 10 dernières minutes : {n} accélérations de 20 secondes, souples et sans forcer, avec 1 minute lente entre chaque.", { n: travail === "affutage" ? 4 - semaine : 6 }));
      }
      if (forme === "vallonne") {
        corps.push(assis
          ? t("endurance.vallonneAssis", "Choisis un parcours avec quelques faux plats : garde le même effort en montée, même si tu ralentis.")
          : t("endurance.vallonneDetail", "Choisis un parcours avec quelques montées : fais de petits pas et garde le même effort, même si tu ralentis. Sur tapis, alterne 3 minutes à plat et 2 minutes à 3 %."));
      }
      if (forme === "progressif") {
        corps.push(t("endurance.progressifDetail", "Commence dans le bas de ton allure facile et accélère un peu tous les tiers. Tu finis plus vite, mais tu peux encore dire une phrase."));
      }
      if (forme === "blocs") {
        const minutesBloc = (travail === "intensite" ? 5 : 4) + (deuxiemeCycle ? 1 : 0) + (seanceLongue ? 3 : 0);
        const nombreBlocs = Math.max(2, Math.min(seanceLongue ? 5 : 4, Math.floor((duree - 8) / (minutesBloc + 3))));
        corps.push(tFauteuil("endurance.blocsDetail", "Au milieu : {n} blocs de {m} minutes à ton allure de course Hyrox, avec 3 minutes faciles entre les blocs.", { n: nombreBlocs, m: minutesBloc }) +
          (allures !== null ? " " + t("endurance.blocsAllure", "Vise {allure} par km sur ces blocs.", { allure: formaterAllure(allures.hyrox) }) : ""));
      }
      if (forme === "longue") {
        corps.push(tFauteuil("endurance.longueDetail", "C'est la course la plus longue du cycle : pars lentement, la durée compte plus que la vitesse."));
      }
      if (forme === "fatigue") {
        corps.push(t("endurance.fatigueDetail", "Toutes les 8 minutes, arrête-toi pour 20 fentes au poids du corps, puis repars tout de suite : c'est la sensation que tu auras en sortant des stations."));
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
        ? tFauteuil("fractionne.echauffementLong", "20 minutes en endurance fondamentale, puis des gammes (montées de genoux, talons-fesses) et 4 accélérations de 80 m. Arrive avec des jambes prêtes à aller vite.")
        : tFauteuil("fractionne.echauffement", "10 minutes en endurance fondamentale, quelques gammes (montées de genoux, talons-fesses) et 3 accélérations de 80 m.");
      retour = seanceLongue ? tFauteuil("fractionne.retourLong", "{n} minutes en endurance fondamentale, puis quelques étirements doux.", { n: minutesRetour })
        : tFauteuil("fractionne.retour", "5 minutes de trot très lent, puis quelques étirements doux.");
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
      corps.push(t("fractionne.coteDetailVma", "{n} fois : {effort} en côte, à fond mais en gardant une belle foulée, puis {recup} pour redescendre en trottinant.", valeurs));
      corps.push(t("fractionne.coteConseilVma", "Une pente de 5 à 8 % (aussi sur tapis). C'est de la VMA et de la force en même temps : tes jambes en auront besoin pour les sleds et les fentes. Fie-toi à ton effort, pas à ton allure."));
    } else if (parSerie > 0) {
      corps.push(tFauteuil("fractionne.detailSeries", "2 séries de {n} × ({effort} {intensite} + {recup} de trot lent), avec {pause} de trot entre les séries.", { n: parSerie, effort: effort, intensite: intensite, recup: dureeCourte(choix.recup), pause: dureeCourte(choix.pause) }));
    } else if (choix.cote) {
      corps.push(t("fractionne.coteDetail", "{n} fois : {effort} en côte, d'un pas dynamique, puis {recup} pour redescendre en marchant ou en trottinant.", valeurs));
      corps.push(t("fractionne.coteConseil", "Une pente modérée suffit (4 à 6 %, aussi sur tapis). Fie-toi à ton effort, pas à ton allure : la côte renforce tes jambes pour les sleds et les fentes."));
    } else if (assis) {
      corps.push(t("fractionne.detailAssis", "{n} fois : {effort} de propulsion {intensite}, puis {recup} lente.", valeurs));
    } else {
      corps.push(t("fractionne.detail", "{n} fois : {effort} {intensite}, puis {recup} de trot.", valeurs));
    }
    if (consignesFractionnes[choix.nom] !== undefined) corps.push(consignesFractionnes[choix.nom]);
    if (exigeant && assis) {
      corps.push(t("adaptive.epaules", "Tes épaules travaillent tous les jours : arrête la séance si une douleur apparaît à l'épaule ou au poignet, et garde 48 heures avant la prochaine séance intense du haut du corps."));
    }
    if (exigeant && famille === "membre-inferieur") {
      corps.push(t("adaptive.impactFractionne", "Tu peux faire une partie des répétitions sur le rameur, le vélo ou le SkiErg, avec les mêmes durées et le même effort, si les impacts te gênent."));
    }
    if (allureCible !== null && !choix.cote) {
      resume += t("seances.aAllure", " à {allure}/km", { allure: formaterAllure(allureCible) });
      intervalles.allure = formaterAllure(allureCible);   // affichée dans le minuteur
      // Pour noter l'allure tenue à la fin : la zone et l'allure de base (avant ajustement par les séances)
      intervalles.zone = choix.zone;
      intervalles.base = Math.round({ vma: allures.vmaBase, vite: allures.viteBase, seuil: allures.seuilBase, hyrox: allures.hyroxBase }[choix.zone]);
      corps.push(t("seances.allureRapide", "Ton allure sur les parties rapides : {allure} par km.", { allure: formaterAllure(allureCible) }));
    } else if (exigeant) {
      // La consigne de la séance est déjà écrite au-dessus
    } else if (choix.zone === "seuil") {
      corps.push(t("fractionne.seuilConseil", "« Allure soutenue » veut dire un effort où tu ne peux dire que quelques mots, mais que tu pourrais tenir plus longtemps."));
    } else if (choix.zone === "vite" && !choix.cote) {
      corps.push(assis ? t("adaptive.rapide", "« Rapide » veut dire un effort difficile, mais que tu tiens jusqu'à la dernière répétition.")
        : t("seances.39", "« Vite » veut dire un effort difficile, mais que tu tiens jusqu'à la dernière répétition."));
    }
    if (allures === null && assis) {
      corps.push(t("adaptive.sansReference", 'Pour voir tes allures de propulsion en chiffres, fais un test sur 1 km et note-le dans <a href="allures.html">Mes allures</a>.'));
    } else if (allures === null) {
      corps.push(t("allures.sansReference", 'Pour voir tes allures en chiffres, indique ton temps sur 5 km ou fais un test dans <a href="allures.html">Mes allures</a>.'));
    }
    if (semaineReprise !== null) {
      corps.push(tFauteuil("reprise.rythme", "Reste à l'aise : tu dois finir en pouvant faire 2 répétitions de plus. Si la douleur revient, arrête et refais une semaine en endurance."));
    }
    resume += t("fractionne.recup", ", récup {recup}", valeurs);
    conseilDuo = t("seances.41", "Partez ensemble sur chaque répétition, et récupérez ensemble.");
  }

  if (type === "Test d'allure" && assis) {
    // En fauteuil : 1 km de propulsion chronométré, la distance d'un segment de la course
    echauffement = t("adaptive.testEchauffement", "15 minutes de propulsion lente, mobilité des épaules et des poignets, puis 3 accélérations progressives d'environ 50 m.");
    resume = t("adaptive.testResume", "1 km de propulsion chronométré");
    minutesEstimees = 35;
    if (seanceLongue) {
      minutesEstimees += 20;
      echauffement = tFauteuil("fractionne.echauffementLong", "");
      retour = tFauteuil("fractionne.retourLong", "", { n: 20 });
    }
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
    if (seanceLongue) {
      // 1 h 30 ou plus : plus d'endurance fondamentale autour du test
      minutesEstimees += 15;
      echauffement = t("allures.testEchauffementLong", "20 minutes en endurance fondamentale, quelques gammes, puis 3 accélérations progressives d'environ 100 m.");
      retour = tFauteuil("fractionne.retourLong", "{n} minutes en endurance fondamentale, puis quelques étirements doux.", { n: 15 });
    } else if (exigeant) {
      retour = tFauteuil("fractionne.retour", "5 minutes de trot très lent, puis quelques étirements doux.");
    }
    corps.push(t("allures.testDetail", "{d} km le plus vite possible, à une allure régulière : pars un peu moins vite que tu ne le penses, puis accélère sur le dernier kilomètre.", { d: distanceTest }));
    corps.push(t("allures.testOu", "Sur une piste, sur un parcours plat que tu connais, ou sur un tapis incliné à 1 %."));
    corps.push(t("allures.testEnregistrer", 'Note ensuite ton temps dans <a href="allures.html">Mes allures</a> : toutes tes allures d\'entraînement se mettront à jour.'));
    conseilDuo = t("allures.testDuo", "Faites le test ensemble, mais chacun à son rythme, et notez chacun votre temps.");
  }

  if (type === "Technique des stations") {
    echauffement = assis ? t("adaptive.echauffementTechnique", "10 minutes de propulsion légère, puis la mobilité des épaules et des poignets.")
      : t("seances.42", "10 minutes de footing léger (ou de rameur, ou de vélo), puis la mobilité des épaules et des hanches.");
    // Un tour des 8 stations prend environ 20 minutes
    const tours = Math.max(1, Math.min(dose(2, niveauChoisi, 1) + (salleLongue && !allegee && phase !== "affutage" ? 1 : 0), Math.floor((dureeMax - 20) / 20)));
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
    // Chaque semaine, 2 stations différentes à soigner, avec leur conseil technique
    if (stationsRelais === null) {
      const soignees = [0, 1].map(function (i) { return ordreStations[(options.numeroSemaine * 2 + occurrence * 4 + i) % ordreStations.length]; });
      const nomCourt = function (station) { return exerciceDuJour(station, options.sansMateriel).split(/ ?: /)[0]; };
      corps.push(t("technique.semaine", "À soigner cette semaine : {a} et {b}. Fais-les en premier, quand tu es encore en forme.", { a: "<strong>" + nomCourt(soignees[0]) + "</strong>", b: "<strong>" + nomCourt(soignees[1]) + "</strong>" }));
      resume = t("technique.resume", "{n} × les 8 stations, à soigner : {a} et {b}", { n: tours, a: nomCourt(soignees[0]), b: nomCourt(soignees[1]) });
      // Les conseils valent pour les vraies stations, pas pour les exercices de remplacement ni les versions Adaptive
      const materielHabituel = JSON.parse(localStorage.getItem("materiel")) || {};
      if (famille === null && !options.sansMateriel) {
        for (const station of soignees) {
          if ((materielHabituel[station] || "officiel") === "officiel") corps.push(t("technique.conseil", "{nom} : {conseil}", { nom: "<strong>" + nomCourt(station) + "</strong>", conseil: conseilsStations[station] }));
        }
      }
    }
    corps.push(t("seances.43", "Le but est un geste propre et économique. Repose-toi autant que nécessaire entre les stations."));
    conseilDuo = t("seances.44", "Regardez-vous travailler à tour de rôle et corrigez le geste de l'autre.");
  }

  if (type === "Renforcement") {
    // Une série des 5 exercices, repos compris, prend environ 12 minutes
    const seriesVoulues = dose(3, niveauChoisi, 2) + (salleLongue ? 1 : 0) - (allegee || phase === "affutage" ? 1 : 0);
    const seriesRenfo = Math.max(2, Math.min(seriesVoulues, Math.floor((dureeMax - 15) / 12)));
    minutesEstimees = 15 + seriesRenfo * 12;
    // Deux listes d'exercices : elles alternent d'un cycle à l'autre, et entre les 2 séances d'une même semaine
    const listeB = (position.cycle + occurrence) % 2 === 1;
    const reps = repetitionsDuJour("10", 0, travail, deuxiemeCycle, semaine, options.sansMateriel || assis);
    resume = assis ? t("seances.renfoResume", "5 exercices × {n} séries", { n: seriesRenfo }) : t("seances.renfoResume2", "5 exercices : {n} × {reps} répétitions", { n: seriesRenfo, reps: reps });
    corps.push(t("seances.renfoDetail", "{n} séries de chaque exercice, avec 1 min 30 de repos entre les séries :", { n: seriesRenfo }));
    const planche = t("renfo.planche", "Gainage planche : {n} secondes", { n: [30, 40, 45, 30][semaine] });
    const cote = t("renfo.cote", "Gainage sur le côté : {n} secondes par côté", { n: [20, 25, 30, 20][semaine] });
    const ligneRenfo = function (nom) { return t("renfo.ligne", "{nom} : {reps} répétitions", { nom: nom, reps: reps }); };
    const ligneJambe = function (nom) { return t("renfo.ligneJambe", "{nom} : {reps} par jambe", { nom: nom, reps: reps }); };
    if (options.sansMateriel) {
      corps.push(liste(listeB
        ? [ligneJambe(t("renfo.b1", "Squat bulgare, pied arrière sur une chaise")), ligneJambe(t("renfo.b2", "Pont fessier sur une jambe")), ligneRenfo("Pike push-ups"), ligneRenfo(t("renfo.b3", "Rowing avec un sac à dos lesté")), cote]
        : [ligneRenfo("Squats"), ligneJambe(t("renfo.a1", "Fentes")), ligneRenfo(t("renfo.a2", "Pompes (sur les genoux si besoin)")), ligneRenfo(t("renfo.a3", "Pont fessier")), planche]));
    } else {
      corps.push(liste(listeB
        ? [ligneJambe(t("renfo.b4", "Fentes marchées avec haltères")), ligneRenfo("Hip thrust"), ligneRenfo(t("renfo.b5", "Développé militaire")), ligneRenfo(t("renfo.b6", "Tirage vertical ou tractions")), cote]
        : [ligneRenfo(t("renfo.a4", "Squat (goblet ou barre)")), ligneRenfo(t("renfo.a5", "Soulevé de terre jambes tendues")), ligneRenfo(t("renfo.a6", "Développé couché")), ligneRenfo(t("renfo.a7", "Tirage (rowing ou tirage horizontal)")), planche]));
      corps.push(consigneReserve(travail, semaine));
    }
    // En fauteuil : tout le travail passe par le haut du corps et le gainage
    if (assis) {
      corps[1] = options.sansMateriel
        ? liste([t("adaptive.r1", "Dips au fauteuil : 8 répétitions"), t("adaptive.r2", "Tirage avec un élastique : 12 répétitions"), t("adaptive.r3", "Développé avec un sac lesté ou des bouteilles : 12 répétitions"),
          t("adaptive.r4", "Rotations du buste : 10 par côté"), t("adaptive.r5", "Gainage assis, adapté à ta fonction de tronc : 30 secondes")])
        : liste([t("adaptive.r6", "Développé assis avec haltères : 10 répétitions"), t("adaptive.r7", "Tirage assis (poulie ou élastique) : 10 répétitions"), t("adaptive.r1", "Dips au fauteuil : 8 répétitions"),
          t("adaptive.r8", "Rotations du buste avec un médecine-ball : 10 par côté"), t("adaptive.r5", "Gainage assis, adapté à ta fonction de tronc : 30 secondes")]);
      // Les répétitions suivent aussi la semaine du cycle
      corps[1] = corps[1].replace(/: (\d+)/g, function (_, n) { return ": " + (Number(n) + [0, 2, 3, -2][semaine]); });
    }
    conseilDuo = t("seances.55", "L'un fait sa série pendant que l'autre récupère : vous n'attendez jamais.");
  }

  if (partiesMuscu[type] !== undefined) {
    const partie = partiesMuscu[type];
    const programme = (assis && programmeMuscuAssis[partie]) ? programmeMuscuAssis[partie] : programmeMuscu[partie];
    // Copie des exercices, pour pouvoir ajuster les séries sans toucher au programme
    let exercicesDuJour = (options.sansMateriel ? programme.sans : programme.avec).map(function (e) { return e.slice(); });
    // Les exercices secondaires changent un cycle sur deux
    if ((position.cycle + occurrence) % 2 === 1) {
      const variantes = (assis && variantesMuscuAssis[partie]) ? variantesMuscuAssis[partie] : variantesMuscu[partie];
      const duMateriel = options.sansMateriel ? variantes.sans : variantes.avec;
      exercicesDuJour.forEach(function (e, i) {
        if (duMateriel[i] === undefined) return;
        e[0] = duMateriel[i][0];
        e[3] = duMateriel[i][1];
      });
    }
    // 1 h 30 ou plus : 2 exercices de plus, et une série de plus sur les gros
    if (salleLongue) {
      const sensibles = (profil.zones || []).map(function (zone) { return Object.keys(remplacementsZones[zone] || {}); }).flat();
      const supplements = (assis ? supplementsMuscuAssis : supplementsMuscu[partie])[options.sansMateriel ? "sans" : "avec"];
      exercicesDuJour.forEach(function (e, i) { if (i < 2) e[1]++; });
      exercicesDuJour = exercicesDuJour.concat(supplements.filter(function (e) { return !sensibles.includes(e[3]); }).map(function (e) { return e.slice(); }));
    }
    // Les répétitions suivent la phase et la semaine
    exercicesDuJour.forEach(function (e, i) {
      e[2] = repetitionsDuJour(e[2], i, travail, deuxiemeCycle, semaine, options.sansMateriel);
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
      : t("muscuSeance.resume3", "{n} exercices au poids du corps", { n: exercicesDuJour.length });
    if (avecFinisher) resume += t("muscuSeance.resumeFinisher", " + finisher");
    echauffement = assis ? t("muscuSeance.echauffementAssis", "5 minutes de propulsion ou d'ergocycle à bras, mobilité des épaules et des poignets, puis 2 séries légères du premier exercice.")
      : t("muscuSeance.echauffement", "5 minutes de cardio léger (rameur, vélo ou SkiErg), puis 2 séries légères du premier exercice.");
    corps.push({
      base: t("muscuSeance.reposBase", "1 min 30 de repos entre les séries :"),
      construction: t("muscuSeance.reposConstruction", "2 min de repos sur les 2 premiers exercices, 1 min 30 sur les autres :"),
      intensite: t("muscuSeance.reposIntensite", "2 min de repos sur les 2 premiers exercices, 1 min seulement sur les autres :"),
      affutage: t("muscuSeance.reposAffutage", "2 min de repos entre les séries :")
    }[travail]);
    corps.push(liste(exercicesDuJour.map(function (e) {
      return t("muscuSeance.ligne", "{nom} : {series} × {reps}", { nom: e[0], series: e[1], reps: e[2] });
    })));
    if (options.sansMateriel) {
      const tempo = {
        base: t("muscuSeance.tempoBase", "Fais chaque répétition lentement, avec toute l'amplitude."),
        construction: t("muscuSeance.tempoConstruction", "Descends en 3 secondes sur chaque répétition : c'est ce qui remplace la charge."),
        intensite: t("muscuSeance.tempoIntensite", "Descends en contrôlant et remonte vite, comme sur les stations."),
        affutage: t("muscuSeance.tempoAffutage", "Arrête chaque série bien avant la fatigue.")
      };
      corps.push(tempo[travail]);
    } else {
      corps.push(consigneReserve(travail, semaine));
    }
    if (!allegee && phase !== "affutage") corps.push(t("muscuSeance.progression", "Pour progresser : quand tu réussis toutes tes séries en haut de la fourchette (par exemple 4 × 10), monte un peu la charge la fois suivante."));
    if (avecFinisher) {
      corps.push("<strong>" + t("muscuSeance.finisher", "Finisher Hyrox :") + "</strong> " + programme.finisher + ". " + consigneFinisher(travail, allegee));
    }
    retour = t("muscuSeance.retour", "5 minutes d'étirements doux des muscles travaillés.");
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
      corps.push(t("adaptive.enchainementDetail", "{n} tours sans pause : {segment} de {mode}, puis une station.",
        { n: tours, segment: segment, mode: assis ? t("adaptive.modePropulsion", "propulsion") : t("adaptive.modeCourse", "course") }));
    } else {
      corps.push(t("seances.enchainementDistance", "{n} tours sans pause : {d} de course, puis une station.", { n: tours, d: distanceTour }));
    }
    if (allures !== null && assis) {
      corps.push(t("adaptive.allureHyrox", "Vise ton allure de propulsion Hyrox : {allure} par km, même avec les bras fatigués par les stations.", { allure: formaterAllure(allures.hyrox) }));
    } else if (allures !== null && (semaineReprise === null || semaineReprise >= REPRISE_PHASE)) {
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
        : t("seances.tourDistance", "Tour {n} : {d}, puis {exercice}", { n: tour + 1, d: distanceTour, exercice: exerciceDuJour(choisies[tour], options.sansMateriel) });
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
    conseilDuo = tFauteuil("seances.58", "Courez ensemble, puis partagez la station comme le jour de la course.");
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
      // Une fois les 4 premiers tours, une fois les 4 derniers
      const derniers = Math.floor(position.rang / 2) % 2 === 1;
      resume += derniers ? t("seances.simuDerniers", ", les derniers tours") : t("seances.simuPremiers", ", les premiers tours");
      if (valeursDivision !== null) {
        corps.push(derniers ? t("adaptive.demiSimuFin", "Une demi-simulation : les 4 derniers tours ({segment} + 1 station), du rameur aux wall balls, au rythme de la course. Note ton temps.", { segment: segment })
          : t("adaptive.demiSimu", "Une demi-simulation : les 4 premiers tours ({segment} + 1 station), au rythme de la course. Note ton temps.", { segment: segment }));
      } else {
        corps.push(derniers ? t("seances.demiSimuFin", "Une demi-simulation : les 4 derniers tours (1 km + 1 station), du rameur aux wall balls, au rythme de la course. Note ton temps.")
          : t("seances.63", "Une demi-simulation : les 4 premiers tours (1 km + 1 station), au rythme de la course. Note ton temps."));
      }
      corps.push(t("seances.64", 'Quand tu auras 2 heures devant toi, fais la course complète avec le chrono de la page <a href="simulation.html">Simulation</a>.'));
    }
    corps.push(t("seances.65", "Garde un rythme que tu peux tenir jusqu'au bout : le but est de bien gérer ton effort."));
    if (allures !== null && assis) {
      corps.push(t("adaptive.repere", "Repère : environ {allure} par km sur les segments de propulsion.", { allure: formaterAllure(allures.hyrox) }));
    } else if (allures !== null && (semaineReprise === null || semaineReprise >= REPRISE_PHASE)) {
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
  if (semaineReprise !== null && semaineReprise < REPRISE_PHASE && (type === "Enchaînement Hyrox" || type === "Simulation")) {
    corps.push(semaineReprise < REPRISE_CONTINU
      ? tFauteuil("seances.74", "Tu reprends la course : remplace chaque 1 km par 500 m de footing très facile ou de la marche rapide, selon l'avis de ton kiné ou de ton médecin.")
      : tFauteuil("reprise.enchainement", "Tu reprends la course : fais les parties de course en endurance fondamentale, sans chercher ton allure Hyrox."));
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
    } else if (!assis && courseOuStations && zones.some(function (zone) { return ["genoux", "chevilles", "dos"].includes(zone); })) {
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
      conseilAdaptive = t("adaptive.neuro", "adapte le volume à ta forme du jour et arrête-toi avant de perdre le contrôle du mouvement. Les distances de ta division sont dans « Mes charges ».");
    }
    if (famille === "petite-stature" && stations) {
      conseilAdaptive = t("adaptive.stationsPetite", "entraîne-toi avec les distances et les charges de ta division, qui sont réduites (par exemple 50 wall balls à une cible plus basse). Tu les trouves dans « Mes charges ».");
    }
  }

  // Pendant la reprise, le but des courses suit les étapes de la reprise, pas la phase
  let objectif = objectifSeance(type, travail, allegee, exigeant);
  if (semaineReprise !== null && semaineReprise < REPRISE_PHASE && (type === "Course d'endurance" || type === "Course fractionnée")) {
    objectif = tFauteuil("reprise.but1", "réhabituer ton corps aux impacts, avec un peu plus de course à chaque étape.");
    if (semaineReprise >= REPRISE_CONTINU) objectif = tFauteuil("reprise.but2", "courir en continu, de plus en plus longtemps.");
    if (semaineReprise >= REPRISE_RYTHME) objectif = t("reprise.but3", "retrouver du rythme, sans aller à fond.");
  }

  // La durée estimée, ajoutée au résumé
  resume += " · ≈ " + minutesEstimees + " min";
  return { resume: resume, echauffement: echauffement, corps: corps, retour: retour, conseilDuo: conseilDuo, conseilAdaptive: conseilAdaptive, intervalles: intervalles, objectif: objectif };
}

// Une ligne courte pour la liste : "6 × 1 min vite"
function resumeSeance(type, options) {
  return preparerSeance(type, options).resume;
}

// Le contenu complet, affiché quand on ouvre la séance
function contenuSeance(type, options) {
  const seance = preparerSeance(type, options);
  let html = '<div class="contenu">';
  if (seance.objectif !== "") {
    html += "<p><strong>" + t("cycle.objectif", "Le but :") + "</strong> " + seance.objectif + "</p>";
  }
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
    if (i.serie > 0) adresse += "&serie=" + i.serie + "&pause=" + i.pause;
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
