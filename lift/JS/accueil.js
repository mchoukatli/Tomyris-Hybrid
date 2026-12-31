// ===== L'accueil : la séance en cours et mes séances =====

// La dernière date où une séance a été faite, ou null
function derniereDate(code) {
  const faites = lireJournal().filter(function (seance) { return seance.code === code; });
  return faites.length === 0 ? null : faites[faites.length - 1].date;
}

// Une carte : le nom, les exercices et la dernière fois
function carteSeance(seance) {
  const date = derniereDate(seance.code);
  let html = '<li class="carte-seance"><a href="HTML/seance.html?s=' + encodeURIComponent(seance.code) + '">';
  html += "<strong>" + nomSeance(seance) + "</strong><span>" + seance.exercices.map(function (e) { return nomExercice(e.nom); }).join(", ") + "</span>";
  html += "<small>" + t("accueil.nbExercices", "Exercices : {n}", { n: seance.exercices.length }) +
    (date === null ? "" : " · " + t("accueil.derniere", "dernière fois : {date}", { date: dateCourte(date) })) + "</small></a>";
  html += '<a class="lien-modifier" href="HTML/creer.html?s=' + encodeURIComponent(seance.code) + '">' + t("commun.modifier", "Modifier") + "</a>";
  return html + "</li>";
}

// La séance commencée et pas encore terminée (seulement si au moins une série est notée)
const enCours = lire("lift-en-cours", null);
if (enCours !== null && enCours.exercices.some(function (e) { return e.faites.length > 0; })) {
  document.getElementById("en-cours").innerHTML = '<div class="station"><h2>' + t("accueil.enCours", "Séance en cours") + "</h2>" +
    "<p>" + nomSeance(enCours) + " · " + dateEnLettres(enCours.date) + "</p>" +
    '<a class="bouton" href="HTML/seance.html?reprendre=1">' + t("accueil.reprendre", "Reprendre") + "</a></div>";
}

// Mes séances ; tant qu'il n'y en a pas, on explique comment commencer
document.getElementById("intro").hidden = mesSeances.length === 0;
document.getElementById("vide").hidden = mesSeances.length > 0;
document.getElementById("mes-seances").innerHTML = mesSeances.map(carteSeance).join("");
