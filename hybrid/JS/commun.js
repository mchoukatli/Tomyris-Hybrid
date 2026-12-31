const parcoursTermine = localStorage.getItem("parcoursTermine") === "oui";
const pageActuelle = location.pathname.split("/").pop();
const pagesReservees = ["semaine-course.html", "mon-parcours.html", "planning.html", "minuteur.html", "allures.html", "mes-temps.html", "simulation.html", "suivi.html", "repartiteur.html", "plan.html", "plus.html"];
const pagesDuo = ["repartiteur.html", "plan.html"];

// ===== Le thème : clair, sombre, ou automatique (comme le téléphone) =====
const themeChoisi = localStorage.getItem("theme");
if (themeChoisi !== null) {
  document.documentElement.dataset.theme = themeChoisi;
}

// ===== Outils partagés par toutes les pages =====

// 3725 secondes -> "1:02:05"
function formaterDuree(secondes) {
  const total = Math.floor(secondes);
  const heures = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const reste = total % 60;
  return heures + ":" + String(minutes).padStart(2, "0") + ":" + String(reste).padStart(2, "0");
}

// Le profil sportif, avec des valeurs par défaut s'il n'a pas encore été rempli
// { temps5k: secondes ou null, duree: minutes par séance, type: "course" | "equilibre" | "salle", reprise: "non" | "course" }
function lireProfil() {
  const profil = JSON.parse(localStorage.getItem("profil")) || {};
  return {
    temps5k: profil.temps5k || null,
    duree: profil.duree || 60,
    type: profil.type || "equilibre",
    reprise: profil.reprise || "non",
    // Le jour où « Oui, je reprends la course » a été choisi ("2026-12-27"), ou null (ancienne version) : la reprise compte alors depuis le début du planning
    repriseDepuis: profil.repriseDepuis || null,
    // L'objectif : "performance" (le meilleur chrono), "mixte" (Hyrox et physique) ou "physique" (le physique d'abord)
    objectif: profil.objectif || "performance",
    // Le nombre de séances de course par semaine choisi, ou null pour laisser l'appli choisir
    courses: profil.courses || null,
    // Un finisher Hyrox à la fin des séances de muscu (oui par défaut)
    finisher: profil.finisher !== false,
    // Les zones à ménager : "genoux", "dos", "epaules", "poignets", "chevilles"
    zones: Array.isArray(profil.zones) ? profil.zones : []
  };
}

// 65.437 secondes -> "0:01:05.43" (avec les centièmes)
function formaterChrono(secondes) {
  const centiemes = Math.floor((secondes % 1) * 100);
  return formaterDuree(secondes) + "." + String(centiemes).padStart(2, "0");
}

// ===== Les charges : léger, moyen ou lourd selon la catégorie =====
// (Relais Mixte : chacun prend la colonne de son sexe, léger ou moyen. Adaptive : les valeurs de sa division)
const colonneParCategorie = {
  "solo-Femmes Open": "leger",
  "solo-Hommes Open": "moyen",
  "solo-Femmes Pro": "moyen",
  "solo-Hommes Pro": "lourd",
  "duo-Femmes": "leger",
  "duo-Hommes": "moyen",
  "duo-Mixte": "moyen",
  "duo-Femmes Pro": "moyen",
  "duo-Hommes Pro": "lourd",
  "relais-Femmes": "leger",
  "relais-Hommes": "moyen"
};

// ===== L'Adaptive =====
// La famille de ma division : "mi-mineur" -> "membre-inferieur", "assis-hanche" -> "assis"… ou null hors Adaptive
function familleAdaptive() {
  if (localStorage.getItem("format") !== "adaptive") return null;
  const code = localStorage.getItem("adaptiveDivision");
  if (code === null) return null;
  if (code.startsWith("mi-")) return "membre-inferieur";
  if (code.startsWith("ms-")) return "membre-superieur";
  if (code.startsWith("neuro-")) return "neuro";
  if (code.startsWith("assis-")) return "assis";
  return code;   // "petite-stature", "vision" ou "audition"
}

