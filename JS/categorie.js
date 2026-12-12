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
  menuDivision.value = localStorage.getItem("division");
}
const boutonEnregistrer = document.getElementById("enregistrer");

boutonEnregistrer.addEventListener("click", function () {
  const format = menuFormat.value;
  const division = menuDivision.value;

  if (format === "") {
    document.getElementById("resume").textContent = t("categorie.choisisFormatErreur", "Choisis un format !");
    return;
  }

  localStorage.setItem("format", format);
  localStorage.setItem("division", division);

window.location.href = "poids.html";
});