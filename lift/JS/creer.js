// ===== Créer ou modifier une séance =====
const codeModifie = new URLSearchParams(location.search).get("s");
const ancienne = mesSeances.find(function (seance) { return seance.code === codeModifie; });
const champNom = document.getElementById("nom");
const liste = document.getElementById("exercices");
const erreur = document.getElementById("erreur");

// La séance en préparation ; elle n'est enregistrée qu'avec le bouton
let exercices = ancienne === undefined ? [] : ancienne.exercices.slice();
if (ancienne !== undefined) {
  document.querySelector("h1").textContent = t("creer.modifierTitre", "Modifier ma séance");
  champNom.value = ancienne.nom;
  document.getElementById("supprimer").hidden = false;
}

// Partir d'une séance libre déjà faite : creer.html?depuis=<son numéro>
const depuis = lireJournal().find(function (seance) { return seance.id === Number(new URLSearchParams(location.search).get("depuis")); });
if (ancienne === undefined && depuis !== undefined) {
  for (const exercice of depuis.exercices) {
    const enTemps = seriesDeTravail(exercice).some(function (serie) { return serie.temps; });
    const reps = seriesDuType(exercice, enTemps).map(function (serie) { return serie.reps; });
    if (reps.length === 0) continue;
    const mini = Math.min.apply(null, reps), maxi = Math.max.apply(null, reps);
    const garde = { nom: exercice.nom, series: reps.length, reps: mini === maxi ? String(mini) : mini + "-" + maxi };
    if (enTemps) garde.unite = "temps";
    exercices.push(garde);
  }
}

// Partir d'un modèle : il remplit le nom et la liste, puis tout se modifie
if (ancienne === undefined && depuis === undefined) {
  const menuModele = document.getElementById("modele");
  document.getElementById("zone-modele").hidden = false;
  menuModele.innerHTML += modeles.map(function (modele) { return '<option value="' + modele.code + '">' + nomSeance(modele) + "</option>"; }).join("");
  menuModele.addEventListener("change", function () {
    const modele = modeles.find(function (m) { return m.code === menuModele.value; });
    if (modele === undefined) return;
    if (exercices.length > 0 && !confirm(t("creer.remplacer", "Remplacer les exercices déjà ajoutés par ceux du modèle ?"))) return;
    champNom.value = t("seance." + modele.code, modele.nom);
    exercices = modele.exercices.slice();
    choisies = partiesDe(exercices);
    afficherParties();
    afficher();
  });
}

// ----- Les parties du corps choisies -----
const menuExercice = document.getElementById("exercice");
const zoneAutre = document.getElementById("autre");
const menuPartie = document.getElementById("autre-partie");
const menuRemplacant = document.getElementById("remplacant");
const compterEn = brancherCompte({ compte: "compte", reps: "reps", titre: "titre-reps" });
const zoneRemplacant = document.getElementById("autre-remplacant");
const champRemplacant = document.getElementById("remplacant-nom");
menuRemplacant.addEventListener("change", function () {
  zoneRemplacant.hidden = menuRemplacant.value !== "autre";
  if (!zoneRemplacant.hidden) champRemplacant.focus();
});
let enModification = null;   // l'exercice de la liste qu'on est en train de modifier

// Une séance déjà remplie : on retrouve ses parties à partir de ses exercices
function partiesDe(liste) {
  return parties.filter(function (partie) {
    return liste.some(function (e) { return partieDe(e.nom) === partie; });
  }).map(function (partie) { return partie.code; });
}

let choisies = ancienne !== undefined && ancienne.parties !== undefined ? Array.from(new Set(ancienne.parties.map(codeActuel))) : partiesDe(exercices);

function afficherParties() {
  document.getElementById("parties").innerHTML = parties.map(function (partie) {
    return '<button type="button" data-partie="' + partie.code + '" aria-pressed="' + choisies.includes(partie.code) + '">' + nomPartie(partie) + "</button>";
  }).join("");
}

document.getElementById("parties").addEventListener("click", function (evenement) {
  const code = evenement.target.dataset.partie;
  if (code === undefined) return;
  choisies = choisies.includes(code) ? choisies.filter(function (c) { return c !== code; }) : choisies.concat(code);
  evenement.target.setAttribute("aria-pressed", choisies.includes(code));
  remplirMenu();
});

