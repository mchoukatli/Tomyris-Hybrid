// ===== Les parties du corps et leurs exercices =====
// Pour ajouter un exercice : écris son nom dans la bonne liste. Il peut être dans plusieurs parties.
const parties = [
  {
    code: "pecs",
    nom: "Pectoraux",
    exercices: [
      "Développé couché",
      "Développé couché avec haltères",
      "Développé incliné avec haltères",
      "Développé incliné à la barre",
      "Machine à développer",
      "Écartés à la poulie",
      "Pec deck",
      "Pompes",
      "Dips"
    ]
  },
  {
    code: "dos",
    nom: "Dos",
    exercices: [
      "Tractions",
      "Tirage vertical",
      "Tirage horizontal",
      "Rowing haltère",
      "Rowing barre",
      "Rowing machine",
      "Pull-over à la poulie",
      "Soulevé de terre",
      "Extensions du dos au banc"
    ]
  },
  {
    code: "epaules",
    nom: "Épaules",
    exercices: [
      "Développé militaire",
      "Développé épaules avec haltères",
      "Développé épaules à la machine",
      "Élévations latérales",
      "Élévations latérales à la poulie",
      "Élévations frontales",
      "Oiseau avec haltères",
      "Face pull"
    ]
  },
  {
    code: "biceps",
    nom: "Biceps",
    exercices: [
      "Curl biceps",
      "Curl à la barre",
      "Curl marteau",
      "Curl incliné",
      "Curl au pupitre",
      "Curl à la poulie"
    ]
  },
  {
    code: "triceps",
    nom: "Triceps",
    exercices: [
      "Triceps à la poulie",
      "Extension triceps au-dessus de la tête",
      "Barre au front",
      "Développé couché prise serrée",
      "Dips",
      "Kickback triceps"
    ]
  },
  {
    code: "quadriceps",
    nom: "Quadriceps",
    exercices: [
      "Squat",
      "Squat avant",
      "Goblet squat",
      "Presse à cuisses",
      "Hack squat",
      "Leg extension",
      "Fentes marchées avec haltères",
      "Fentes bulgares",
      "Montées sur banc"
    ]
  },
  {
    code: "ischios",
    nom: "Ischio-jambiers",
    exercices: [
      "Soulevé de terre roumain",
      "Soulevé de terre jambes tendues",
      "Leg curl",
      "Leg curl assis",
      "Good morning",
      "Soulevé de terre"
    ]
  },
  {
    code: "fessiers",
    nom: "Fessiers",
    exercices: [
      "Hip thrust",
      "Pont fessier",
      "Fentes bulgares",
      "Fentes arrière",
      "Abduction à la machine",
      "Kickback à la poulie",
      "Soulevé de terre roumain"
    ]
  },
  {
    code: "mollets",
    nom: "Mollets",
    exercices: [
      "Mollets",
      "Mollets assis",
      "Mollets à la presse"
    ]
  },
  {
    code: "abdos",
    nom: "Abdos",
    exercices: [
      "Crunch",
      "Crunch à la poulie",
      "Relevés de jambes",
      "Gainage",
      "Gainage latéral",
      "Russian twist",
      "Roue abdominale"
    ]
  }
];

// Les exercices que j'ai ajoutés moi-même : { "nom": "code de la partie du corps" }
const mesExercices = lire("lift-exercices", {});

function exercicesDe(partie) {
  const miens = Object.keys(mesExercices).filter(function (nom) { return mesExercices[nom] === partie.code; });
  return partie.exercices.concat(miens);
}

function nomPartie(partie) {
  return t("partie." + partie.code, partie.nom);
}
