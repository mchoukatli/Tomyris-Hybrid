// ===== Le calcul du planning, partagé par l'Accueil et le Planning =====

// ===== En fauteuil : les textes qui parlent de courir parlent de propulsion =====
const textesFauteuil = {
  "seances.58": "Poussez ensemble, puis partagez la station comme le jour de la course.",
  "endurance.longue": "Sortie longue : {n} min",
  "reprise.rythme": "Reste à l'aise : tu dois finir en pouvant faire 2 répétitions de plus. Si la douleur revient, arrête et refais une semaine en endurance.",
  "seance.Course d'endurance": "Propulsion en endurance",
  "seance.Course fractionnée": "Propulsion fractionnée",
  "seances.repriseResume2": "{n} × ({m} min propulsion + 1 min très lente)",
  "reprise.blocs": "{n} fois : {m} minutes de propulsion en endurance fondamentale, puis 1 minute très lente ou à l'arrêt.",
  "reprise.continuResume": "EF · {n} min sans pause",
  "reprise.continu": "{n} minutes de propulsion en continu, en endurance fondamentale : tu dois pouvoir parler en poussant.",
  "reprise.accelerations": "À la fin : {n} accélérations de 15 secondes, souples et progressives, avec 1 minute lente entre chaque.",
  "reprise.enchainement": "Tu reprends après une blessure : fais les parties de propulsion en endurance fondamentale, sans chercher ton allure Hyrox.",
  "seances.74": "Tu reprends après une blessure : fais la moitié de chaque segment de propulsion, très doucement, selon l'avis de ton kiné ou de ton médecin.",
  "reprise.but1": "réhabituer tes épaules et tes bras à l'effort, avec un peu plus de propulsion à chaque étape.",
  "reprise.but2": "pousser en continu, de plus en plus longtemps.",
  "reprise.etape1": "tu alternes propulsion et pauses, avec de moins en moins de pauses.",
  "reprise.etape2": "tu pousses en continu, un peu plus longtemps chaque semaine.",
  "planning.reprise": "reprise après blessure",
  "seances.30": "Poussez ensemble, au rythme de celui ou celle qui va le moins vite.",
  "endurance.echauffementEF": "Les 10 premières minutes très lentement, avec des mouvements amples des épaules, puis monte à ton allure.",
  "endurance.retourEF": "5 minutes de propulsion très lente, puis des étirements doux des épaules, des bras et du dos.",
  "endurance.longueDetail": "C'est la sortie la plus longue du cycle : pars lentement, la durée compte plus que la vitesse.",
  "endurance.blocsDetail": "Au milieu : {n} blocs de {m} minutes à ton allure de propulsion Hyrox, avec 3 minutes lentes entre les blocs.",
  "fractionne.echauffementLong": "20 minutes de propulsion en endurance fondamentale, mobilité des épaules et des poignets, puis 4 accélérations de 50 m.",
  "fractionne.echauffement": "10 minutes de propulsion en endurance fondamentale, mobilité des épaules et des poignets, puis 3 accélérations de 50 m.",
  "fractionne.retourLong": "{n} minutes de propulsion en endurance fondamentale, puis des étirements doux des épaules, des bras et du dos.",
  "fractionne.retour": "5 minutes de propulsion très lente, puis des étirements doux des épaules, des bras et du dos.",
  "fractionne.detailSeries": "2 séries de {n} × ({effort} de propulsion {intensite} + {recup} lente), avec {pause} de propulsion lente entre les séries.",
  "fractionne.consigneVmaCourte": "Pousse à ta vitesse maximale aérobie : tu ne peux plus parler, et les dernières répétitions doivent être vraiment dures. Garde la même vitesse et des poussées longues jusqu'au bout.",
  "fractionne.consigneSeuil": "Le seuil, c'est un effort dur mais régulier, que tu pourrais tenir longtemps : tu ne peux dire que quelques mots.",
  "fractionne.consigneHyrox": "C'est ton rythme du jour J : apprends à le tenir sans ralentir, même quand les bras deviennent lourds.",
  "cycle.courseBase": "construire ton endurance et une poussée efficace, avant de chercher la vitesse.",
  "cycle.courseConstructionSeuil": "relever ton seuil et continuer la VMA, pour pousser vite plus longtemps.",
  "cycle.hyroxConstruction": "t'habituer à pousser avec les bras fatigués par les stations."
};

