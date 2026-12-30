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

// colonneParCategorie (léger, moyen ou lourd selon la catégorie) est dans commun.js

const format = localStorage.getItem("format");
const division = localStorage.getItem("division");
const zoneCategorie = document.getElementById("categorie");
const tableau = document.getElementById("tableau-poids");

if (format === null) {
  zoneCategorie.textContent = t("poids.dAbordCategorie", "Choisis d'abord ta catégorie.");
} else {
  const formatAffiche = format.charAt(0).toUpperCase() + format.slice(1);
  zoneCategorie.textContent = nomCategorie(format, division);
    const lienSuite = document.getElementById("lien-materiel");
  if (parcoursTermine) {
    lienSuite.href = "plus.html";
    lienSuite.textContent = t("commun.termine", "Terminé");
  }
  const colonne = colonneParCategorie[format + "-" + division];
  const adaptive = valeursAdaptive();

  if (adaptive !== null) {
    // Adaptive : les distances et les charges de ma division, d'après le règlement officiel
    const lignesAdaptive = [["Course", "course"], ["SkiErg", "ski"], ["Sled push", "push"], ["Sled pull", "pull"],
      ["Burpee broad jumps", "burpees"], ["Rameur", "row"], ["Farmers carry", "farmer"], ["Fentes sandbag", "fente"], ["Wall balls", "ball"]];
    for (const [nom, cle] of lignesAdaptive) {
      const valeur = adaptive[cle];
      const ligne = document.createElement("li");
      ligne.innerHTML = "<span>" + t("chargesAdaptive." + cle, nom) + "<br><small>" + valeur.charge + "</small></span><strong>" + valeur.distance + "</strong>";
      tableau.appendChild(ligne);
    }
  } else if (format === "relais" && division === "Mixte") {
    // Relais Mixte : chacun prend les charges de son sexe (règlement officiel Relais 2026-2027)
    for (const station of stations) {
      const ligne = document.createElement("li");
      const valeur = station.leger === station.moyen ? station.leger
        : t("charges.femmesHommes", "Femmes : {f} · Hommes : {h}", { f: station.leger, h: station.moyen });
      ligne.innerHTML = "<span>" + t("charges." + station.nom, station.nom) + "</span><strong>" + valeur + "</strong>";
      tableau.appendChild(ligne);
    }
    const note = document.createElement("p");
    note.className = "modifier";
    note.textContent = t("charges.mixteNote", "En relais mixte, chacun prend les charges de son sexe pour ses parties.");
    tableau.after(note);
  } else if (colonne === undefined) {
    zoneCategorie.textContent += t("poids.reglement", " : consulte le règlement officiel pour cette catégorie.");
  } else {
    for (const station of stations) {
      const ligne = document.createElement("li");
      ligne.innerHTML = "<span>" + t("charges." + station.nom, station.nom) + "</span><strong>" + station[colonne] + "</strong>";
      tableau.appendChild(ligne);
    }
  }
}