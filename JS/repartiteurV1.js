const stations = [
  { nom: "SkiErg", id: "ski", total: 1000, unite: "m", pas: 50 },
  { nom: "Sled push", id: "push", total: 50, unite: "m", pas: 12.5 },
  { nom: "Sled pull", id: "pull", total : 50, unite: "m", pas: 12.5 },
  { nom: "Burpee broad jumps", id: "burpee", total: 80, unite: "m", pas: 10 },
  { nom: "Rameur", id: "row", total: 1000, unite: "m", pas: 50 },
  { nom: "Farmers carry", id: "farmer", total: 200, unite: "m", pas: 50 },
  { nom: "Fentes sandbag", id: "fente", total: 100, unite: "m", pas: 10 },
  { nom: "Wall balls", id: "ball", total: 100, unite: "rep", pas: 5 }
];

const bouton = document.getElementById("calculer");

bouton.addEventListener("click", function () {
  let texte = "";
  for (const station of stations) {
    const niveauA = Number(document.getElementById(station.id + "-a").value);
    const niveauB = Number(document.getElementById(station.id + "-b").value);

    const brut = station.total * niveauA / (niveauA + niveauB);
    const partA = station.pas * Math.round(brut / station.pas);
    const partB = station.total - partA;
    texte += station.nom + " : A " + partA + " " + station.unite + ", B " + partB + " " + station.unite + "<br>";
  }
  document.getElementById("resultat").innerHTML = texte;
});