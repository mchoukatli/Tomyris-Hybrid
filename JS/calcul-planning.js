// ===== Le calcul du planning, partagé par l'Accueil et le Planning =====

const intenses = ["Course fractionnée", "Enchaînement Hyrox", "Simulation", "Test d'allure"];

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
  return t("seance." + type, type);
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
  let liste = priorites[phase].slice(0, nombre);

  // En intensité, une simulation une semaine sur deux seulement
  let rangDansPhase = 0;
  for (let i = 0; i < numero; i++) {
    if (phases[i] === phase) rangDansPhase++;
  }
  if (phase === "intensite" && rangDansPhase % 2 === 1) {
    liste = liste.map(function (type) { return type === "Simulation" ? "Technique des stations" : type; });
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

  // Reprise après blessure : pas de course rapide, du renforcement à la place
  if (profil.reprise === "course") {
    liste = liste.map(function (type) { return type === "Course fractionnée" ? "Renforcement" : type; });
  }

  // Un test d'allure toutes les 5 semaines (semaines 2, 7, 12…), et dès la 1re semaine si aucun temps n'est connu,
  // à la place d'un fractionné ou d'un footing. Pas en affûtage, ni en reprise, ni en fauteuil.
  const semaineTest = numero % 5 === 1 || (numero === 0 && referenceAllure(profil) === null);
  if (semaineTest && phase !== "affutage" && profil.reprise !== "course" && familleAdaptive() !== "assis") {
    let position = liste.indexOf("Course fractionnée");
    if (position === -1) position = liste.indexOf("Course d'endurance");
    if (position !== -1) liste[position] = "Test d'allure";
  }
  return ordonner(liste);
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
  return { numero: numero, semaineCourse: plan.semaineCourse, phase: plan.phases[numero], seances: seances, notes: notes };
}