// Comme t(), mais avec la version « propulsion » du texte pour une division en fauteuil
function tFauteuil(cle, francais, valeurs) {
  if (enFauteuil() && textesFauteuil[cle] !== undefined) return t("fauteuil." + cle, textesFauteuil[cle], valeurs);
  return t(cle, francais, valeurs);
}

const intenses = ["Course fractionnée", "Enchaînement Hyrox", "Simulation", "Test d'allure"];

// Les séances de course pure. Les enchaînements et les simulations n'en font pas partie :
// ce sont des séances spécifiques Hyrox
const seancesDeCourse = ["Course d'endurance", "Course fractionnée", "Test d'allure"];

// ===== Objectif « les deux » ou « mon physique d'abord » : la muscu au centre de la semaine =====

// Les séances de course à garder, de la plus utile à la moins utile, selon la phase
const coursesParPhase = {
  base: ["Course d'endurance", "Course fractionnée", "Course d'endurance", "Course d'endurance"],
  libre: ["Course d'endurance", "Course fractionnée", "Course d'endurance", "Course d'endurance"],
  construction: ["Course d'endurance", "Course fractionnée", "Course d'endurance", "Course d'endurance"],
  intensite: ["Course fractionnée", "Course d'endurance", "Course d'endurance", "Course d'endurance"],
  affutage: ["Course d'endurance", "Course d'endurance", "Course d'endurance", "Course d'endurance"]
};

// Avec une seule course par semaine : on alterne endurance et fractionné sur un cycle de 4 semaines
// (la 4e semaine du cycle est allégée, voir semaineDuCycle)
const courseUnique = {
  base: ["Course d'endurance", "Course d'endurance", "Course fractionnée", "Course d'endurance"],
  libre: ["Course d'endurance", "Course fractionnée", "Course fractionnée", "Course d'endurance"],
  construction: ["Course fractionnée", "Course d'endurance", "Course fractionnée", "Course d'endurance"],
  intensite: ["Course fractionnée", "Course fractionnée", "Course fractionnée", "Course d'endurance"],
  affutage: ["Course fractionnée", "Course d'endurance", "Course d'endurance", "Course d'endurance"]
};

// Dès le niveau Confirmé, la course unique de la semaine est une vraie séance : VMA, seuil ou allure Hyrox.
// Une semaine en base, et chaque semaine allégée : de l'endurance fondamentale
const courseUniqueExigeante = {
  base: ["Course fractionnée", "Course d'endurance", "Course fractionnée", "Course d'endurance"],
  libre: ["Course fractionnée", "Course d'endurance", "Course fractionnée", "Course d'endurance"],
  construction: ["Course fractionnée", "Course fractionnée", "Course fractionnée", "Course d'endurance"],
  intensite: ["Course fractionnée", "Course fractionnée", "Course fractionnée", "Course d'endurance"],
  affutage: ["Course fractionnée", "Course fractionnée", "Course fractionnée", "Course fractionnée"]
};

// Le profil supporte-t-il des séances exigeantes ? Pas en débutant, dans une division neurologique, ni en reprise après blessure
function profilExperimente(niveauChoisi) {
  const niveauDuProfil = niveauChoisi || localStorage.getItem("niveau");
  // Divisions neurologiques : la fatigue compte plus que le niveau, on garde les séances modérées
  return (niveauDuProfil === "Confirmé" || niveauDuProfil === "Pro") && familleAdaptive() !== "neuro";
}
function profilExigeant(profil, niveauChoisi) {
  return profilExperimente(niveauChoisi) && profil.reprise !== "course";
}

// ===== La reprise après blessure : elle avance semaine par semaine, quelle que soit la phase =====
// Semaines 1 à 6 : course et marche · 7 à 12 : course en continu · 13 à 16 : retour du rythme · ensuite : séances de la phase, sans VMA
const REPRISE_CONTINU = 6;
const REPRISE_RYTHME = 12;
const REPRISE_PHASE = 16;

// Combien de semaines de reprise avant la semaine « numero » du planning (0 = la 1re semaine), ou null sans reprise
function semaineDeReprise(numero, profil) {
  if (profil.reprise !== "course") return null;
  const planningEnregistre = JSON.parse(localStorage.getItem("planning"));
  if (profil.repriseDepuis === null || planningEnregistre === null) return numero;
  const debut = new Date(planningEnregistre.debut + "T00:00:00");
  const decalage = Math.round((lundiDe(new Date(profil.repriseDepuis + "T00:00:00")) - debut) / UNE_SEMAINE);
  return Math.max(0, numero - Math.max(0, decalage));
}

