// ===== La page « Plus » : réglages, installation et données =====

// ----- Le temps de repos -----
const menuRepos = document.getElementById("repos-choix");
menuRepos.value = String(lire("lift-repos", 90));
menuRepos.addEventListener("change", function () {
  enregistrer("lift-repos", Number(menuRepos.value));
});

// ----- Le signal des chronos : sonore ou silencieux -----
const menuSon = document.getElementById("son-choix");
menuSon.value = lire("lift-son", "sonore");
menuSon.addEventListener("change", function () {
  enregistrer("lift-son", menuSon.value);
});

// ----- Le thème et la langue -----
const menuTheme = document.getElementById("theme-choix");
menuTheme.value = themeChoisi || "auto";
menuTheme.addEventListener("change", function () {
  if (menuTheme.value === "auto") {
    localStorage.removeItem("lift-theme");
    delete document.documentElement.dataset.theme;
  } else {
    localStorage.setItem("lift-theme", menuTheme.value);
    document.documentElement.dataset.theme = menuTheme.value;
  }
});
const menuLangue = document.getElementById("langue-choix");
menuLangue.value = langue;
menuLangue.addEventListener("change", function () {
  localStorage.setItem("lift-langue", menuLangue.value);
  location.reload();
});

// ----- L'installation -----
const boutonInstaller = document.getElementById("installer");
const texteInstaller = document.getElementById("installer-texte");
let invitation = null;
if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) {
  texteInstaller.textContent = t("installer.dejaFait", "L'application est installée sur ton appareil.");
} else if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
  texteInstaller.textContent = t("installer.iphone", "Sur iPhone : ouvre cette page dans Safari, touche Partager, puis « Sur l'écran d'accueil ».");
} else {
  texteInstaller.textContent = t("installer.autre", "Ouvre le menu de ton navigateur, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».");
}
window.addEventListener("beforeinstallprompt", function (evenement) {
  evenement.preventDefault();
  invitation = evenement;
  boutonInstaller.hidden = false;
});
boutonInstaller.addEventListener("click", function () {
  invitation.prompt();
  boutonInstaller.hidden = true;
});

// ----- Mes données -----
// Seulement les clés « lift- » : on ne touche jamais aux données de Tomyris Hybrid
function mesCles() {
  return Object.keys(localStorage).filter(function (cle) { return cle.startsWith("lift-"); });
}

function toutEffacer() {
  for (const cle of mesCles()) localStorage.removeItem(cle);
}

const zoneMessage = document.getElementById("sauvegarde-message");
const champFichier = document.getElementById("sauvegarde-fichier");

document.getElementById("sauvegarde-exporter").addEventListener("click", function () {
  const donnees = {};
  for (const cle of mesCles()) donnees[cle] = localStorage.getItem(cle);
  const fichier = new Blob([JSON.stringify({ application: "Tomyris Lift", version: 1, date: dateDuJour(), donnees: donnees }, null, 2)], { type: "application/json" });
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(fichier);
  lien.download = "tomyris-lift-sauvegarde-" + dateDuJour() + ".json";
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(function () { URL.revokeObjectURL(lien.href); }, 1000);
});

document.getElementById("sauvegarde-importer").addEventListener("click", function () {
  champFichier.value = "";
  champFichier.click();
});

// Une sauvegarde valable : la bonne application, et que des clés « lift- » avec un contenu lisible
function verifier(sauvegarde) {
  if (sauvegarde.application !== "Tomyris Lift") throw new Error("autre application");
  for (const cle in sauvegarde.donnees) {
    if (!cle.startsWith("lift-")) throw new Error("clé inconnue");
    if (cle !== "lift-langue" && cle !== "lift-theme") JSON.parse(sauvegarde.donnees[cle]);
  }
}

champFichier.addEventListener("change", async function () {
  if (champFichier.files.length === 0) return;
  let sauvegarde;
  try {
    sauvegarde = JSON.parse(await champFichier.files[0].text());
    verifier(sauvegarde);
  } catch (erreur) {
    zoneMessage.textContent = t("sauvegarde.invalide", "Ce fichier n'est pas une sauvegarde de Tomyris Lift.");
    return;
  }
  if (!confirm(t("sauvegarde.confirmer", "Remplacer tes données Lift par celles de cette sauvegarde ?"))) return;
  toutEffacer();
  for (const cle in sauvegarde.donnees) localStorage.setItem(cle, sauvegarde.donnees[cle]);
  location.href = "suivi.html";
});

document.getElementById("donnees-effacer").addEventListener("click", function () {
  if (!confirm(t("donnees.confirmer", "Effacer toutes tes données Lift de cet appareil ? Cette action est définitive."))) return;
  toutEffacer();
  location.href = "../index.html";
});