// Les valeurs du règlement officiel Adaptive 2026-2027, division par division
// course : 0 = 8 × 1 km, 1 ou 2 = nombre de tours du circuit par segment
// sleds : [longueurs femmes, longueurs hommes, kg femmes, kg hommes] ("vide" = sled vide)
// farmer : [mètres, nombre de kettlebells, kg femmes, kg hommes] · fente : [mètres, kg femmes, kg hommes]
// ball : [répétitions, kg femmes, kg hommes, cible "haute" ou "basse", squat seul permis]
const reglesAdaptive = {
  "mi-mineur": { course: 0, ski: 1000, push: [4, 4, 77, 102], pull: [2, 2, 78, 103], row: 1000, farmer: [200, 2, 16, 24], fente: [100, 10, 20], ball: [100, 4, 6, "haute", false] },
  "mi-majeur": { course: 0, ski: 1000, push: [2, 2, 77, 102], pull: [2, 2, 53, 78], row: 1000, farmer: [200, 2, 12, 16], fente: [100, 5, 10], ball: [100, 2, 4, "haute", false] },
  "ms-mineur": { course: 0, ski: 1000, push: [4, 4, 102, 152], pull: [2, 2, 78, 103], row: 1000, farmer: [200, 2, 16, 24], fente: [100, 10, 20], ball: [100, 4, 6, "haute", true] },
  "ms-majeur": { course: 0, ski: 750, push: [2, 2, 102, 152], pull: [2, 2, 53, 78], row: 750, farmer: [200, 2, 12, 16], fente: [100, 10, 20], ball: [100, 4, 6, "haute", true] },
  "petite-stature": { course: 1, ski: 500, push: [2, 2, 77, 102], pull: [2, 2, 53, 78], row: 500, farmer: [100, 2, 12, 16], fente: [50, 5, 10], ball: [50, 2, 4, "basse", false] },
  "vision": { course: 0, ski: 1000, push: [4, 4, 102, 152], pull: [4, 4, 78, 103], row: 1000, farmer: [200, 2, 16, 24], fente: [100, 10, 20], ball: [100, 4, 6, "haute", true] },
  "audition": { course: 0, ski: 1000, push: [4, 4, 102, 152], pull: [4, 4, 78, 103], row: 1000, farmer: [200, 2, 16, 24], fente: [100, 10, 20], ball: [100, 4, 6, "haute", false] },
  "neuro-mineur": { course: 2, ski: 1000, push: [4, 4, 77, 102], pull: [4, 4, 53, 78], row: 1000, farmer: [200, 2, 16, 24], fente: [100, 5, 10], ball: [100, 4, 6, "haute", false] },
  "neuro-modere": { course: 2, ski: 750, push: [2, 2, 77, 102], pull: [2, 2, "vide", 53], row: 750, farmer: [100, 2, 16, 24], fente: [50, 5, 10], ball: [100, 4, 6, "basse", false] },
  "neuro-majeur": { course: 1, ski: 500, push: [2, 2, "vide", 77], pull: [2, 2, "vide", 53], row: 500, farmer: [100, 2, 12, 16], fente: [50, 5, 10], ball: [100, 2, 4, "basse", false] },
  "assis-hanche": { course: 0, ski: 900, push: [2, 4, 77, 77], pull: [2, 2, 53, 78], row: 900, farmer: [200, 1, 16, 24], fente: [50, 10, 20], ball: [85, 2, 4, "basse", false] },
  "assis-sans-hanche": { course: 0, ski: 800, push: [2, 4, 77, 77], pull: [2, 2, 53, 78], row: 800, farmer: [200, 1, 16, 24], fente: [50, 10, 20], ball: [75, 2, 4, "basse", false] },
  "assis-sans-tronc": { course: 0, ski: 500, push: [2, 4, "vide", "vide"], pull: [2, 4, "vide", "vide"], row: 500, farmer: [200, 1, 12, 16], fente: [50, 5, 10], ball: [65, 2, 4, "basse", false] }
};