// Le fractionné est-il encore trop tôt dans la reprise ?
function sansFractionne(numero, profil) {
  const semaineReprise = semaineDeReprise(numero, profil);
  return semaineReprise !== null && semaineReprise < REPRISE_RYTHME;
}

// ===== Les cycles de 4 semaines : 3 semaines qui montent, puis une semaine allégée =====
// Renvoie 0, 1 ou 2 (de plus en plus de travail) ou 3 (semaine allégée)
function semaineDuCycle(phase, rang, total) {
  if (phase === "affutage") return Math.min(rang, 1);
  // Juste avant l'affûtage, pas de semaine allégée : l'affûtage s'en charge
  if (phase === "intensite" && rang % 4 === 3 && rang === total - 1) return 1;
  return rang % 4;
}

// Où en est une semaine dans sa phase : { rang, total, semaine (0 à 3, dans le cycle), cycle (depuis le début du plan) }
function positionDansPhase(phases, numero) {
  const phase = phases[numero];
  let rang = 0;
  let cycle = -1;
  let precedente = null;
  let rangCourant = 0;
  for (let i = 0; i <= numero; i++) {
    rangCourant = phases[i] === precedente ? rangCourant + 1 : 0;
    precedente = phases[i];
    // Un nouveau cycle toutes les 4 semaines, et à chaque changement de phase
    if (rangCourant % 4 === 0) cycle++;
    rang = rangCourant;
  }
  const total = phases.filter(function (p) { return p === phase; }).length;
  return { rang: rang, total: total, semaine: semaineDuCycle(phase, rang, total), cycle: cycle };
}

// La séance spécifique Hyrox de la semaine, selon la phase
function seanceSpecifique(phase, rangDansPhase) {
  if (phase === "base") return "Technique des stations";
  // Une simulation une semaine sur deux en intensité, toutes les 6 semaines en entraînement libre
  if (phase === "intensite" && rangDansPhase % 2 === 0) return "Simulation";
  if (phase === "libre") return rangDansPhase % 6 === 5 ? "Simulation" : "Technique des stations";
  return "Enchaînement Hyrox";
}

// La répartition de la muscu selon le nombre de séances (dans l'ordre où les faire)
const repartitionMuscu = {
  1: ["Muscu – Corps entier"],
  2: ["Muscu – Haut du corps", "Muscu – Bas du corps"],
  3: ["Muscu – Push", "Muscu – Jambes", "Muscu – Pull"],
  4: ["Muscu – Push", "Muscu – Jambes", "Muscu – Pull", "Muscu – Face postérieure"],
  5: ["Muscu – Push", "Muscu – Jambes", "Muscu – Pull", "Muscu – Face postérieure", "Muscu – Haut du corps"]
};
// En fauteuil : tout le travail passe par le haut du corps
const repartitionMuscuAssis = ["Muscu – Push", "Muscu – Pull", "Muscu – Haut du corps"];

function nombreDeCourses(profil) {
  if (profil.courses !== null) return profil.courses;
  return profil.objectif === "physique" ? 1 : 2;
}

