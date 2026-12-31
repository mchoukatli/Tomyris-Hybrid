// ===== Le suivi : bilan, courbes, records et historique =====
const zone = document.getElementById("suivi");
let journal = lireJournal();
let exerciceChoisi = null;
let mesureChoisie = "charge";

// ----- Les mesures -----

// La meilleure série : la plus lourde, puis celle avec le plus de répétitions
function meilleureSerie(series) {
  return series.reduce(function (m, s) {
    return s.charge > m.charge || (s.charge === m.charge && s.reps > m.reps) ? s : m;
  });
}

// La charge maximale estimée sur 1 répétition (formule d'Epley), fiable jusqu'à 12 répétitions environ
function maxEstime(series) {
  const valeurs = series.filter(function (s) { return s.charge > 0 && s.reps <= 12 && !s.temps; })
    .map(function (s) { return s.reps === 1 ? s.charge : s.charge * (1 + s.reps / 30); });
  return valeurs.length === 0 ? null : Math.max.apply(null, valeurs);
}

// Un exercice est compté en temps si sa dernière fois l'était
function compteEnTemps(nom) {
  for (let i = journal.length - 1; i >= 0; i--) {
    const exercice = journal[i].exercices.find(function (e) { return e.nom === nom; });
    if (exercice !== undefined && seriesDeTravail(exercice).length > 0) return seriesDeTravail(exercice).some(function (s) { return s.temps; });
  }
  return false;
}

// Toutes les fois où un exercice a été fait : [{ id, date, series }]
function passages(nom) {
  const liste = [];
  const enTemps = compteEnTemps(nom);
  for (const seance of journal) {
    const exercice = seance.exercices.find(function (e) { return e.nom === nom; });
    if (exercice !== undefined && seriesDuType(exercice, enTemps).length > 0) {
      liste.push({ id: seance.id, date: seance.date, series: seriesDuType(exercice, enTemps) });
    }
  }
  return liste;
}

const mesures = {
  charge: { nom: t("mesure.charge", "Charge la plus lourde"), unite: " kg", calcul: function (series) { return meilleureSerie(series).charge; } },
  max: { nom: t("mesure.max", "Maximum estimé sur 1 répétition"), unite: " kg", calcul: maxEstime },
  volume: { nom: t("mesure.volume", "Charge totale soulevée"), unite: " kg", calcul: volume },
  temps: { nom: t("mesure.temps", "Temps tenu sur la meilleure série"), unite: " s", calcul: function (series) { return Math.max.apply(null, series.map(function (s) { return s.reps; })); } },
  reps: { nom: t("mesure.reps", "Répétitions sur la meilleure série"), unite: "", calcul: function (series) { return Math.max.apply(null, series.map(function (s) { return s.reps; })); } }
};

// ----- Le bilan, juste après une séance -----

// Les records battus : une charge plus lourde que toutes les fois d'avant
function recordsBattus(seance) {
  const battus = [];
  for (const exercice of seance.exercices) {
    const series = seriesDuType(exercice, compteEnTemps(exercice.nom));
    const avant = passages(exercice.nom).filter(function (p) { return p.date < seance.date || (p.date === seance.date && p.id < seance.id); });
    if (series.length === 0 || avant.length === 0) continue;
    const ancienne = Math.max.apply(null, avant.map(function (p) { return meilleureSerie(p.series).charge; }));
    const meilleure = meilleureSerie(series);
    if (meilleure.temps && meilleure.charge === 0) {
      const tenu = Math.max.apply(null, avant.flatMap(function (p) { return p.series; }).map(function (s) { return s.reps; }));
      if (meilleure.reps > tenu) battus.push({ nom: exercice.nom, serie: meilleure, gain: meilleure.reps - tenu });
      continue;
    }
    if (meilleure.charge > ancienne) battus.push({ nom: exercice.nom, serie: meilleure, gain: meilleure.charge - ancienne });
  }
  return battus;
}

function carteBilan() {
  const id = Number(new URLSearchParams(location.search).get("fini"));
  const seance = journal.find(function (s) { return s.id === id; });
  if (seance === undefined) return "";
  const series = seance.exercices.flatMap(seriesDeTravail);
  let html = '<div class="station bilan"><h2>' + t("bilan.titre", "Séance enregistrée, bravo !") + '</h2><ul class="chiffres">';
  html += "<li><span>" + nomSeance(seance) + "</span><strong>" + t("bilan.series", "{n} séries", { n: series.length }) + "</strong></li>";
  if (volume(series) > 0) html += "<li><span>" + mesures.volume.nom + "</span><strong>" + nombre(volume(series)) + " kg</strong></li>";
  for (const record of recordsBattus(seance)) {
    html += "<li><span>" + nomExercice(record.nom) + "<small>" + t("bilan.record", "Record battu") + '</small></span><strong class="gain">' + (record.serie.temps && record.serie.charge === 0 ? nomSerie(record.serie) : nomCharge(record.serie.charge)) + " (+" + nombre(record.gain) + ")</strong></li>";
  }
  html += "</ul>";
  // Une séance libre peut devenir une de mes séances
  if (seance.code === "libre") {
    html += '<a class="bouton secondaire" href="creer.html?depuis=' + seance.id + '">' + t("bilan.garder", "La garder dans mes séances") + "</a>";
  }
  return html + "</div>";
}