// Les distances et les charges de ma division, prêtes à afficher, ou null hors Adaptive
// { course, ski, push, pull, burpees, row, farmer, fente, ball } : chacune { distance, charge }
function valeursAdaptive() {
  const code = localStorage.getItem("adaptiveDivision");
  const regles = reglesAdaptive[code];
  if (localStorage.getItem("format") !== "adaptive" || regles === undefined) return null;
  const homme = localStorage.getItem("division") === "Hommes";
  const assis = code.startsWith("assis-");
  const nombre = function (n) { return n.toLocaleString(localeDates); };

  // 1 km, 1 tour ou 2 tours ; en fauteuil, c'est de la propulsion
  let course = t("adaptive.km", "1 km");
  if (regles.course === 1) course = t("adaptive.unTour", "1 tour du circuit");
  if (regles.course === 2) course = t("adaptive.deuxTours", "2 tours du circuit");

  // Un sled : "4 × 12,5 m" et "77 kg sled compris" (ou "sled vide, 50 kg")
  function sled(valeurs, poidsVide) {
    const longueurs = homme ? valeurs[1] : valeurs[0];
    const kg = homme ? valeurs[3] : valeurs[2];
    return {
      distance: longueurs + " × " + nombre(12.5) + " m",
      charge: kg === "vide" ? t("adaptive.sledVide", "sled vide ({kg} kg)", { kg: poidsVide }) : t("adaptive.sledCompris", "{kg} kg sled compris", { kg: kg })
    };
  }

  // Les burpee broad jumps : variante avec dips en fauteuil, variante avec béquilles, distance non précisée en petite stature
  let burpees = { distance: "80 m", charge: "" };
  if (assis) burpees.charge = t("adaptive.burpeesAssis", "dips et poussées de fauteuil");
  if (code === "mi-mineur" || code === "neuro-mineur" || code === "neuro-modere") burpees.charge = t("adaptive.burpeesVariante", "variante sans saut possible (béquilles)");
  if (code === "mi-majeur" || code === "neuro-majeur") burpees = { distance: "80 m", charge: t("adaptive.burpeesMajeur", "ou 40 m sans saut (béquilles)") };
  if (code === "petite-stature") burpees = { distance: "–", charge: t("adaptive.burpeesNonPrecise", "distance non précisée dans le règlement") };

  const ball = regles.ball;
  const cible = ball[3] === "haute" ? (homme ? 3 : 2.7) : (homme ? 2.3 : 2);
  let chargeBall = (homme ? ball[2] : ball[1]) + " kg · " + t("adaptive.cible", "cible {m} m", { m: cible.toLocaleString(localeDates, { minimumFractionDigits: 2 }) });
  if (ball[4]) chargeBall += " " + t("adaptive.squatSeul", "(ou squat seul, sans lancer)");

  return {
    course: { distance: "8 × " + course, charge: assis ? t("adaptive.propulsion", "en fauteuil (propulsion)") : "" },
    ski: { distance: nombre(regles.ski) + " m", charge: "" },
    push: sled(regles.push, 50),
    pull: sled(regles.pull, 25),
    burpees: burpees,
    row: { distance: nombre(regles.row) + " m", charge: assis ? t("adaptive.rameurAssis", "sans quitter ton fauteuil") : "" },
    farmer: { distance: nombre(regles.farmer[0]) + " m", charge: regles.farmer[1] + " × " + (homme ? regles.farmer[3] : regles.farmer[2]) + " kg" },
    fente: { distance: nombre(regles.fente[0]) + " m", charge: (homme ? regles.fente[2] : regles.fente[1]) + " kg" + (assis ? " · " + t("adaptive.fentesAssis", "sur les genoux, côtés alternés") : "") },
    ball: { distance: ball[0] + " " + t("adaptive.rep", "rép."), charge: chargeBall }
  };
}

// ===== Les allures de course : mesurées, puis mises à jour =====
// Toutes les allures sont en secondes par kilomètre (300 = 5:00 par km)

// Les tests d'allure enregistrés dans « Mes allures » : [{ date: "2026-12-17", distance: 5 ou 3, secondes }]
// En fauteuil (divisions Adaptive « assis ») : la propulsion remplace la course, avec ses propres tests et allures
function enFauteuil() {
  return familleAdaptive() === "assis";
}

// Les tests d'allure de mon mode : tests de course à pied, ou tests de propulsion sur 1 km (mode: "fauteuil")
function lireTestsAllure() {
  const fauteuil = enFauteuil();
  return (JSON.parse(localStorage.getItem("testsAllure")) || []).filter(function (test) {
    return (test.mode === "fauteuil") === fauteuil;
  });
}

// Un test converti en temps sur 5 km. Pour un 3 km, formule de Riegel : T5 = T3 × (5 / 3) puissance 1,06
function equivalent5k(test) {
  return test.distance === 5 ? test.secondes : test.secondes * Math.pow(5 / test.distance, 1.06);
}

// La référence de toutes les allures, en secondes par km (allureKm) : le dernier test, sinon le temps sur 5 km du profil
// En fauteuil : le dernier test de propulsion sur 1 km (le temps sur 5 km du profil est un temps de course, il ne compte pas)
// { allureKm, temps5k, source: "test" ou "profil", test } ou null
function referenceAllure(profil) {
  const tests = lireTestsAllure();
  if (tests.length > 0) {
    const dernier = tests[tests.length - 1];
    if (dernier.mode === "fauteuil") {
      return { allureKm: dernier.secondes / dernier.distance, temps5k: null, source: "test", test: dernier };
    }
    return { allureKm: equivalent5k(dernier) / 5, temps5k: equivalent5k(dernier), source: "test", test: dernier };
  }
  if (enFauteuil()) return null;
  const temps5k = (profil || lireProfil()).temps5k;
  return temps5k ? { allureKm: temps5k / 5, temps5k: temps5k, source: "profil", test: null } : null;
}

// Les simulations complètes (16 étapes), en solo ou en duo
function simulationsCompletes() {
  return (JSON.parse(localStorage.getItem("simulations")) || []).filter(function (simulation) {
    return Array.isArray(simulation.temps) && simulation.temps.length === 16;
  });
}

// Les demi-simulations (4 tours) sont rangées à part, dans "demiSimulations" :
// { id, date, moitie: 1 (4 premiers tours) ou 2 (4 derniers), total, temps: les 8 étapes, ou [] si on n'a que le total }
// Elles ne comptent ni dans la prédiction, ni dans les allures, ni dans les points faibles
function nomMoitie(moitie) {
  return moitie === 1 ? t("demi.premiers", "4 premiers tours") : t("demi.derniers", "4 derniers tours");
}