function semaineMuscu(phase, numero, nombre, profil, rangDansPhase, semaine) {
  const physique = profil.objectif === "physique";
  const nbCourses = Math.min(nombreDeCourses(profil), nombre);

  // 1. Les courses
  let courses = [];
  for (let i = 0; i < nbCourses; i++) {
    courses.push(coursesParPhase[phase][i] || "Course d'endurance");
  }
  if (nbCourses === 1) courses = [(profilExigeant(profil) ? courseUniqueExigeante : courseUnique)[phase][semaine]];
  // Dès le niveau Confirmé, l'affûtage garde un rappel de VMA
  if (phase === "affutage" && nbCourses > 1 && profilExigeant(profil)) courses[1] = "Course fractionnée";
  // Reprise après blessure : pas de course rapide les 12 premières semaines
  if (sansFractionne(numero, profil)) {
    courses = courses.map(function (type) { return type === "Course fractionnée" ? "Course d'endurance" : type; });
  }
  // Un test d'allure : toutes les 8 semaines en « physique d'abord », toutes les 5 sinon
  const periode = physique ? 8 : 5;
  const semaineTest = numero % periode === 1 || (numero === 0 && referenceAllure(profil) === null);
  if (semaineTest && phase !== "affutage" && profil.reprise !== "course") {
    let position = courses.indexOf("Course fractionnée");
    if (position === -1) position = courses.indexOf("Course d'endurance");
    if (position !== -1) courses[position] = "Test d'allure";
  }

  // 2. Le reste : une séance spécifique Hyrox, puis la muscu.
  // Près de la course, la séance spécifique passe dès 2 séances libres, pour ne pas découvrir l'Hyrox le jour J
  const reste = nombre - nbCourses;
  const autres = courses.slice();
  let nbMuscu = reste;
  const presDeLaCourse = phase === "intensite" || phase === "affutage";
  if (reste >= (physique && !presDeLaCourse ? 3 : 2)) {
    autres.push(seanceSpecifique(phase, rangDansPhase));
    nbMuscu--;
  }
  // Au-delà de 5 séances de muscu : de la récupération active
  while (nbMuscu > 5) {
    autres.push("Récupération active");
    nbMuscu--;
  }
  let muscu = [];
  if (nbMuscu > 0) {
    muscu = familleAdaptive() === "assis"
      ? Array.from({ length: nbMuscu }, function (_, i) { return repartitionMuscuAssis[i % 3]; })
      : repartitionMuscu[nbMuscu].slice();
  }

  // 3. De la plus importante à la moins importante
  const technique = autres.filter(function (type) { return ["Technique des stations", "Enchaînement Hyrox", "Simulation"].includes(type); });
  const recup = autres.filter(function (type) { return type === "Récupération active"; });
  let ordre;
  if (physique) {
    // Le physique d'abord : la muscu en priorité, une course, puis la séance spécifique Hyrox
    // (qui passe avant le reste de la muscu près de la course)
    ordre = presDeLaCourse
      ? [muscu[0], courses[0]].concat(technique, muscu.slice(1), courses.slice(1), recup)
      : [muscu[0], courses[0]].concat(muscu.slice(1), technique, courses.slice(1), recup);
  } else {
    // Les deux : course et muscu à égalité, en alternance
    ordre = [];
    for (let i = 0; i < Math.max(courses.length, muscu.length); i++) {
      if (courses[i] !== undefined) ordre.push(courses[i]);
      if (muscu[i] !== undefined) ordre.push(muscu[i]);
      // La séance spécifique après la 2e paire (dès la 1re près de la course)
      if (i === (presDeLaCourse ? 0 : 1)) ordre = ordre.concat(technique);
    }
    if (technique.length > 0 && !ordre.includes(technique[0])) ordre = ordre.concat(technique);
    ordre = ordre.concat(recup);
  }
  return ordonnerParImportance(ordre.filter(function (type) { return type !== undefined; }));
}

// Part de la base et de la construction selon le niveau (l'intensité prend le reste)
const repartition = {
  "Débutant": [0.40, 0.35],
  "Confirmé": [0.20, 0.40],
  "Pro": [0, 0.40]
};

const phasesInfos = {
  base: { nom: t("phase.base", "Base"), texte: t("phase.baseTexte", "Endurance, technique des stations et renforcement.") },
  construction: { nom: t("phase.construction", "Construction"), texte: t("phase.constructionTexte", "Plus de volume et premiers enchaînements course + stations.") },
  intensite: { nom: t("phase.intensite", "Intensité"), texte: t("phase.intensiteTexte", "Travail spécifique Hyrox, fractionné et simulations.") },
  affutage: { nom: t("phase.affutage", "Affûtage"), texte: t("phase.affutageTexte", "Moins de séances et moins de volume, pour arriver frais le jour J.") },
  libre: { nom: t("phase.libre", "Entraînement libre"), texte: t("phase.libreTexte", "Pas de course prévue : un entraînement complet et équilibré, avec une simulation toutes les 6 semaines. Choisis une course sur l'Accueil pour passer en préparation.") }
};

