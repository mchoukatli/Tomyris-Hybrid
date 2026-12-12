const texte = localStorage.getItem("plan");
const infos = document.getElementById("infos");
const zone = document.getElementById("plan");

function nombre(n) {
  return langue === "fr" ? String(n).replace(".", ",") : String(n);
}

if (texte === null) {
  infos.innerHTML = t("plan.aucun", "Aucun plan enregistré pour l'instant.") + ' <a href="repartiteur.html">' + t("accueil.calculerPartage", "Calculer notre partage") + "</a>";
} else {
  const plan = JSON.parse(texte);

  if (plan.vitesse) {
    infos.textContent = t("plan.vitesse", "Plan calculé en mode priorité vitesse.");
  } else {
    infos.textContent = t("plan.egal", "Plan calculé à temps d'effort égal.");
  }

  for (const station of plan.stations) {
    const commence = (station.partA >= station.partB) ? "A" : "B";
    const u = " " + station.unite;

    let contenu = "<h2>" + t("station." + station.nom, station.nom) + " – " + station.total + u + "</h2>";
    contenu += "<p><strong>" + t("plan.commence", "{qui} commence.", { qui: commence }) + "</strong></p>";
    contenu += "<p>" + t("plan.parts", "A : {a}, B : {b}, en blocs de {pas}.", { a: nombre(station.partA) + u, b: nombre(station.partB) + u, pas: nombre(station.pas) + u }) + "</p>";
    if (station.estimation !== "–") {
      contenu += "<p>" + t("plan.estime", "Temps estimé : {temps}", { temps: station.estimation }) + "</p>";
    }

    const carte = document.createElement("div");
    carte.className = "station";
    carte.innerHTML = contenu;
    zone.appendChild(carte);
  }
}