// De la plus ancienne à la plus récente (une saisie à la main peut avoir une date passée)
function trierParDate(simulations) {
  simulations.sort(function (a, b) { return a.date === b.date ? a.id - b.id : (a.date < b.date ? -1 : 1); });
}

// Les 8 runs d'une simulation (les étapes 0, 2, 4… sont les courses)
function runsDe(simulation) {
  return [0, 2, 4, 6, 8, 10, 12, 14].map(function (i) { return simulation.temps[i]; });
}

// L'allure réelle en Hyrox, d'après les 2 dernières simulations : la moyenne des 8 runs,
// celle des 2 premiers et des 2 derniers, et le ralentissement entre les deux (0,08 = 8 %)
// null sans simulation, ou en Adaptive quand les segments ne font pas 1 km
function allureHyroxMesuree() {
  const code = localStorage.getItem("adaptiveDivision");
  if (familleAdaptive() !== null && reglesAdaptive[code] !== undefined && reglesAdaptive[code].course !== 0) return null;
  const recentes = simulationsCompletes().slice(-2);
  if (recentes.length === 0) return null;
  let moyenne = 0, debut = 0, fin = 0;
  for (const simulation of recentes) {
    const runs = runsDe(simulation);
    moyenne += runs.reduce(function (a, b) { return a + b; }, 0) / 8;
    debut += (runs[0] + runs[1]) / 2;
    fin += (runs[6] + runs[7]) / 2;
  }
  const n = recentes.length;
  return { allure: moyenne / n, debut: debut / n, fin: fin / n, perte: fin / debut - 1, nombre: n };
}

// L'allure de run qu'il faut tenir pour l'objectif de course
// allure = objectif × part du temps passée à courir ÷ 8
// La part vient de la dernière simulation ; sans simulation, 52 % (repère courant en Hyrox)
function allureObjectif() {
  const course = JSON.parse(localStorage.getItem("course"));
  if (course === null || course.objectif === undefined) return null;
  const simulations = simulationsCompletes();
  let part = 0.52;
  let partMesuree = false;
  if (simulations.length > 0) {
    const derniere = simulations[simulations.length - 1];
    part = runsDe(derniere).reduce(function (a, b) { return a + b; }, 0) / derniere.total;
    partMesuree = true;
  }
  return { allure: course.objectif * part / 8, part: part, partMesuree: partMesuree, objectif: course.objectif };
}

// Toutes mes allures, ou null sans référence
// hyroxActuelle : mesurée en simulation, sinon estimée à 1,15 × l'allure du 5 km
// hyroxObjectif : l'allure de l'objectif, jamais plus rapide que l'allure du 5 km (irréaliste avec les stations)
// ===== L'allure tenue en séance : chaque séance de fractionné ajuste les suivantes =====
// localStorage "seancesAllure" = [{ date, zone: "vite" | "seuil" | "hyrox", base, cible, tenue, ressenti }]
//   base : l'allure de la zone calculée d'après le test (s/km) ; cible : l'allure demandée ce jour-là ;
//   tenue : l'allure réellement tenue (s/km), ou null si on ne la connaît pas ; ressenti : -1 trop facile, 0 juste bien, 1 trop dur
function lireSeancesAllure() {
  return JSON.parse(localStorage.getItem("seancesAllure")) || [];
}

// L'allure qui aurait été juste pour cette séance, rapportée à l'allure de base (1 = l'allure de base convenait)
function rapportSeance(seance) {
  let allureJuste = seance.tenue || seance.cible;
  // Le ressenti corrige : tenue mais « trop dur » -> un peu moins vite ; « trop facile » -> un peu plus vite
  if (seance.ressenti === 1) allureJuste = Math.max(allureJuste, seance.cible) * 1.02;
  if (seance.ressenti === -1) allureJuste = Math.min(allureJuste, seance.cible) * 0.985;
  return allureJuste / seance.base;
}

// Le coefficient à appliquer à une zone : moyenne des 3 dernières séances depuis le dernier test d'allure
// (un nouveau test remet tout à zéro). Par prudence, une seule séance ne compte qu'à moitié (2 séances : 2/3, 3 : 3/4),
// et l'allure ne bouge jamais de plus de 5 %
function ajustementAllure(zone) {
  const tests = lireTestsAllure();
  const depuis = tests.length > 0 ? tests[tests.length - 1].date : "";
  const seances = lireSeancesAllure().filter(function (s) { return s.zone === zone && s.date >= depuis; }).slice(-3);
  if (seances.length === 0) return 1;
  const moyenne = seances.reduce(function (somme, s) { return somme + rapportSeance(s); }, 0) / seances.length;
  const confiance = seances.length / (seances.length + 1);
  return Math.min(1.05, Math.max(0.95, 1 + (moyenne - 1) * confiance));
}