// Les séances de chaque phase, de la plus importante à la moins importante (10 au maximum)
const priorites = {
  base: ["Course d'endurance", "Renforcement", "Technique des stations", "Course d'endurance",
    "Récupération active", "Renforcement", "Course fractionnée", "Course d'endurance",
    "Technique des stations", "Récupération active"],
  construction: ["Course d'endurance", "Enchaînement Hyrox", "Renforcement", "Course fractionnée",
    "Technique des stations", "Récupération active", "Course d'endurance", "Renforcement",
    "Course fractionnée", "Récupération active"],
  intensite: ["Enchaînement Hyrox", "Course fractionnée", "Simulation", "Renforcement",
    "Course d'endurance", "Récupération active", "Technique des stations", "Course d'endurance",
    "Renforcement", "Récupération active"],
  libre: ["Course d'endurance", "Renforcement", "Enchaînement Hyrox", "Technique des stations",
    "Course fractionnée", "Récupération active", "Course d'endurance", "Renforcement",
    "Technique des stations", "Récupération active"],
  affutage: ["Enchaînement Hyrox", "Course d'endurance", "Récupération active", "Technique des stations",
    "Course d'endurance", "Récupération active", "Renforcement", "Récupération active",
    "Course d'endurance", "Récupération active"]
};

// Le nom d'une séance à l'écran (le nom enregistré, lui, reste en français)
function nomSeance(type) {
  return tFauteuil("seance." + type, type);
}

const UNE_SEMAINE = 7 * 86400000;

function lundiDe(date) {
  const lundi = new Date(date);
  lundi.setHours(0, 0, 0, 0);
  const decalage = (lundi.getDay() + 6) % 7;
  lundi.setDate(lundi.getDate() - decalage);
  return lundi;
}

function ajouterJours(date, nombre) {
  const resultat = new Date(date);
  resultat.setDate(resultat.getDate() + nombre);
  return resultat;
}

// Une date -> "2026-11-30"
function enTexte(date) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}

function aujourdhuiMinuit() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

// ===== Les calculs =====

function calculerPhases(nbSemaines, niveauChoisi) {
  const affutage = nbSemaines < 8 ? 1 : 2;
  const reste = Math.max(0, nbSemaines - affutage);
  let base = 0;
  let construction = 0;
  if (reste >= 3) {
    const parts = repartition[niveauChoisi] || repartition["Confirmé"];
    base = Math.round(reste * parts[0]);
    construction = Math.round(reste * parts[1]);
  }
  const intensite = reste - base - construction;

  const phases = [];
  for (let i = 0; i < base; i++) phases.push("base");
  for (let i = 0; i < construction; i++) phases.push("construction");
  for (let i = 0; i < intensite; i++) phases.push("intensite");
  for (let i = 0; i < Math.min(affutage, nbSemaines); i++) phases.push("affutage");
  return phases;
}

// Alterner séances intenses et séances douces
// La liste arrive de la plus importante à la moins importante.
// On garde cet ordre, en évitant seulement deux séances intenses à la suite :
// si ça arrive, la prochaine séance douce passe devant.
function ordonnerParImportance(liste) {
  const reste = liste.slice();
  const resultat = [];
  while (reste.length > 0) {
    let index = 0;
    const precedente = resultat[resultat.length - 1];
    if (precedente !== undefined && intenses.includes(precedente) && intenses.includes(reste[0])) {
      const douce = reste.findIndex(function (type) { return !intenses.includes(type); });
      if (douce !== -1) index = douce;
    }
    resultat.push(reste.splice(index, 1)[0]);
  }
  return resultat;
}

// Les dernières séances de la liste sont des « bonus » : les moins importantes, pas grave si on les saute
function nombreBonus(nombre) {
  if (nombre >= 6) return 2;
  if (nombre >= 4) return 1;
  return 0;
}

function ordonner(liste) {
  const dures = liste.filter(function (type) { return intenses.includes(type); });
  const douces = liste.filter(function (type) { return !intenses.includes(type); });
  const resultat = [];
  while (dures.length > 0 || douces.length > 0) {
    if (dures.length > 0) resultat.push(dures.shift());
    if (douces.length > 0) resultat.push(douces.shift());
  }
  return resultat;
}

