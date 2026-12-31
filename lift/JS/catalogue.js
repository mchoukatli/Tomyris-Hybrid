// ===== Les parties du corps et leurs exercices =====
// Pour ajouter un exercice : écris son nom dans la bonne liste. Il peut être dans plusieurs parties.
// « Jambes » est rangée en groupes, pour s'y retrouver dans la roulette.
const parties = [
  {
    code: "pecs",
    nom: "Pectoraux",
    exercices: [
      "Développé couché",
      "Développé couché avec haltères",
      "Développé incliné à la barre",
      "Développé incliné avec haltères",
      "Développé décliné à la barre",
      "Développé décliné avec haltères",
      "Développé couché à la Smith machine",
      "Développé incliné à la Smith machine",
      "Machine à développer",
      "Machine à développer inclinée",
      "Développé au sol avec haltères",
      "Développé haltères serrés",
      "Développé debout à la poulie",
      "Écartés avec haltères",
      "Écartés inclinés avec haltères",
      "Écartés à la poulie",
      "Écartés à la poulie basse",
      "Écartés à la poulie haute",
      "Pec deck",
      "Pull-over avec haltère",
      "Pompes",
      "Pompes inclinées, mains surélevées",
      "Pompes déclinées, pieds surélevés",
      "Pompes lestées",
      "Dips",
      "Dips assistés à la machine"
    ]
  },
  {
    code: "dos",
    nom: "Dos",
    exercices: [
      "Tractions",
      "Tractions prise supination",
      "Tractions prise neutre",
      "Tractions assistées à la machine",
      "Tractions assistées avec élastique",
      "Tractions lestées",
      "Tirage vertical",
      "Tirage vertical prise serrée",
      "Tirage vertical prise neutre",
      "Tirage vertical à un bras",
      "Tirage horizontal",
      "Tirage horizontal prise large",
      "Tirage horizontal à un bras",
      "Rowing haltère",
      "Rowing barre",
      "Rowing barre prise supination",
      "Rowing Pendlay",
      "Rowing T-bar",
      "Rowing machine",
      "Rowing sur banc incliné avec haltères",
      "Rowing inversé",
      "Rowing au landmine",
      "Pull-over à la poulie",
      "Shrugs avec haltères",
      "Shrugs à la barre",
      "Extensions du dos au banc",
      "Superman"
    ]
  },
  {
    code: "epaules",
    nom: "Épaules",
    exercices: [
      "Développé militaire",
      "Développé militaire assis",
      "Développé épaules avec haltères",
      "Développé Arnold",
      "Développé épaules à la machine",
      "Développé épaules à la Smith machine",
      "Développé à un bras au landmine",
      "Développé à un bras avec kettlebell",
      "Push press",
      "Élévations latérales",
      "Élévations latérales à la poulie",
      "Élévations latérales à la machine",
      "Élévations latérales assis",
      "Élévations frontales",
      "Élévations frontales avec un disque",
      "Élévations frontales à la poulie",
      "Oiseau avec haltères",
      "Oiseau à la machine",
      "Oiseau à la poulie",
      "Face pull",
      "Rowing menton",
      "Rotations externes à la poulie",
      "Pike push-ups"
    ]
  },
  {
    code: "biceps",
    nom: "Biceps",
    exercices: [
      "Curl biceps",
      "Curl alterné avec haltères",
      "Curl à la barre",
      "Curl à la barre EZ",
      "Curl marteau",
      "Curl marteau à la corde",
      "Curl incliné",
      "Curl concentré",
      "Curl au pupitre",
      "Curl au pupitre à la machine",
      "Curl araignée",
      "Curl à la poulie",
      "Curl à un bras à la poulie",
      "Curl inversé",
      "Curl Zottman",
      "Curl 21",
      "Curl avec élastique"
    ]
  },
  {
    code: "triceps",
    nom: "Triceps",
    exercices: [
      "Triceps à la poulie",
      "Triceps à la corde",
      "Triceps à un bras à la poulie",
      "Extension triceps au-dessus de la tête",
      "Extension triceps à la poulie au-dessus de la tête",
      "Extension triceps à un bras avec haltère",
      "Barre au front",
      "Barre au front avec haltères",
      "Développé couché prise serrée",
      "Dips",
      "Dips sur un banc",
      "Triceps à la machine",
      "Kickback triceps",
      "Kickback triceps à la poulie",
      "Pompes prise serrée"
    ]
  },
  {
    code: "jambes",
    nom: "Jambes",
    groupes: [
      {
        code: "quadriceps",
        nom: "Avant des cuisses",
        exercices: [
          "Squat",
          "Squat avant",
          "Goblet squat",
          "Squat à la Smith machine",
          "Squat à la barre hexagonale",
          "Squat sumo avec haltère",
          "Squat sur une boîte",
          "Squat avec élastique",
          "Squat ceinture",
          "Sissy squat",
          "Pistol squat",
          "Pendulum squat",
          "Hack squat",
          "Presse à cuisses",
          "Presse à cuisses à une jambe",
          "Leg extension",
          "Leg extension à une jambe",
          "Fentes marchées avec haltères",
          "Fentes avant",
          "Fentes à la Smith machine",
          "Montées sur banc",
          "Chaise contre un mur"
        ]
      },
      {
        code: "ischios",
        nom: "Arrière des cuisses",
        exercices: [
          "Soulevé de terre roumain",
          "Soulevé de terre roumain avec haltères",
          "Soulevé de terre roumain à une jambe",
          "Soulevé de terre jambes tendues",
          "Leg curl",
          "Leg curl assis",
          "Leg curl debout à une jambe",
          "Leg curl avec un ballon",
          "Nordic curl",
          "Glute ham raise",
          "Good morning"
        ]
      },
      {
        code: "fessiers",
        nom: "Fessiers",
        exercices: [
          "Hip thrust",
          "Hip thrust à la machine",
          "Hip thrust à une jambe",
          "Pont fessier",
          "Pont fessier à une jambe",
          "Fentes bulgares",
          "Fentes arrière",
          "Fentes croisées",
          "Fentes latérales",
          "Kickback à la poulie",
          "Kickback à la machine",
          "Pull-through à la poulie",
          "Pas latéraux avec élastique",
          "Presse à cuisses, pieds hauts"
        ]
      },
      {
        code: "cotes",
        nom: "Intérieur et extérieur des cuisses",
        exercices: [
          "Adduction à la machine",
          "Adduction à la poulie",
          "Abduction à la machine",
          "Abduction à la poulie"
        ]
      },
      {
        code: "mollets",
        nom: "Mollets",
        exercices: [
          "Mollets",
          "Mollets debout à la machine",
          "Mollets assis",
          "Mollets à la presse",
          "Mollets à une jambe",
          "Mollets avec haltères",
          "Mollets à la Smith machine",
          "Relevés de pointes (tibial antérieur)"
        ]
      }
    ]
  },
  {
    code: "abdos",
    nom: "Abdos",
    exercices: [
      "Crunch",
      "Crunch à la poulie",
      "Crunch à la machine",
      "Crunch inversé",
      "Crunch sur ballon",
      "Crunch vélo",
      "Relevés de buste",
      "Relevés de jambes",
      "Relevés de jambes à la barre",
      "Relevés de genoux à la chaise romaine",
      "Gainage",
      "Gainage latéral",
      "Gainage lesté",
      "Gainage creux (hollow hold)",
      "Dead bug",
      "Bird dog",
      "Mountain climbers",
      "Russian twist",
      "Rotations à la poulie (woodchopper)",
      "Pallof press",
      "Roue abdominale",
      "V-ups"
    ]
  },
  {
    code: "avantbras",
    nom: "Avant-bras",
    exercices: [
      "Curl des poignets",
      "Extension des poignets",
      "Farmer carry",
      "Suspension à la barre",
      "Pince avec disques",
      "Rouleau à poignets"
    ]
  },
  {
    code: "complet",
    nom: "Corps entier",
    exercices: [
      "Soulevé de terre",
      "Soulevé de terre sumo",
      "Soulevé de terre à la barre hexagonale",
      "Rack pull",
      "Kettlebell swing",
      "Thrusters",
      "Épaulé",
      "Épaulé-jeté",
      "Arraché",
      "Arraché avec haltère",
      "Arraché avec kettlebell",
      "Turkish get-up",
      "Clean et press avec haltères",
      "Man makers",
      "Wall balls",
      "Slams avec balle lestée",
      "Burpees",
      "Burpee broad jumps",
      "Sled push",
      "Sled pull",
      "Fentes avec sandbag",
      "Box jumps",
      "Battle ropes"
    ]
  }
];

