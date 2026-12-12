const stations = [
  { nom: "Course", leger: "8 × 1 km", moyen: "8 × 1 km", lourd: "8 × 1 km" },
  { nom: "SkiErg", leger: "1000 m", moyen: "1000 m", lourd: "1000 m" },
  { nom: "Sled push (50 m)", leger: "102 kg", moyen: "152 kg", lourd: "202 kg" },
  { nom: "Sled pull (50 m)", leger: "78 kg", moyen: "103 kg", lourd: "153 kg" },
  { nom: "Burpee broad jumps", leger: "80 m", moyen: "80 m", lourd: "80 m" },
  { nom: "Rameur", leger: "1000 m", moyen: "1000 m", lourd: "1000 m" },
  { nom: "Farmers carry (200 m)", leger: "2 × 16 kg", moyen: "2 × 24 kg", lourd: "2 × 32 kg" },
  { nom: "Fentes sandbag (100 m)", leger: "10 kg", moyen: "20 kg", lourd: "30 kg" },
  { nom: "Wall balls (100 rep)", leger: "4 kg", moyen: "6 kg", lourd: "9 kg" }
];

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

const format = localStorage.getItem("format");
const division = localStorage.getItem("division");
const zoneCategorie = document.getElementById("categorie");
const tableau = document.getElementById("tableau-poids");

if (format === null) {
  zoneCategorie.textContent = t("poids.dAbordCategorie", "Choisis d'abord ta catégorie.");
} else {
  const formatAffiche = format.charAt(0).toUpperCase() + format.slice(1);
  zoneCategorie.textContent = t("format." + format, formatAffiche) + " – " + t("division." + division, division);
    const lienSuite = document.getElementById("lien-materiel");
  if (parcoursTermine) {
    lienSuite.href = "plus.html";
    lienSuite.textContent = t("commun.termine", "Terminé");
  }
  const colonne = colonneParCategorie[format + "-" + division];

  if (colonne === undefined) {
    zoneCategorie.textContent += t("poids.reglement", " : consulte le règlement officiel pour cette catégorie.");
  } else {
    for (const station of stations) {
      const ligne = document.createElement("li");
      ligne.innerHTML = "<span>" + t("charges." + station.nom, station.nom) + "</span><strong>" + station[colonne] + "</strong>";
      tableau.appendChild(ligne);
    }
  }
}