function mesAllures(profil) {
  const reference = referenceAllure(profil);
  if (reference === null) return null;
  const a5k = reference.allureKm;   // en course : l'allure du 5 km ; en fauteuil : l'allure du test de 1 km
  // Les écarts entre les zones. En fauteuil (estimations à faire valider par des coachs Adaptive) :
  // le test de 1 km est plus court qu'un 5 km, donc les zones sont un peu plus lentes par rapport à lui
  const k = enFauteuil()
    ? { enduranceMin: 1.25, enduranceMax: 1.40, vma: 0.97, vite: 1.02, seuil: 1.13, hyrox: 1.15 }
    : { enduranceMin: 1.25, enduranceMax: 1.35, vma: 0.93, vite: 0.97, seuil: 1.05, hyrox: 1.15 };
  const mesuree = allureHyroxMesuree();
  const objectif = allureObjectif();
  return {
    reference: reference,
    a5k: a5k,
    enduranceMin: a5k * k.enduranceMin,   // footing : 25 à 35 % plus lent que le 5 km
    enduranceMax: a5k * k.enduranceMax,
    // La VMA (vitesse maximale aérobie), estimée d'après le 5 km, qui se court à environ 93 % de la VMA
    vma: a5k * k.vma * ajustementAllure("vma"),
    vmaBase: a5k * k.vma,
    vite: a5k * k.vite * ajustementAllure("vite"),    // fractionné court : un peu plus vite que le 5 km, ajusté par les séances
    seuil: a5k * k.seuil * ajustementAllure("seuil"),  // fractionné long : un peu plus lent que le 5 km, ajusté par les séances
    viteBase: a5k * k.vite,
    seuilBase: a5k * k.seuil,
    hyroxActuelle: mesuree !== null ? mesuree.allure : a5k * k.hyrox,
    hyroxMesuree: mesuree !== null,
    hyroxObjectif: objectif !== null ? Math.max(objectif.allure, a5k) : null,
    objectifTropRapide: objectif !== null && objectif.allure < a5k,
    mesuree: mesuree,
    objectif: objectif
  };
}

// ===== Les stations faibles =====
// Les 8 stations dans l'ordre de la course, avec un temps de repère en secondes
const stationsRepere = [
  { cle: "ski", nom: "SkiErg", repere: 270 },
  { cle: "push", nom: "Sled push", repere: 210 },
  { cle: "pull", nom: "Sled pull", repere: 270 },
  { cle: "burpees", nom: "Burpee broad jumps", repere: 300 },
  { cle: "row", nom: t("charges.Rameur", "Rameur"), repere: 285 },
  { cle: "farmer", nom: "Farmers carry", repere: 120 },
  { cle: "fente", nom: t("materiel.fente", "Fentes"), repere: 270 },
  { cle: "ball", nom: "Wall balls", repere: 360 }
];

// Les 2 stations où l'on perd le plus de temps, d'après les 3 dernières simulations
// Renvoie une liste de stations (avec leur écart en %), vide s'il n'y a pas de simulation
function stationsFaibles() {
  const simulations = JSON.parse(localStorage.getItem("simulations")) || [];
  if (simulations.length === 0) return [];
  const recentes = simulations.slice(-3);

  // 1. Pour chaque station : mon temps moyen divisé par le temps de repère
  const rapports = stationsRepere.map(function (station, i) {
    let somme = 0;
    for (const simulation of recentes) {
      somme += simulation.temps[2 * i + 1];   // les stations sont aux places 1, 3, 5… (0, 2, 4… sont les courses)
    }
    return (somme / recentes.length) / station.repere;
  });

  // 2. On compare chaque station à ma moyenne : plus rapide ou plus lent que d'habitude, peu importe
  const moyenne = rapports.reduce(function (a, b) { return a + b; }, 0) / rapports.length;
  const resultat = stationsRepere.map(function (station, i) {
    return { cle: station.cle, nom: station.nom, ecart: rapports[i] / moyenne - 1 };
  });

  // 3. On garde les 2 plus gros écarts, seulement s'ils dépassent 5 %
  return resultat
    .filter(function (station) { return station.ecart > 0.05; })
    .sort(function (a, b) { return b.ecart - a.ecart; })
    .slice(0, 2);
}

// ===== Le relais : mes 2 parties (une partie = 1 km + la station qui suit) =====
// localStorage "mesParties" = les numéros des parties, de 0 à 7 (ex. [1, 5]), ou [] si l'équipe n'a pas encore décidé
function mesPartiesRelais() {
  if (localStorage.getItem("format") !== "relais") return null;
  const parties = JSON.parse(localStorage.getItem("mesParties"));
  return (parties !== null && parties.length > 0) ? parties : null;
}

// Les stations de mes parties ("push", "farmer"…), ou null hors relais
function mesStationsRelais() {
  const parties = mesPartiesRelais();
  return parties === null ? null : parties.map(function (numero) { return stationsRepere[numero].cle; });
}

// "Partie 2 : 1 km + Sled push"
function nomPartie(numero) {
  return t("relais.partie", "Partie {n} : 1 km + {station}", { n: numero + 1, station: stationsRepere[numero].nom });
}

