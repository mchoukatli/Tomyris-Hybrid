// ===== Le matériel : les choix de « Mon matériel » et l'exercice qui va avec =====
// Enregistré dans localStorage "materiel" : { ski: "officiel", push: ["presse", "barre"], row: "aucune"… }
// Une liste = plusieurs remplaçants possibles : ils changent d'une semaine à l'autre.
// Pour ajouter un choix : une ligne [code, nom du matériel, exercice, dose, test du répartiteur]
const stationsMateriel = {
  ski: {
    nom: "SkiErg",
    question: t("opt.ski.q", "As-tu accès à un SkiErg ?"),
    officiel: ["SkiErg", "250 m", t("opt.ski.test", "250 m de SkiErg")],
    choix: [
      ["rameur", t("opt.ski.rameur", "Rameur"), t("opt.ski.rameur.ex", "Rameur (à la place du SkiErg)"), "250 m", t("opt.ski.rameur.test", "250 m de rameur")],
      ["airbike", t("opt.ski.airbike", "Air bike (vélo à bras)"), t("opt.ski.airbike.ex", "Air bike, en tirant fort avec les bras"), "1 minute", t("opt.ski.airbike.test", "1 km d'air bike")],
      ["poulie", t("opt.ski.poulie", "Poulie haute"), t("opt.ski.poulie.ex", "Tirage bras tendus à la poulie haute"), t("dose.20", "20 répétitions"), t("opt.ski.poulie.test", "30 tirages bras tendus à la poulie")],
      ["elastique", t("opt.ski.elastique", "Élastique"), t("opt.ski.elastique.ex", "Tirage bras tendus avec un élastique"), t("dose.20", "20 répétitions"), t("opt.ski.elastique.test", "30 tirages bras tendus à l'élastique")],
      ["slam", t("opt.ski.slam", "Balle lestée à lancer au sol (slam ball)"), t("opt.ski.slam.ex", "Slams (balle lancée au sol)"), t("dose.15", "15 répétitions"), t("opt.ski.slam.test", "20 slams")],
      ["elliptique", t("opt.ski.elliptique", "Vélo elliptique"), t("opt.ski.elliptique.ex", "Vélo elliptique, en tirant avec les bras"), "1 minute", t("opt.ski.elliptique.test", "300 m de vélo elliptique")],
      ["corde", t("opt.ski.corde", "Corde à sauter"), t("opt.ski.corde.ex", "Corde à sauter"), "1 minute", t("opt.ski.corde.test", "100 sauts à la corde")]
    ],
    aucune: ["Burpees", t("dose.15", "15 répétitions")]
  },
  push: {
    nom: "Sled push",
    question: t("opt.push.q", "As-tu accès à un sled pour pousser ?"),
    officiel: ["Sled push", t("dose.12_5", "2 × 12,5 m"), t("opt.push.test", "10 m de sled push")],
    choix: [
      ["presse", t("opt.push.presse", "Presse à cuisses"), t("opt.push.presse.ex", "Presse à cuisses"), t("dose.12x2", "2 × 12 répétitions"), t("opt.push.presse.test", "20 répétitions à la presse à cuisses")],
      ["tapis", t("opt.push.tapis", "Tapis de course éteint, à pousser"), t("opt.push.tapis.ex", "Pousser le tapis de course éteint"), t("dose.30s2", "2 × 30 secondes"), t("opt.push.tapis.test", "50 m de tapis éteint poussé")],
      ["disque", t("opt.push.disque", "Disque à pousser au sol"), t("opt.push.disque.ex", "Pousser un disque au sol, mains dessus"), t("dose.12_5", "2 × 12,5 m"), t("opt.push.disque.test", "10 m de disque poussé au sol")],
      ["barre", t("opt.push.barre", "Barre et disques"), t("opt.push.barre.ex", "Squat avec barre"), t("dose.12x2", "2 × 12 répétitions"), t("opt.push.barre.test", "20 squats avec barre")],
      ["haltere", t("opt.push.haltere", "Haltères ou kettlebells"), t("opt.push.haltere.ex", "Goblet squat, lourd"), t("dose.12x2", "2 × 12 répétitions"), "20 goblet squats"],
      ["elastique", t("opt.push.elastique", "Élastique épais"), t("opt.push.elastique.ex", "Marche en poussée contre un élastique"), t("dose.12_5", "2 × 12,5 m"), t("opt.push.elastique.test", "10 m de marche contre un élastique")]
    ],
    aucune: [t("opt.push.aucune.ex", "Squats sautés"), t("dose.15", "15 répétitions")]
  },
  pull: {
    nom: "Sled pull",
    question: t("opt.pull.q", "As-tu accès à un sled et une corde pour tirer ?"),
    officiel: ["Sled pull", t("dose.12_5", "2 × 12,5 m"), t("opt.pull.test", "10 m de sled pull")],
    choix: [
      ["tirage", t("opt.pull.tirage", "Tirage horizontal (machine ou poulie)"), t("opt.pull.tirage.ex", "Tirage horizontal"), t("dose.12x2", "2 × 12 répétitions"), t("opt.pull.tirage.test", "20 répétitions de tirage horizontal")],
      ["haltere", t("opt.pull.haltere", "Haltères ou kettlebells"), t("opt.pull.haltere.ex", "Rowing avec haltères, buste penché"), t("dose.12x2", "2 × 12 répétitions"), t("opt.pull.haltere.test", "20 rowings avec haltères")],
      ["barre", t("opt.pull.barre", "Barre et disques"), t("opt.pull.barre.ex", "Rowing avec barre"), t("dose.12x2", "2 × 12 répétitions"), t("opt.pull.barre.test", "20 rowings avec barre")],
      ["corde", t("opt.pull.corde", "Corde et charge à tirer au sol"), t("opt.pull.corde.ex", "Tirer une charge au sol avec une corde"), t("dose.12_5", "2 × 12,5 m"), t("opt.pull.corde.test", "10 m de charge tirée à la corde")],
      ["barrefixe", t("opt.pull.barrefixe", "Barre de traction, anneaux ou sangles"), t("opt.pull.barrefixe.ex", "Tirage du corps, talons au sol"), t("dose.10x2", "2 × 10 répétitions"), t("opt.pull.barrefixe.test", "15 tirages du corps, talons au sol")],
      ["elastique", t("opt.pull.elastique", "Élastique"), t("opt.pull.elastique.ex", "Tirage avec un élastique"), t("dose.12x2", "2 × 12 répétitions"), t("opt.pull.elastique.test", "30 tirages à l'élastique")]
    ],
    aucune: [t("opt.pull.aucune.ex", "Gainage planche"), t("dose.45s", "45 secondes")]
  },
  row: {
    nom: t("opt.row.nom", "Rameur"),
    question: t("opt.row.q", "As-tu accès à un rameur ?"),
    officiel: [t("opt.row.ex", "Rameur"), "250 m", t("opt.row.test", "250 m de rameur")],
    choix: [
      ["ski", "SkiErg", t("opt.row.ski.ex", "SkiErg (à la place du rameur)"), "250 m", t("opt.row.ski.test", "250 m de SkiErg")],
      ["velo", t("opt.row.velo", "Vélo"), t("opt.row.velo.ex", "Vélo"), "1 minute", t("opt.row.velo.test", "500 m de vélo")],
      ["airbike", t("opt.row.airbike", "Air bike (vélo à bras)"), "Air bike", "1 minute", t("opt.row.airbike.test", "1 km d'air bike")],
      ["elliptique", t("opt.row.elliptique", "Vélo elliptique"), t("opt.row.elliptique.ex", "Vélo elliptique, résistance forte"), "1 minute", t("opt.row.elliptique.test", "300 m de vélo elliptique")],
      ["kettlebell", "Kettlebell", "Kettlebell swings", t("dose.20", "20 répétitions"), "30 kettlebell swings"],
      ["corde", t("opt.row.corde", "Corde à sauter"), t("opt.row.corde.ex", "Corde à sauter"), "1 minute", t("opt.row.corde.test", "100 sauts à la corde")]
    ],
    aucune: [t("opt.row.aucune.ex", "Montées de genoux"), "1 minute"]
  },
  farmer: {
    nom: "Farmers carry",
    question: t("opt.farmer.q", "As-tu accès à deux kettlebells lourdes ?"),
    officiel: ["Farmer carry (kettlebells)", "50 m", t("opt.farmer.test", "50 m avec kettlebells")],
    choix: [
      ["haltere", t("opt.farmer.haltere", "Haltères"), t("opt.farmer.haltere.ex", "Farmer carry (haltères)"), "50 m", t("opt.farmer.haltere.test", "50 m avec haltères")],
      ["trapbar", t("opt.farmer.trapbar", "Barre hexagonale (trap bar)"), t("opt.farmer.trapbar.ex", "Farmer carry (barre hexagonale)"), "50 m", t("opt.farmer.trapbar.test", "50 m avec une barre hexagonale")],
      ["disque", t("opt.farmer.disque", "Disques"), t("opt.farmer.disque.ex", "Farmer carry (un disque dans chaque main)"), "50 m", t("opt.farmer.disque.test", "50 m avec des disques")],
      ["bidon", t("opt.farmer.bidon", "Bidons d'eau"), t("opt.farmer.bidon.ex", "Farmer carry (bidons)"), "50 m", t("opt.farmer.bidon.test", "50 m avec des bidons")],
      ["sac", t("opt.farmer.sac", "Sacs lestés"), t("opt.farmer.sac.ex", "Farmer carry (sacs lestés)"), "50 m", t("opt.farmer.sac.test", "50 m avec des sacs lestés")]
    ],
    aucune: [t("opt.farmer.aucune.ex", "Chaise contre un mur"), t("dose.45s", "45 secondes")]
  },
  fente: {
    nom: t("opt.fente.nom", "Fentes sandbag"),
    question: t("opt.fente.q", "As-tu accès à un sandbag ?"),
    officiel: [t("opt.fente.ex", "Fentes avec sandbag"), "20 m", t("opt.fente.test", "20 m de fentes avec sandbag")],
    choix: [
      ["haltere", t("opt.fente.haltere", "Haltères"), t("opt.fente.haltere.ex", "Fentes avec haltères"), "20 m", t("opt.fente.haltere.test", "20 m de fentes avec haltères")],
      ["kettlebell", "Kettlebells", t("opt.fente.kettlebell.ex", "Fentes avec kettlebells"), "20 m", t("opt.fente.kettlebell.test", "20 m de fentes avec kettlebells")],
      ["barre", t("opt.fente.barre", "Barre et disques"), t("opt.fente.barre.ex", "Fentes avec barre sur le dos"), "20 m", t("opt.fente.barre.test", "20 m de fentes avec barre")],
      ["disque", t("opt.fente.disque", "Disque"), t("opt.fente.disque.ex", "Fentes avec un disque"), "20 m", t("opt.fente.disque.test", "20 m de fentes avec un disque")],
      ["gilet", t("opt.fente.gilet", "Gilet lesté"), t("opt.fente.gilet.ex", "Fentes avec gilet lesté"), "20 m", t("opt.fente.gilet.test", "20 m de fentes avec un gilet lesté")],
      ["sac", t("opt.fente.sac", "Sac à dos lesté"), t("opt.fente.sac.ex", "Fentes avec sac à dos lesté"), "20 m", t("opt.fente.sac.test", "20 m de fentes avec un sac à dos lesté")]
    ],
    aucune: [t("opt.fente.aucune.ex", "Fentes au poids du corps"), "20 m"]
  },
  ball: {
    nom: "Wall balls",
    question: t("opt.ball.q", "As-tu accès à une wall ball et à un mur ?"),
    officiel: ["Wall balls", t("dose.15", "15 répétitions"), "20 wall balls"],
    choix: [
      ["thruster", t("opt.ball.thruster", "Haltères"), t("opt.ball.thruster.ex", "Thrusters avec haltères"), t("dose.12", "12 répétitions"), t("opt.ball.thruster.test", "20 thrusters avec haltères")],
      ["kettlebell", "Kettlebell", t("opt.ball.kettlebell.ex", "Thrusters avec une kettlebell"), t("dose.12", "12 répétitions"), t("opt.ball.kettlebell.test", "20 thrusters avec une kettlebell")],
      ["barre", t("opt.ball.barre", "Barre et disques"), t("opt.ball.barre.ex", "Thrusters avec barre"), t("dose.12", "12 répétitions"), t("opt.ball.barre.test", "20 thrusters avec barre")],
      ["ballon", t("opt.ball.ballon", "Medecine-ball, sans mur"), t("opt.ball.ballon.ex", "Squat puis lancer du medecine-ball vers le haut"), t("dose.15", "15 répétitions"), t("opt.ball.ballon.test", "20 squats avec lancer vers le haut")],
      ["disque", t("opt.ball.disque", "Disque"), t("opt.ball.disque.ex", "Squat puis disque poussé au-dessus de la tête"), t("dose.15", "15 répétitions"), t("opt.ball.disque.test", "20 squats avec disque poussé en l'air")],
      ["elastique", t("opt.ball.elastique", "Élastique"), t("opt.ball.elastique.ex", "Thrusters avec un élastique"), t("dose.15", "15 répétitions"), t("opt.ball.elastique.test", "20 thrusters avec un élastique")],
      ["squat", t("opt.ball.squat", "Squats sautés (sans matériel)"), t("opt.ball.squat.ex", "Squats sautés"), t("dose.15", "15 répétitions"), t("opt.ball.squat.test", "20 squats sautés")]
    ],
    aucune: [t("opt.ball.aucune.ex", "Squats au poids du corps"), t("dose.20", "20 répétitions")]
  }
};