// La liste déroulante : seulement les exercices des parties choisies (tous si rien n'est choisi),
// sans ceux qui sont déjà dans la séance
function remplirMenu() {
  const avant = menuExercice.value;
  const visibles = parties.filter(function (partie) { return choisies.length === 0 || choisies.includes(partie.code); });
  const vus = exercices.filter(function (e) { return e !== enModification; }).map(function (e) { return e.nom; });
  function groupe(titre, noms) {
    const nouveaux = noms.filter(function (nom) { return !vus.includes(nom); });
    vus.push.apply(vus, nouveaux);
    if (nouveaux.length === 0) return "";
    return '<optgroup label="' + titre + '">' + nouveaux.map(function (nom) {
      return '<option value="' + texteSur(nom) + '">' + nomExercice(nom) + "</option>";
    }).join("") + "</optgroup>";
  }
  // Ceux que j'ai notés en séance libre et qui n'ont pas de partie du corps
  const sansPartie = tousLesExercices().filter(function (nom) { return partieDe(nom) === undefined; });
  menuExercice.innerHTML = '<option value="">' + t("creer.choisir", "Choisis un exercice") + "</option>" +
    visibles.flatMap(rubriquesDe).map(function ([titre, noms]) { return groupe(titre, noms); }).join("") +
    groupe(t("creer.sansPartie", "Mes exercices"), sansPartie) +
    '<option value="autre">' + t("creer.autre", "Un autre exercice…") + "</option>";
  menuExercice.value = avant;
  if (menuExercice.selectedIndex === -1) menuExercice.value = "";

  // Le remplaçant : la même liste
  const remplacantAvant = menuRemplacant.value;
  menuRemplacant.innerHTML = '<option value="">' + t("creer.sansRemplacant", "Pas de remplaçant") + "</option>" +
    Array.from(menuExercice.querySelectorAll("optgroup"), function (g) { return g.outerHTML; }).join("") +
    '<option value="autre">' + t("creer.autre", "Un autre exercice…") + "</option>";
  menuRemplacant.value = remplacantAvant;
  if (menuRemplacant.selectedIndex === -1) menuRemplacant.value = "";
  zoneRemplacant.hidden = menuRemplacant.value !== "autre";

  const partieAvant = menuPartie.value;
  menuPartie.innerHTML = visibles.map(function (partie) { return '<option value="' + partie.code + '">' + nomPartie(partie) + "</option>"; }).join("");
  if (visibles.some(function (partie) { return partie.code === partieAvant; })) menuPartie.value = partieAvant;
  zoneAutre.hidden = menuExercice.value !== "autre";
}

menuExercice.addEventListener("change", function () {
  zoneAutre.hidden = menuExercice.value !== "autre";
  if (!zoneAutre.hidden) document.getElementById("autre-nom").focus();
  compterEn(exercicesEnTemps.includes(menuExercice.value) ? "temps" : "reps");
});

function afficher() {
  remplirMenu();
  liste.innerHTML = exercices.length === 0
    ? '<p class="sous-titre">' + t("creer.vide", "Rien pour l'instant : ajoute ton premier exercice ci-dessus.") + "</p>"
    : '<ul class="chiffres">' + exercices.map(function (e, i) {
      return "<li><span>" + nomAvecAutres(e) + "<small>" + e.series + " × " + nomCible(e) + "</small>" +
        '<a href="#" class="modifier changer" data-index="' + i + '">' + t("commun.modifier", "Modifier") + "</a></span><span>" +
        (i > 0 ? '<button class="supprimer monter" data-index="' + i + '" aria-label="' + t("creer.monter", "Monter") + '">↑</button>' : "") +
        '<button class="supprimer retirer" data-index="' + i + '" aria-label="' + t("creer.retirer", "Retirer") + '">×</button></span></li>';
    }).join("") + "</ul>";
  for (const bouton of liste.querySelectorAll(".monter")) {
    bouton.addEventListener("click", function () {
      const i = Number(bouton.dataset.index);
      exercices.splice(i - 1, 0, exercices.splice(i, 1)[0]);
      afficher();
    });
  }
  for (const lien of liste.querySelectorAll(".changer")) {
    lien.addEventListener("click", function (evenement) {
      evenement.preventDefault();
      modifierExercice(exercices[Number(lien.dataset.index)]);
    });
  }
  for (const bouton of liste.querySelectorAll(".retirer")) {
    bouton.addEventListener("click", function () {
      if (exercices[Number(bouton.dataset.index)] === enModification) finirModification();
      exercices.splice(Number(bouton.dataset.index), 1);
      afficher();
    });
  }
}

// Remettre un exercice de la liste dans le formulaire, pour le changer
function modifierExercice(exercice) {
  enModification = exercice;
  // Ses parties du corps doivent être visibles pour qu'il soit dans la roulette
  for (const nom of [exercice.nom].concat(exercice.autres || [])) {
    const p = partieDe(nom);
    if (choisies.length > 0 && p !== undefined && !exercicesVisibles().includes(nom)) choisies.push(p.code);
  }
  afficherParties();
  remplirMenu();
  menuExercice.value = exercice.nom;
  menuRemplacant.value = (exercice.autres || [""])[0];
  zoneAutre.hidden = true;
  document.getElementById("series").value = exercice.series;
  compterEn(exercice.unite === "temps" ? "temps" : "reps");
  document.getElementById("reps").value = exercice.reps;
  document.getElementById("titre-ajout").textContent = t("creer.modifierExercice", "Modifier l'exercice");
  document.getElementById("ajouter").textContent = t("creer.valider", "Valider la modification");
  document.getElementById("annuler-modif").hidden = false;
  document.getElementById("erreur-exercice").textContent = "";
  document.getElementById("titre-ajout").scrollIntoView({ block: "start" });
}