// ===== Partager par lien, sans compte ni serveur : les données sont rangées dans l'adresse =====

// Objet -> texte court pour une adresse (JSON, puis base64 sans les caractères gênants)
function objetVersCode(objet) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(objet)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Texte d'une adresse -> objet, ou null si le lien est abîmé (à vérifier ensuite : on ne fait jamais confiance à une adresse)
function codeVersObjet(code) {
  try {
    return JSON.parse(decodeURIComponent(escape(atob(code.replace(/-/g, "+").replace(/_/g, "/")))));
  } catch (erreur) {
    return null;
  }
}

// Envoyer un lien : la fenêtre de partage du téléphone, sinon le lien copié, sinon le lien affiché
function partagerLien(lien, titre, texte, zoneMessage) {
  if (navigator.share) {
    navigator.share({ title: titre, text: texte, url: lien }).catch(function () {});
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(texte + " " + lien).then(function () {
      zoneMessage.textContent = t("partage.copie", "Lien copié : colle-le dans un message.");
    }, function () {
      montrerLien(lien, zoneMessage);
    });
  } else {
    montrerLien(lien, zoneMessage);
  }
}
function montrerLien(lien, zoneMessage) {
  zoneMessage.innerHTML = t("partage.copierMain", "Copie ce lien et envoie-le :") +
    '<input type="text" class="lien-partage" readonly aria-label="' + t("partage.lienAria", "Lien à partager") + '">';
  const champ = zoneMessage.querySelector("input");
  champ.value = lien;
  champ.select();
}