function seancesDeLaSemaine(phases, numero, nombreParSemaine, profil) {
  const phase = phases[numero];
  let nombre = nombreParSemaine;
  if (phase === "affutage") {
    nombre = Math.max(2, Math.round(nombre * 0.6));
  }
  // En intensité, une simulation une semaine sur deux seulement
  let rangDansPhase = 0;
  for (let i = 0; i < numero; i++) {
    if (phases[i] === phase) rangDansPhase++;
  }

  // Objectif « les deux » ou « mon physique d'abord » : une semaine construite autour de la muscu
  if (profil.objectif === "mixte" || profil.objectif === "physique") {
    return semaineMuscu(phase, numero, nombre, profil, rangDansPhase, positionDansPhase(phases, numero).semaine);
  }

  let liste = priorites[phase].slice(0, nombre);
  if (phase === "intensite" && rangDansPhase % 2 === 1) {
    liste = liste.map(function (type) { return type === "Simulation" ? "Technique des stations" : type; });
  }

  // Dès le niveau Confirmé : la 2e course de la base est une séance de VMA
  if (phase === "base" && profilExigeant(profil) && !liste.includes("Course fractionnée")) {
    const position = liste.lastIndexOf("Course d'endurance");
    if (position > 0) liste[position] = "Course fractionnée";
  }

  // En entraînement libre, une simulation toutes les 6 semaines pour mesurer ses progrès
  if (phase === "libre" && rangDansPhase % 6 === 5) {
    liste = liste.map(function (type) { return type === "Enchaînement Hyrox" ? "Simulation" : type; });
  }

  // Le profil sportif : on renforce ce qui manque le plus
  if (profil.type === "salle" && profil.reprise !== "course") {
    // Déjà fort en salle : une séance de renforcement devient de la course
    const position = liste.lastIndexOf("Renforcement");
    if (position > 0) liste[position] = "Course d'endurance";
  }
  if (profil.type === "course") {
    // Déjà coureur : une séance de course devient du travail des stations
    const position = liste.lastIndexOf("Course d'endurance");
    if (position > 0) liste[position] = "Technique des stations";
  }

  // Reprise après blessure : pas de course rapide les 12 premières semaines, du renforcement à la place
  if (sansFractionne(numero, profil)) {
    liste = liste.map(function (type) { return type === "Course fractionnée" ? "Renforcement" : type; });
  }

  // Un test d'allure toutes les 5 semaines (semaines 2, 7, 12…), et dès la 1re semaine si aucun temps n'est connu,
  // à la place d'un fractionné ou d'un footing. Pas en affûtage, ni en reprise. En fauteuil : un test de propulsion sur 1 km.
  const semaineTest = numero % 5 === 1 || (numero === 0 && referenceAllure(profil) === null);
  if (semaineTest && phase !== "affutage" && profil.reprise !== "course") {
    let position = liste.indexOf("Course fractionnée");
    if (position === -1) position = liste.indexOf("Course d'endurance");
    if (position !== -1) liste[position] = "Test d'allure";
  }

  // Objectif « performer » avec un nombre de courses choisi : on ajuste la semaine à ce nombre
  if (profil.courses !== null) {
    let nbCourses = liste.filter(function (type) { return seancesDeCourse.includes(type); }).length;
    // Trop de courses : les dernières deviennent du renforcement
    for (let i = liste.length - 1; i >= 0 && nbCourses > profil.courses; i--) {
      if (seancesDeCourse.includes(liste[i]) && liste[i] !== "Test d'allure") {
        liste[i] = "Renforcement";
        nbCourses--;
      }
    }
    // Pas assez : des séances plus douces deviennent des footings
    for (let i = liste.length - 1; i >= 0 && nbCourses < profil.courses; i--) {
      if (liste[i] === "Récupération active" || liste[i] === "Renforcement") {
        liste[i] = "Course d'endurance";
        nbCourses++;
      }
    }
    // Toujours pas assez : une technique des stations devient un footing (jamais l'enchaînement ni la simulation)
    for (let i = liste.length - 1; i >= 0 && nbCourses < profil.courses; i--) {
      if (liste[i] === "Technique des stations") {
        liste[i] = "Course d'endurance";
        nbCourses++;
      }
    }
  }
  return ordonnerParImportance(liste);
}

// Toutes les séances notées (prévues et en plus), avec leur date
function toutesLesEntrees(journal) {
  const entrees = [];
  for (const numero in journal) {
    for (const index in journal[numero].seances) {
      entrees.push(journal[numero].seances[index]);
    }
    for (const extra of journal[numero].extras) {
      entrees.push(extra);
    }
  }
  return entrees;
}