function exercicesVisibles() {
  return parties.filter(function (partie) { return choisies.includes(partie.code); }).flatMap(exercicesDe);
}

function finirModification() {
  enModification = null;
  menuExercice.value = "";
  menuRemplacant.value = "";
  document.getElementById("series").value = 3;
  document.getElementById("reps").value = "8-10";
  compterEn("reps");
  document.getElementById("titre-ajout").textContent = t("seance.ajouter", "Ajouter un exercice");
  document.getElementById("ajouter").textContent = t("commun.ajouter", "Ajouter");
  document.getElementById("annuler-modif").hidden = true;
}

document.getElementById("annuler-modif").addEventListener("click", function (evenement) {
  evenement.preventDefault();
  finirModification();
  afficher();
});

document.getElementById("ajouter").addEventListener("click", function () {
  const erreur = document.getElementById("erreur-exercice");
  const champAutre = document.getElementById("autre-nom");
  const series = Number(document.getElementById("series").value);
  const reps = document.getElementById("reps").value.trim();
  let nom = menuExercice.value;
  if (nom === "") {
    erreur.textContent = t("creer.erreurChoix", "Choisis un exercice dans la liste.");
    return;
  }
  // Si l'exercice existe déjà (même écrit en anglais), on garde le nom connu
  function nomConnu(ecrit) {
    return tousLesExercices().find(function (n) { return t("exo." + n, n).toLowerCase() === ecrit.toLowerCase(); }) || ecrit;
  }
  const autre = nom === "autre";
  if (autre) {
    nom = nomConnu(champAutre.value.trim());
  }
  const autreRemplacant = menuRemplacant.value === "autre";
  const remplacant = autreRemplacant ? nomConnu(champRemplacant.value.trim()) : menuRemplacant.value;
  if (autreRemplacant && remplacant === "") {
    erreur.textContent = t("creer.erreurRemplacant", "Écris le nom du remplaçant.");
    return;
  }
  if (nom === "" || !Number.isInteger(series) || series < 1 || series > 10 || !/\d/.test(reps)) {
    erreur.textContent = t("creer.erreurExercice", "Indique le nom, le nombre de séries (1 à 10) et les répétitions visées.");
    return;
  }
  if (exercices.some(function (e) { return e !== enModification && e.nom === nom; })) {
    erreur.textContent = t("creer.erreurDouble", "Cet exercice est déjà dans la séance.");
    return;
  }
  erreur.textContent = "";
  // Un nouvel exercice est rangé dans sa partie du corps, pour le retrouver la prochaine fois
  if (autre && partieDe(nom) === undefined) {
    mesExercices[nom] = menuPartie.value;
    enregistrer("lift-exercices", mesExercices);
  }
  // Un nouveau remplaçant est rangé avec l'exercice qu'il remplace
  if (autreRemplacant && partieDe(remplacant) === undefined && partieDe(nom) !== undefined) {
    mesExercices[remplacant] = partieDe(nom).code;
    enregistrer("lift-exercices", mesExercices);
  }
  const nouveau = { nom: nom, series: series, reps: reps };
  if (document.getElementById("compte").value === "temps") nouveau.unite = "temps";
  if (remplacant !== "" && remplacant !== nom) nouveau.autres = [remplacant];
  if (enModification === null) exercices.push(nouveau);
  else exercices[exercices.indexOf(enModification)] = nouveau;
  champAutre.value = "";
  champRemplacant.value = "";
  finirModification();
  afficher();
});

document.getElementById("enregistrer").addEventListener("click", function () {
  const nom = champNom.value.trim();
  if (nom === "" || exercices.length === 0) {
    erreur.textContent = t("creer.erreurSeance", "Donne un nom à ta séance et ajoute au moins un exercice.");
    return;
  }
  if (ancienne === undefined) {
    mesSeances.push({ code: "perso-" + Date.now(), nom: nom, parties: choisies, exercices: exercices });
  } else {
    ancienne.nom = nom;
    ancienne.exercices = exercices;
    ancienne.parties = choisies;
  }
  enregistrer("lift-seances", mesSeances);
  location.href = "../index.html";
});

document.getElementById("supprimer").addEventListener("click", function (evenement) {
  evenement.preventDefault();
  if (!confirm(t("creer.confirmer", "Supprimer cette séance ? Ton historique est gardé."))) return;
  enregistrer("lift-seances", mesSeances.filter(function (seance) { return seance !== ancienne; }));
  location.href = "../index.html";
});

afficherParties();
afficher();