// Un prénom venu d'ailleurs, affiché sans risque
function texteSur(texte) {
  return String(texte).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// La prédiction du temps le jour de la course : { temps, explication }
function calculerPrediction(simulations, course) {
  const derniere = simulations[simulations.length - 1];
  let prediction = derniere.total;
  let explication = t("prediction.aujourdhui", "D'après ta dernière simulation, si la course avait lieu aujourd'hui.");

  if (course !== null && simulations.length >= 2) {
    // On regarde la progression sur les 5 dernières simulations au maximum
    const premiere = simulations[Math.max(0, simulations.length - 5)];
    const joursEntre = (new Date(derniere.date + "T00:00:00") - new Date(premiere.date + "T00:00:00")) / 86400000;

    if (joursEntre >= 7 && derniere.total < premiere.total) {
      const gainParJour = (premiere.total - derniere.total) / joursEntre;
      const aujourdhui = new Date();
      aujourdhui.setHours(0, 0, 0, 0);
      const joursRestants = Math.max(0, (new Date(course.date + "T00:00:00") - aujourdhui) / 86400000);

      // On prolonge la progression, sans dépasser 10 % de gain
      const gain = Math.min(gainParJour * joursRestants, derniere.total * 0.10);
      prediction = derniere.total - gain;
      explication = t("prediction.progression", "En prolongeant ta progression actuelle jusqu'au jour de {nom}.", { nom: course.nom });
    }
  }
  return { temps: prediction, explication: explication };
}

// 1. Les redirections
// Exception : un plan duo reçu par lien (plan.html#p=...) s'ouvre chez tout le monde
const planRecuParLien = pageActuelle === "plan.html" && location.hash.startsWith("#p=");
if (!parcoursTermine && pagesReservees.includes(pageActuelle) && !planRecuParLien) {
  location.href = "../index.html";
}
if (parcoursTermine && pageActuelle === "accueil.html") {
  location.href = "mon-parcours.html";
}
if (parcoursTermine && localStorage.getItem("format") !== "duo" && pagesDuo.includes(pageActuelle) && !planRecuParLien) {
  location.href = "mon-parcours.html";
}

// 2. Le menu, en bas de l'écran
const menu = document.querySelector("nav");

// Les petites icônes du menu (dessins SVG)
const icones = {
  accueil: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  planning: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  simulation: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>',
  suivi: '<path d="M4 19h16M6 15l4-4 3 3 5-6"/>',
  plus: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};

// Chaque onglet : [adresse, texte, icône, pages où il est allumé]
const onglets = [
  ["mon-parcours.html", t("menu.accueil", "Accueil"), "accueil", ["mon-parcours.html", "semaine-course.html"]],
  ["planning.html", t("menu.planning", "Planning"), "planning", ["planning.html", "minuteur.html"]],
  ["simulation.html", t("menu.simulation", "Simulation"), "simulation", ["simulation.html"]],
  ["suivi.html", t("menu.suivi", "Suivi"), "suivi", ["suivi.html", "mes-temps.html", "allures.html"]],
  ["plus.html", t("menu.plus", "Plus"), "plus", ["plus.html", "toutes-charges.html", "regles.html", "plan.html", "repartiteur.html", "materiels.html", "questionnaire.html", "resultat.html", "categorie.html", "poids.html", "parties.html", "relais.html", "a-propos.html", "mentions-legales.html", "confidentialite.html"]]
];

if (!parcoursTermine) {
  menu.hidden = true;
} else {
  document.body.classList.add("avec-menu");
  menu.setAttribute("aria-label", t("menu.aria", "Menu principal"));
  for (const [adresse, texte, icone, pages] of onglets) {
    const lien = document.createElement("a");
    lien.href = adresse;
    lien.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + icones[icone] + "</svg><span>" + texte + "</span>";
    if (pages.includes(pageActuelle)) {
      lien.className = "actif";
      lien.setAttribute("aria-current", "page");   // annoncé « page actuelle » par les lecteurs d'écran
    }
    menu.appendChild(lien);
  }
}

// 3. Les sous-onglets du Suivi : simulations et courses officielles
const pagesSuivi = [["suivi.html", t("suivi.simulations", "Simulations")], ["allures.html", t("suivi.allures", "Mes allures")], ["mes-temps.html", t("suivi.courses", "Courses officielles")]];
const titre = document.querySelector("h1");
if (parcoursTermine && titre !== null && (pageActuelle === "suivi.html" || pageActuelle === "mes-temps.html" || pageActuelle === "allures.html")) {
  let html = '<div class="sous-onglets">';
  for (const [adresse, texte] of pagesSuivi) {
    html += '<a href="' + adresse + '"' + (adresse === pageActuelle ? ' class="actif"' : "") + ">" + texte + "</a>";
  }
  titre.insertAdjacentHTML("afterend", html + "</div>");
}

// 4. Les étapes du parcours de départ (avant d'avoir fini)
const etapesParcours = {
  "format.html": [1, t("parcours.format", "Mon format")],
  "questionnaire.html": [2, t("parcours.niveau", "Mon niveau")],
  "resultat.html": [2, t("parcours.niveau", "Mon niveau")],
  "categorie.html": [3, t("parcours.categorie", "Ma catégorie")],
  "poids.html": [4, t("parcours.charges", "Mes charges")],
  "materiels.html": [5, t("parcours.materiel", "Mon matériel")],
  "parties.html": [6, t("parcours.parties", "Mes parties")]
};
if (!parcoursTermine && titre !== null && etapesParcours[pageActuelle] !== undefined) {
  const [numero, nom] = etapesParcours[pageActuelle];
  // En relais, une étape de plus : « Mes parties »
  const totalEtapes = localStorage.getItem("format") === "relais" ? 6 : 5;
  titre.insertAdjacentHTML("beforebegin",
    '<div class="etapes-parcours"><p>' + t("parcours.etape", "Étape {numero} sur {total} · {nom}", { numero: numero, total: totalEtapes, nom: nom }) + "</p>" +
    '<div class="barre"><div style="width: ' + Math.round(numero / totalEtapes * 100) + '%"></div></div></div>');
}

// 5. Le lien « Retour » sur les pages rangées dans « Plus »
const pagesAvecRetour = {
  "toutes-charges.html": "plus.html", "regles.html": "plus.html", "plan.html": "plus.html",
  "categorie.html": "plus.html", "poids.html": "plus.html", "materiels.html": "plus.html",
  "questionnaire.html": "plus.html", "resultat.html": "plus.html", "repartiteur.html": "plan.html", "parties.html": "plus.html", "relais.html": "plus.html", "a-propos.html": "plus.html", "mentions-legales.html": "plus.html", "confidentialite.html": "plus.html", "minuteur.html": "planning.html", "semaine-course.html": "mon-parcours.html"
};
if (titre !== null && pagesAvecRetour[pageActuelle] !== undefined) {
  if (parcoursTermine) {
    titre.insertAdjacentHTML("beforebegin", '<a href="' + pagesAvecRetour[pageActuelle] + '" class="retour">' + t("commun.retour", "‹ Retour") + '</a>');
  } else if (["toutes-charges.html", "regles.html", "a-propos.html", "mentions-legales.html", "confidentialite.html"].includes(pageActuelle)) {
    // Pendant le parcours de départ, on revient simplement à la page précédente
    titre.insertAdjacentHTML("beforebegin", '<a href="#" class="retour" onclick="history.back(); return false;">' + t("commun.retour", "‹ Retour") + '</a>');
  }
}

// 6. Le choix du thème, sur la page « Plus »
const menuTheme = document.getElementById("theme-choix");
if (menuTheme !== null) {
  menuTheme.value = themeChoisi || "auto";
  menuTheme.addEventListener("change", function () {
    if (menuTheme.value === "auto") {
      localStorage.removeItem("theme");
      delete document.documentElement.dataset.theme;
    } else {
      localStorage.setItem("theme", menuTheme.value);
      document.documentElement.dataset.theme = menuTheme.value;
    }
  });
}

// 6 bis. Le choix de la langue, sur la page « Plus »
const menuLangue = document.getElementById("langue-choix");
if (menuLangue !== null) {
  menuLangue.value = langue;
  menuLangue.addEventListener("change", function () {
    localStorage.setItem("langue", menuLangue.value);
    location.reload();
  });
}

// L'application installable : on lance le service worker (seulement sur un vrai site, pas en ouvrant le fichier)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("../sw.js");
}

