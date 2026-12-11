const texte = localStorage.getItem("plan");
const infos = document.getElementById("infos");
const zone = document.getElementById("plan");

function nombre(n) {
  return String(n).replace(".", ",");
}

if (texte === null) {
  infos.innerHTML = 'Aucun plan enregistré pour l\'instant. <a href="repartiteur.html">Calculer notre partage</a>';
} else {
  const plan = JSON.parse(texte);

  if (plan.vitesse) {
    infos.textContent = "Plan calculé en mode priorité vitesse.";
  } else {
    infos.textContent = "Plan calculé à temps d'effort égal.";
  }

  for (const station of plan.stations) {
    const commence = (station.partA >= station.partB) ? "A" : "B";
    const u = " " + station.unite;

    let contenu = "<h2>" + station.nom + " – " + station.total + u + "</h2>";
    contenu += "<p><strong>" + commence + " commence.</strong></p>";
    contenu += "<p>A : " + nombre(station.partA) + u + ", B : " + nombre(station.partB) + u + ", en blocs de " + nombre(station.pas) + u + ".</p>";
    if (station.estimation !== "–") {
      contenu += "<p>Temps estimé : " + station.estimation + "</p>";
    }

    const carte = document.createElement("div");
    carte.className = "station";
    carte.innerHTML = contenu;
    zone.appendChild(carte);
  }
}