// ----- La courbe : un dessin SVG fait à la main, qui marche hors connexion -----
function graphique(points, unite, titre) {
  const L = 340, H = 190, gauche = 52, droite = 14, haut = 20, bas = 30;
  const valeurs = points.map(function (p) { return p.valeur; });
  const mini = Math.min.apply(null, valeurs);
  const maxi = Math.max.apply(null, valeurs);
  const marge = Math.max((maxi - mini) * 0.15, maxi * 0.03, 1);
  const jours = points.map(function (p) { return new Date(p.date + "T00:00:00").getTime(); });
  const etendue = jours[jours.length - 1] - jours[0];
  function x(i) {
    const part = etendue > 0 ? (jours[i] - jours[0]) / etendue : i / (points.length - 1);
    return gauche + part * (L - gauche - droite);
  }
  function y(valeur) {
    return haut + (maxi + marge - valeur) / (maxi - mini + 2 * marge) * (H - haut - bas);
  }
  const fin = points.length - 1;
  const resume = titre + " : " + nombre(valeurs[0]) + unite + " (" + dateCourte(points[0].date) + ") → " + nombre(valeurs[fin]) + unite + " (" + dateCourte(points[fin].date) + ")";
  let svg = '<svg class="graphique" viewBox="0 0 ' + L + " " + H + '" role="img" aria-label="' + texteSur(resume) + '">';
  for (const valeur of (mini === maxi ? [mini] : [mini, (mini + maxi) / 2, maxi])) {
    svg += '<line class="g-repere" x1="' + gauche + '" x2="' + (L - droite) + '" y1="' + y(valeur) + '" y2="' + y(valeur) + '"/>';
    svg += '<text class="g-texte" x="' + (gauche - 6) + '" y="' + y(valeur) + '" text-anchor="end" dominant-baseline="middle">' + nombre(maxi >= 100 ? Math.round(valeur) : Math.round(valeur * 10) / 10) + "</text>";
  }
  svg += '<path class="g-courbe" d="' + points.map(function (p, i) { return (i === 0 ? "M" : "L") + x(i).toFixed(1) + " " + y(p.valeur).toFixed(1); }).join(" ") + '"/>';
  points.forEach(function (p, i) {
    svg += '<circle class="g-point' + (i === fin ? " g-dernier" : "") + '" cx="' + x(i).toFixed(1) + '" cy="' + y(p.valeur).toFixed(1) + '" r="' + (i === fin ? 5 : 3.5) + '"/>';
  });
  const monte = valeurs[fin] >= valeurs[fin - 1];
  svg += '<text class="g-valeur" x="' + (L - droite) + '" y="' + (y(valeurs[fin]) + (monte ? -10 : 20)).toFixed(1) + '" text-anchor="end">' + nombre(Math.round(valeurs[fin] * 10) / 10) + unite + "</text>";
  svg += '<text class="g-texte" x="' + gauche + '" y="' + (H - 8) + '">' + dateCourte(points[0].date) + "</text>";
  svg += '<text class="g-texte" x="' + (L - droite) + '" y="' + (H - 8) + '" text-anchor="end">' + dateCourte(points[fin].date) + "</text>";
  return svg + "</svg>";
}

