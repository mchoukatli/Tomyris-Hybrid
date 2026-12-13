const divisions = {
  solo: ["Femmes Open", "Hommes Open", "Femmes Pro", "Hommes Pro"],
  duo: ["Femmes", "Hommes", "Mixte", "Femmes Pro", "Hommes Pro"],
  relais: ["Femmes", "Hommes", "Mixte"],
  adaptive: ["Femmes", "Hommes"]
};

const menuFormat = document.getElementById("format");
const menuDivision = document.getElementById("division");

function remplirDivisions() {
  const format = menuFormat.value;
  menuDivision.innerHTML = "";

  for (const nom of divisions[format]) {
    const option = document.createElement("option");
    option.value = nom;
    option.textContent = t("division." + nom, nom);
    menuDivision.appendChild(option);
  }
}
menuFormat.addEventListener("change", remplirDivisions);

// Si une catégorie est déjà enregistrée, on la remet dans les menus
const formatEnregistre = localStorage.getItem("format");
if (formatEnregistre !== null) {
  menuFormat.value = formatEnregistre;
  remplirDivisions();
  // La division enregistrée, si elle existe encore pour ce format (sinon, la première de la liste reste choisie)
  const divisionEnregistree = localStorage.getItem("division");
  if (divisions[formatEnregistre].includes(divisionEnregistree)) {
    menuDivision.value = divisionEnregistree;
  }
}
// Pendant le parcours de départ, le format vient d'être choisi à l'étape 1 : on ne le redemande pas
if (!parcoursTermine && formatEnregistre !== null) {
  menuFormat.closest("label").hidden = true;
}
const boutonEnregistrer = document.getElementById("enregistrer");

boutonEnregistrer.addEventListener("click", function () {
  const format = menuFormat.value;
  const division = menuDivision.value;

  if (format === "" || division === "") {
    document.getElementById("resume").textContent = t("categorie.choisisFormatErreur", "Choisis un format !");
    return;
  }

  localStorage.setItem("format", format);
  localStorage.setItem("division", division);

window.location.href = "poids.html";
});