// Regarder les 5 dernières séances notées
function etatForme(journal) {
  const aujourdhui = enTexte(aujourdhuiMinuit());
  const recentes = toutesLesEntrees(journal)
    .filter(function (entree) { return entree.date <= aujourdhui; })
    .sort(function (a, b) { return a.date < b.date ? -1 : 1; })
    .slice(-5);

  if (recentes.length < 3) {
    return { etat: "normal" };
  }

  const faites = recentes.filter(function (entree) { return entree.faite; });
  const pasFaites = recentes.length - faites.length;
  let moyenne = 0;
  for (const entree of faites) {
    moyenne += entree.ressenti;
  }
  if (faites.length > 0) {
    moyenne = moyenne / faites.length;
  }

  if (pasFaites >= 2 || (faites.length > 0 && moyenne <= 2)) {
    return { etat: "fatigue", texte: t("forme.fatigue", "Tes dernières séances ont été difficiles ou manquées : cette semaine est allégée, avec une seule séance intense. Si la fatigue dure, parles-en à un professionnel de santé.") };
  }
  if (faites.length >= 3 && pasFaites === 0 && moyenne >= 4.5) {
    return { etat: "aise", texte: t("forme.aise", "Tes dernières séances te paraissent faciles : tu peux augmenter un peu l'intensité, progressivement, en restant à l'écoute de ton corps.") };
  }
  return { etat: "normal" };
}

// Garder une seule séance intense, et remplacer les autres par une version plus douce
function alleger(liste) {
  let intenseGardee = false;
  return liste.map(function (type) {
    if (!intenses.includes(type)) return type;
    if (!intenseGardee) {
      intenseGardee = true;
      return type;
    }
    if (type === "Course fractionnée" || type === "Test d'allure") return "Course d'endurance";
    if (type === "Simulation") return "Technique des stations";
    return "Récupération active";
  });
}

// ===== Le plan complet : entraînement libre, puis préparation quand une course est choisie =====
// Renvoie { debut, semaineActuelle, semaineCourse (ou null), phases (une par semaine), derniere }
function construirePlan(planningEnregistre, courseEnregistree, niveauChoisi) {
  const debut = new Date(planningEnregistre.debut + "T00:00:00");
  const semaineActuelle = Math.max(0, Math.round((lundiDe(new Date()) - debut) / UNE_SEMAINE));

  // La semaine de la course, seulement si elle n'est pas encore passée
  let semaineCourse = null;
  if (courseEnregistree !== null) {
    const numero = Math.round((lundiDe(new Date(courseEnregistree.date + "T00:00:00")) - debut) / UNE_SEMAINE);
    if (numero >= semaineActuelle) semaineCourse = numero;
  }

  const phases = [];
  if (semaineCourse === null) {
    // Pas de course : entraînement libre, sans fin (on montre 4 semaines d'avance)
    for (let i = 0; i <= semaineActuelle + 4; i++) phases.push("libre");
  } else {
    // La bascule : la semaine où la course a été choisie. Avant, c'était de l'entraînement libre.
    const bascule = Math.min(planningEnregistre.bascule || 0, semaineCourse);
    for (let i = 0; i < bascule; i++) phases.push("libre");
    for (const phase of calculerPhases(semaineCourse - bascule + 1, niveauChoisi)) phases.push(phase);
  }
  return { debut: debut, semaineActuelle: semaineActuelle, semaineCourse: semaineCourse, phases: phases, derniere: phases.length - 1 };
}

// Tout ce qu'il faut savoir sur la semaine en cours, en une fois
function semaineEnCours(planningEnregistre, courseEnregistree, niveauChoisi, journal, profil) {
  const plan = construirePlan(planningEnregistre, courseEnregistree, niveauChoisi);
  const numero = plan.semaineActuelle;

  // Un ancien planning n'a pas seancesParSemaine, mais une liste de jours
  const nombre = planningEnregistre.seancesParSemaine || planningEnregistre.jours.length;
  let seances = seancesDeLaSemaine(plan.phases, numero, nombre, profil);
  if (etatForme(journal).etat === "fatigue") {
    seances = alleger(seances);
  }
  const notes = journal[numero] || { seances: {}, extras: [] };
  return { numero: numero, semaineCourse: plan.semaineCourse, phase: plan.phases[numero], position: positionDansPhase(plan.phases, numero), seances: seances, notes: notes };
}
