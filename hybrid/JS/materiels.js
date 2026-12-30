const stations = ["ski", "push", "pull", "row", "farmer", "fente", "ball"];

// 1. Afficher ou cacher le menu d'adaptation
for (const id of stations) {
  const boutons = document.querySelectorAll('input[name="' + id + '"]');
  const choix = document.getElementById(id + "-choix");

  for (const bouton of boutons) {
    bouton.addEventListener("change", function () {
      choix.hidden = (bouton.value === "oui");
    });
  }
}

// 2. Si le matériel est déjà enregistré, on coche les réponses
const materielEnregistre = JSON.parse(localStorage.getItem("materiel"));
if (materielEnregistre !== null) {
  for (const id of stations) {
    const choix = materielEnregistre[id];
    if (choix === undefined) continue;
    const valeur = choix === "officiel" ? "oui" : "non";
    document.querySelector('input[name="' + id + '"][value="' + valeur + '"]').checked = true;
    if (valeur === "non") {
      document.getElementById(id + "-choix").hidden = false;
      document.getElementById(id + "-adaptation").value = choix;
    }
  }
}

// 3. Enregistrer le matériel
document.getElementById("enregistrer-materiel").addEventListener("click", function () {
  const materiel = {};

  for (const id of stations) {
    const reponse = document.querySelector('input[name="' + id + '"]:checked');

    if (reponse === null) {
      document.getElementById("message").textContent = t("commun.repondsTout", "Réponds à toutes les questions !");
      return;
    }

    if (reponse.value === "oui") {
      materiel[id] = "officiel";
    } else {
      materiel[id] = document.getElementById(id + "-adaptation").value;
    }
  }

  localStorage.setItem("materiel", JSON.stringify(materiel));

  // Premier passage en relais : il reste l'étape « Mes parties »
  if (!parcoursTermine && localStorage.getItem("format") === "relais") {
    window.location.href = "parties.html";
    return;
  }

  // Premier passage : le parcours est fini, direction l'accueil. Sinon, retour à « Plus ».
  const destination = parcoursTermine ? "plus.html" : "mon-parcours.html";
  localStorage.setItem("parcoursTermine", "oui");
  window.location.href = destination;
});