// Pour la musculation : ce que j'ai si je n'ai pas de salle complète
const materielMuscu = [
  ["haltere", t("optMuscu.haltere", "Haltères ou kettlebells")],
  ["barre", t("optMuscu.barre", "Barre, disques et rack")],
  ["banc", t("optMuscu.banc", "Banc")],
  ["traction", t("optMuscu.traction", "Barre de traction")],
  ["poulie", t("optMuscu.poulie", "Poulies")],
  ["machine", t("optMuscu.machine", "Machines (presse à cuisses, leg curl…)")],
  ["elastique", t("optMuscu.elastique", "Élastiques")]
];

// Ce que j'ai choisi pour une station (ou pour "muscu") : "officiel", "aucune", ou la liste des remplaçants
function choixMateriel(id) {
  const materiel = JSON.parse(localStorage.getItem("materiel")) || {};
  const choix = materiel[id] === undefined ? "officiel" : materiel[id];
  if (choix === "officiel" || choix === "aucune") return choix;
  return [].concat(choix);   // avant la v12, un seul remplaçant était enregistré, sans liste
}

// L'exercice d'une station : [nom, dose]. Avec plusieurs remplaçants, « rang » dit lequel prendre.
function exerciceMateriel(id, choix, rang) {
  const station = stationsMateriel[id];
  if (choix === "officiel") return station.officiel;
  if (choix === "aucune") return station.aucune;
  const possibles = station.choix.filter(function (c) { return choix.includes(c[0]); });
  if (possibles.length === 0) return station.aucune;
  const retenu = possibles[rang % possibles.length];
  return [retenu[2], retenu[3]];
}