// 6 ter. Installer l'application, depuis la page « Plus »
const zoneInstaller = document.getElementById("installer-zone");
if (zoneInstaller !== null) {
  const boutonInstaller = document.getElementById("installer");
  const texteInstaller = document.getElementById("installer-texte");
  const dejaInstallee = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const surIphone = /iphone|ipad|ipod/i.test(navigator.userAgent);

  if (dejaInstallee) {
    texteInstaller.textContent = t("installer.dejaFait", "L'application est installée sur ton appareil.");
  } else if (surIphone) {
    texteInstaller.textContent = t("installer.iphone", "Sur iPhone : dans Safari, touche le bouton Partager, puis « Sur l'écran d'accueil ».");
  } else {
    texteInstaller.textContent = t("installer.autre", "Ouvre le menu de ton navigateur, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».");
  }

  // Sur Android et sur ordinateur (Chrome, Edge…), le navigateur propose lui-même l'installation
  let invitation = null;
  window.addEventListener("beforeinstallprompt", function (evenement) {
    evenement.preventDefault();
    invitation = evenement;
    boutonInstaller.hidden = false;
    texteInstaller.textContent = t("installer.bouton", "Ajoute l'application sur ton écran d'accueil : elle s'ouvre en plein écran et marche même sans réseau.");
  });
  boutonInstaller.addEventListener("click", function () {
    if (invitation === null) return;
    invitation.prompt();
    invitation = null;
    boutonInstaller.hidden = true;
  });
}

// 6 quater. Mettre en avant ce qui concerne mon format et ma catégorie
const monFormat = localStorage.getItem("format");
// Les règles : la partie équipe ouverte pour un duo ou un relais, sinon le format de la course
const reglesEquipe = document.getElementById("regles-equipe");
if (reglesEquipe !== null && monFormat !== null) {
  let aOuvrir = document.getElementById("regles-format");
  if (monFormat === "duo" || monFormat === "relais") aOuvrir = reglesEquipe;
  if (monFormat === "adaptive") aOuvrir = document.getElementById("regles-adaptive");
  aOuvrir.open = true;
  aOuvrir.querySelector("summary").insertAdjacentHTML("beforeend", ' <span class="badge">' + t("format.pourToi", "Pour toi") + "</span>");
}
// Toutes les charges : la colonne de ma catégorie en couleur
const tableCharges = document.getElementById("toutes-charges");
const maColonne = colonneParCategorie[monFormat + "-" + localStorage.getItem("division")];
// Relais Mixte : les deux colonnes, femmes (léger) et hommes (moyen)
if (tableCharges !== null && monFormat === "relais" && localStorage.getItem("division") === "Mixte") {
  for (const numeroColonne of [1, 2]) {
    for (const ligne of tableCharges.rows) ligne.cells[numeroColonne].classList.add("ma-colonne");
    tableCharges.rows[0].cells[numeroColonne].insertAdjacentHTML("beforeend", "<br><small>" + (numeroColonne === 1 ? t("charges.pourFemmes", "pour les femmes") : t("charges.pourHommes", "pour les hommes")) + "</small>");
  }
}
if (tableCharges !== null && maColonne !== undefined) {
  const numeroColonne = { leger: 1, moyen: 2, lourd: 3 }[maColonne];
  for (const ligne of tableCharges.rows) {
    ligne.cells[numeroColonne].classList.add("ma-colonne");
  }
  tableCharges.rows[0].cells[numeroColonne].insertAdjacentHTML("beforeend", "<br><small>" + t("format.taCategorie", "ta catégorie") + "</small>");
}

// 7. Cacher ce qui est réservé aux duos, et ce qui est réservé aux relais
if (localStorage.getItem("format") !== "duo") {
  for (const element of document.querySelectorAll("[data-duo]")) {
    element.hidden = true;
  }
}
if (localStorage.getItem("format") !== "relais") {
  for (const element of document.querySelectorAll("[data-relais]")) {
    element.hidden = true;
  }
}

// 8. Le nom de l'application dans l'onglet du navigateur : « Planning · Tomyris »
if (!document.title.includes("Tomyris")) {
  document.title = document.title + " · Tomyris";
}

// ===== Les mentions légales et la confidentialité, en bas de chaque page =====
const piedDePage = document.querySelector("footer");
if (piedDePage !== null) {
  piedDePage.insertAdjacentHTML("beforeend", '<p class="liens-legaux"><a href="mentions-legales.html">' + t("legal.titre", "Mentions légales") +
    '</a> · <a href="confidentialite.html">' + t("confid.titreCourt", "Confidentialité") + "</a></p>");
}
