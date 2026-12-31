// ===== Sauvegarder et restaurer mes données (page « Plus ») =====
// Toutes les données de l'application sont dans le navigateur (localStorage).
// La sauvegarde est un petit fichier .json qui les contient toutes : on peut le garder,
// l'envoyer sur un autre téléphone, puis le restaurer.

const boutonExporter = document.getElementById("sauvegarde-exporter");
const boutonImporter = document.getElementById("sauvegarde-importer");
const champFichier = document.getElementById("sauvegarde-fichier");
const zoneConfirmation = document.getElementById("sauvegarde-confirmation");
const zoneMessageSauvegarde = document.getElementById("sauvegarde-message");
const zoneErreurSauvegarde = document.getElementById("sauvegarde-erreur");
const zoneDerniere = document.getElementById("sauvegarde-derniere");
// Tomyris Lift est sur le même site : ses données commencent par « lift- », on n'y touche jamais
function effacerHybrid() {
  for (const cle of Object.keys(localStorage)) {
    if (!cle.startsWith("lift-")) localStorage.removeItem(cle);
  }
}

let sauvegardeLue = null;   // la sauvegarde choisie, en attente de confirmation

// "2026-12-17T19:30:00.000Z" -> "17 décembre 2026"
function dateLisible(dateISO) {
  return new Date(dateISO).toLocaleDateString(localeDates, { day: "numeric", month: "long", year: "numeric" });
}

// 1. La date de la dernière sauvegarde
function afficherDerniere() {
  const derniere = localStorage.getItem("derniereSauvegarde");
  zoneDerniere.textContent = derniere === null
    ? t("sauvegarde.jamais", "Aucune sauvegarde pour l'instant.")
    : t("sauvegarde.derniere", "Dernière sauvegarde : {date}.", { date: dateLisible(derniere) });
}
afficherDerniere();

// 2. Sauvegarder : un fichier « tomyris-sauvegarde-2026-12-17.json » avec toutes les données
boutonExporter.addEventListener("click", function () {
  const maintenant = new Date();
  localStorage.setItem("derniereSauvegarde", maintenant.toISOString());

  const donnees = {};
  for (let i = 0; i < localStorage.length; i++) {
    const cle = localStorage.key(i);
    if (!cle.startsWith("lift-")) donnees[cle] = localStorage.getItem(cle);
  }
  const sauvegarde = { application: "Tomyris Hybrid", version: 1, date: maintenant.toISOString(), donnees: donnees };

  // Le fichier est créé dans le navigateur, puis téléchargé avec un lien invisible
  const fichier = new Blob([JSON.stringify(sauvegarde, null, 2)], { type: "application/json" });
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(fichier);
  lien.download = "tomyris-sauvegarde-" + maintenant.toISOString().slice(0, 10) + ".json";
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(function () {
    URL.revokeObjectURL(lien.href);
  }, 1000);

  afficherDerniere();
});

// 3. Restaurer : choisir le fichier, vérifier que c'est bien une sauvegarde, puis demander confirmation
boutonImporter.addEventListener("click", function () {
  champFichier.value = "";
  champFichier.click();
});

champFichier.addEventListener("change", function () {
  const fichier = champFichier.files[0];
  if (fichier === undefined) return;

  const lecteur = new FileReader();
  lecteur.onload = function () {
    zoneErreurSauvegarde.hidden = true;
    zoneConfirmation.hidden = true;
    try {
      const sauvegarde = JSON.parse(lecteur.result);
      if (sauvegarde.application !== "Tomyris Hybrid" || typeof sauvegarde.donnees !== "object" || sauvegarde.donnees === null) {
        throw new Error("Ce n'est pas une sauvegarde");
      }
      sauvegardeLue = sauvegarde;
      zoneMessageSauvegarde.textContent = t("sauvegarde.confirmer", "Cette sauvegarde du {date} va remplacer toutes les données de ce téléphone.", { date: dateLisible(sauvegarde.date) });
      zoneConfirmation.hidden = false;
    } catch (erreur) {
      zoneErreurSauvegarde.textContent = t("sauvegarde.invalide", "Ce fichier n'est pas une sauvegarde de Tomyris Hybrid.");
      zoneErreurSauvegarde.hidden = false;
    }
  };
  lecteur.readAsText(fichier);
});

// 4. Remplacer les données par celles de la sauvegarde, puis repartir de l'accueil
document.getElementById("sauvegarde-remplacer").addEventListener("click", function () {
  effacerHybrid();
  for (const cle in sauvegardeLue.donnees) {
    if (!cle.startsWith("lift-")) localStorage.setItem(cle, String(sauvegardeLue.donnees[cle]));
  }
  location.href = localStorage.getItem("parcoursTermine") === "oui" ? "mon-parcours.html" : "../index.html";
});

// Effacer toutes mes données (le droit à l'effacement, directement dans l'application)
document.getElementById("donnees-effacer").addEventListener("click", function () {
  if (confirm(t("donnees.effacerConfirmer", "Effacer toutes tes données de ce téléphone ? Cette action est définitive."))) {
    effacerHybrid();
    sessionStorage.clear();
    location.href = "../index.html";
  }
});

document.getElementById("sauvegarde-annuler").addEventListener("click", function () {
  sauvegardeLue = null;
  zoneConfirmation.hidden = true;
});