function carteProgression() {
  const noms = [];
  for (const seance of journal) {
    for (const exercice of seance.exercices) {
      if (seriesDeTravail(exercice).length > 0 && !noms.includes(exercice.nom)) noms.push(exercice.nom);
    }
  }
  // Par défaut : l'exercice le plus souvent fait
  if (!noms.includes(exerciceChoisi)) {
    exerciceChoisi = noms.reduce(function (a, b) { return passages(b).length > passages(a).length ? b : a; });
  }
  noms.sort(function (a, b) { return nomExercice(a).localeCompare(nomExercice(b)); });
  let html = '<div class="station"><h2>' + t("suivi.progression", "Ma progression") + "</h2>";
  html += "<label>" + t("creer.exercice", "Exercice") + '<select id="choix-exercice">' + noms.map(function (nom) {
    return '<option value="' + texteSur(nom) + '"' + (nom === exerciceChoisi ? " selected" : "") + ">" + nomExercice(nom) + "</option>";
  }).join("") + "</select></label>";

  const fois = passages(exerciceChoisi);
  const auCorps = fois.every(function (p) { return meilleureSerie(p.series).charge === 0; });
  // Au poids du corps, seule la mesure des répétitions a un sens
  const enTemps = compteEnTemps(exerciceChoisi);
  const possibles = enTemps ? (auCorps ? ["temps"] : ["temps", "charge"]) : auCorps ? ["reps"] : ["charge", "max", "volume", "reps"];
  const mesure = possibles.includes(mesureChoisie) ? mesureChoisie : possibles[0];
  html += "<label>" + t("suivi.mesure", "Ce que montre la courbe") + '<select id="choix-mesure">' + possibles.map(function (cle) {
    return '<option value="' + cle + '"' + (cle === mesure ? " selected" : "") + ">" + mesures[cle].nom + "</option>";
  }).join("") + "</select></label>";

  const points = fois.map(function (p) { return { date: p.date, valeur: mesures[mesure].calcul(p.series) }; })
    .filter(function (p) { return p.valeur !== null; });
  html += points.length >= 2 ? graphique(points, mesures[mesure].unite, mesures[mesure].nom)
    : '<p class="sous-titre">' + t("suivi.deuxFois", "La courbe apparaît dès que tu as fait cet exercice deux fois.") + "</p>";

  // Les records de l'exercice
  const toutes = fois.flatMap(function (p) { return p.series; });
  const record = meilleureSerie(toutes);
  const max = maxEstime(toutes);
  html += '<h3>' + t("suivi.records", "Mes records") + '</h3><ul class="chiffres">';
  html += "<li><span>" + (auCorps ? mesures[enTemps ? "temps" : "reps"].nom : mesures.charge.nom) + '</span><strong class="record">' + nomSerie(record) + "</strong></li>";
  if (max !== null) html += "<li><span>" + mesures.max.nom + "</span><strong>" + nombre(Math.round(max)) + " kg</strong></li>";
  html += "<li><span>" + t("suivi.fois", "Nombre de fois") + "</span><strong>" + fois.length + "</strong></li></ul>";
  if (max !== null) html += '<p class="sous-titre">' + t("suivi.estimation", "Le maximum est une estimation d'après tes séries : ne l'essaie pas seul·e.") + "</p>";
  return html + "</div>";
}

// ----- L'historique -----
function carteHistorique() {
  let html = "<h2>" + t("suivi.historique", "Mes séances") + " (" + journal.length + ")</h2>";
  for (let i = journal.length - 1; i >= 0; i--) {
    const seance = journal[i];
    html += '<details class="station"><summary>' + nomSeance(seance) + " <small>" + dateEnLettres(seance.date) + '</small></summary><ul class="chiffres detail-seance">';
    for (const exercice of seance.exercices) {
      const series = seriesDeTravail(exercice);
      const echauffement = exercice.faites.length - series.length;
      html += "<li><span>" + nomExercice(exercice.nom) + "<small>" + (series.length > 0 ? resumerSeries(series) : "") +
        (echauffement > 0 ? (series.length > 0 ? " · " : "") + t("suivi.echauffement", "échauffement : {n}", { n: echauffement }) : "") + "</small>" +
        (exercice.note !== "" ? "<small>« " + texteSur(exercice.note) + " »</small>" : "") + "</span></li>";
    }
    html += '</ul><a href="#" class="modifier" data-supprimer="' + seance.id + '">' + t("suivi.supprimer", "Supprimer cette séance") + "</a></details>";
  }
  return html;
}

function afficher() {
  if (journal.length === 0) {
    zone.innerHTML = '<div class="station"><h2>' + t("suivi.vide", "Pas encore de séance") + "</h2><p>" +
      t("suivi.videTexte", "Termine une première séance : tes charges, tes records et tes courbes apparaîtront ici.") + "</p>" +
      '<a class="bouton" href="../index.html">' + t("suivi.choisir", "Choisir une séance") + "</a></div>";
    return;
  }
  zone.innerHTML = carteBilan() + carteProgression() + carteHistorique();
  document.getElementById("choix-exercice").addEventListener("change", function () {
    exerciceChoisi = this.value;
    afficher();
  });
  document.getElementById("choix-mesure").addEventListener("change", function () {
    mesureChoisie = this.value;
    afficher();
  });
  for (const lien of zone.querySelectorAll("[data-supprimer]")) {
    lien.addEventListener("click", function (evenement) {
      evenement.preventDefault();
      if (!confirm(t("suivi.confirmer", "Supprimer cette séance et ses charges ?"))) return;
      journal = journal.filter(function (s) { return s.id !== Number(lien.dataset.supprimer); });
      enregistrer("lift-journal", journal);
      afficher();
    });
  }
}

afficher();
