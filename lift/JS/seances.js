// ===== Les modèles de séances =====
// Ils ne sont pas sur l'accueil : on peut partir de l'un d'eux sur la page « Créer ma séance », puis tout changer
// Chaque exercice : son nom, le nombre de séries prévues et les répétitions visées
// En plus, si besoin : unite: "temps" (reps est alors en secondes) et autres: [les remplaçants possibles, « squat ou presse »]
const modeles = [
  {
    code: "push",
    nom: "Push",
    exercices: [
      { nom: "Développé couché", series: 4, reps: "8-10" },
      { nom: "Développé militaire", series: 3, reps: "8-10" },
      { nom: "Développé incliné avec haltères", series: 3, reps: "10-12" },
      { nom: "Élévations latérales", series: 3, reps: "12-15" },
      { nom: "Triceps à la poulie", series: 3, reps: "12-15" }
    ]
  },
  {
    code: "pull",
    nom: "Pull",
    exercices: [
      { nom: "Tirage vertical", autres: ["Tractions"], series: 4, reps: "8-10" },
      { nom: "Rowing haltère", series: 3, reps: "10 par bras" },
      { nom: "Tirage horizontal", series: 3, reps: "10-12" },
      { nom: "Face pull", series: 3, reps: "15" },
      { nom: "Curl biceps", series: 3, reps: "10-12" }
    ]
  },
  {
    code: "jambes",
    nom: "Jambes",
    exercices: [
      { nom: "Squat", autres: ["Presse à cuisses"], series: 4, reps: "8-10" },
      { nom: "Fentes marchées avec haltères", series: 3, reps: "10 par jambe" },
      { nom: "Leg extension", series: 3, reps: "12-15" },
      { nom: "Mollets", series: 3, reps: "12-15" }
    ]
  },
  {
    code: "posterieure",
    nom: "Face postérieure",
    exercices: [
      { nom: "Soulevé de terre roumain", series: 4, reps: "8-10" },
      { nom: "Hip thrust", series: 4, reps: "8-10" },
      { nom: "Leg curl", series: 3, reps: "10-12" },
      { nom: "Extensions du dos au banc", series: 3, reps: "12-15" }
    ]
  },
  {
    code: "haut",
    nom: "Haut du corps",
    exercices: [
      { nom: "Développé couché", series: 3, reps: "8-10" },
      { nom: "Tirage vertical", autres: ["Tractions"], series: 3, reps: "8-10" },
      { nom: "Développé militaire", series: 3, reps: "10-12" },
      { nom: "Tirage horizontal", series: 3, reps: "10-12" },
      { nom: "Curl biceps", series: 2, reps: "12-15" },
      { nom: "Triceps à la poulie", series: 2, reps: "12-15" }
    ]
  },
  {
    code: "complet",
    nom: "Corps entier",
    exercices: [
      { nom: "Squat", autres: ["Presse à cuisses"], series: 3, reps: "8-10" },
      { nom: "Développé couché", series: 3, reps: "8-10" },
      { nom: "Tirage horizontal", series: 3, reps: "10-12" },
      { nom: "Soulevé de terre roumain", series: 3, reps: "10-12" },
      { nom: "Développé militaire", series: 2, reps: "10-12" }
    ]
  }
];

// Les séances que j'ai créées moi-même (page « Créer une séance »)
let mesSeances = lire("lift-seances", []);

// Retrouver une séance avec son code ; null si elle n'existe pas
function trouverSeance(code) {
  return mesSeances.find(function (seance) { return seance.code === code; }) || null;
}

// Tous les noms d'exercices connus, pour les proposer pendant la saisie
function tousLesExercices() {
  const noms = Object.keys(mesExercices);
  for (const partie of parties) {
    for (const nom of partie.exercices) {
      if (!noms.includes(nom)) noms.push(nom);
    }
  }
  // (les remplaçants prévus avec « ou » viennent toujours du catalogue ou de mes exercices)
  for (const seance of modeles.concat(mesSeances, lireJournal())) {
    for (const exercice of seance.exercices) {
      if (!noms.includes(exercice.nom)) noms.push(exercice.nom);
    }
  }
  return noms.sort(function (a, b) { return a.localeCompare(b); });
}