// Une partie rangée en groupes a aussi la liste complète de ses exercices
for (const partie of parties) {
  if (partie.groupes !== undefined) partie.exercices = partie.groupes.flatMap(function (groupe) { return groupe.exercices; });
}

// Avant la v3, les jambes étaient coupées en quatre parties
function codeActuel(code) {
  return ["quadriceps", "ischios", "fessiers", "mollets"].includes(code) ? "jambes" : code;
}

// Les exercices que j'ai ajoutés moi-même : { "nom": "code de la partie du corps" }
const mesExercices = lire("lift-exercices", {});

function mesExercicesDe(partie) {
  return Object.keys(mesExercices).filter(function (nom) { return codeActuel(mesExercices[nom]) === partie.code; });
}

function exercicesDe(partie) {
  return partie.exercices.concat(mesExercicesDe(partie));
}

// La première partie du corps où se trouve un exercice
function partieDe(nom) {
  return parties.find(function (partie) { return exercicesDe(partie).includes(nom); });
}

// Les exercices qu'on compte plutôt en secondes : « Temps » est choisi tout seul (on peut changer)
const exercicesEnTemps = ["Gainage", "Gainage latéral", "Gainage lesté", "Gainage creux (hollow hold)", "Chaise contre un mur",
  "Suspension à la barre", "Pince avec disques", "Battle ropes", "Farmer carry", "Mountain climbers"];

// Le menu « Compter en » : il change le titre et la valeur de la case d'à côté
// ids : { exercice (facultatif), compte, reps, titre }
function brancherCompte(ids) {
  const compte = document.getElementById(ids.compte);
  const reps = document.getElementById(ids.reps);
  function changer(unite) {
    if (compte.value !== unite) compte.value = unite;
    document.getElementById(ids.titre).textContent = unite === "temps" ? t("creer.temps", "Temps visé (secondes)") : t("creer.reps", "Répétitions visées");
    if (unite === "temps" && reps.value === "8-10") reps.value = "30-45";
    if (unite === "reps" && reps.value === "30-45") reps.value = "8-10";
  }
  compte.addEventListener("change", function () { changer(compte.value); });
  return changer;
}

function nomPartie(partie) {
  return t("partie." + partie.code, partie.nom);
}

// Les titres de la roulette : [titre, exercices]
function rubriquesDe(partie) {
  if (partie.groupes === undefined) return [[nomPartie(partie), exercicesDe(partie)]];
  return partie.groupes.map(function (groupe) {
    return [nomPartie(partie) + " · " + t("groupe." + groupe.code, groupe.nom), groupe.exercices];
  }).concat([[nomPartie(partie) + " · " + t("creer.sansPartie", "Mes exercices"), mesExercicesDe(partie)]]);
}
