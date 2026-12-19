// Les 16 étapes, dans le même ordre que le chrono
const stations = ["SkiErg", "Sled push", "Sled pull", "Burpee broad jumps",
  t("charges.Rameur", "Rameur"), "Farmers carry", t("suivi.fentes", "Fentes sandbag"), "Wall balls"];
const etapes = [];
for (let i = 0; i < 8; i++) {
  etapes.push(t("suivi.course", "Course {n}", { n: i + 1 }));
  etapes.push(stations[i]);
}

const zone = document.getElementById("suivi");
let simulations = JSON.parse(localStorage.getItem("simulations")) || [];

// "2026-11-27" -> "27 novembre 2026"
function dateEnLettres(texte) {
  return new Date(texte + "T00:00:00").toLocaleDateString(localeDates, { day: "numeric", month: "long", year: "numeric" });
}

// -12.34 -> "−12,3 s" ; 65 -> "+1 min 05"
function formaterEcart(secondes) {
  const signe = secondes < 0 ? "−" : "+";
  const valeur = Math.abs(secondes);
  if (valeur >= 60) {
    const minutes = Math.floor(valeur / 60);
    const reste = Math.floor(valeur % 60);
    return signe + minutes + " min " + String(reste).padStart(2, "0");
  }
  return signe + (langue === "fr" ? valeur.toFixed(1).replace(".", ",") : valeur.toFixed(1)) + " s";
}

// ===== Les graphiques de progression : un dessin SVG fait à la main (pas de bibliothèque, ça marche hors connexion) =====

// 95 -> "1:35" ; 5125 -> "1:25:25"
function tempsAxe(secondes) {
  const total = Math.round(secondes);
  if (total >= 3600) return formaterDuree(total);
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

// "2026-11-27" -> "27 nov."
function dateCourte(texte) {
  return new Date(texte + "T00:00:00").toLocaleDateString(localeDates, { day: "numeric", month: "short" });
}

// points = [{ date: "2026-11-27", valeur: secondes }] (au moins 2), objectif = secondes ou null
// Le temps qui baisse = on progresse : la courbe qui descend est une bonne nouvelle.
function graphiqueLigne(points, objectif, titre, formater) {
  const L = 340, H = 190, gauche = 52, droite = 14, haut = 14, bas = 30;
  const valeurs = points.map(function (p) { return p.valeur; });
  const basDonnees = Math.min.apply(null, valeurs);   // les repères suivent les simulations, pas l'objectif
  const hautDonnees = Math.max.apply(null, valeurs);
  if (objectif) valeurs.push(objectif);
  let mini = Math.min.apply(null, valeurs);
  let maxi = Math.max.apply(null, valeurs);
  const marge = Math.max((maxi - mini) * 0.15, maxi * 0.02, 1);
  mini -= marge;
  maxi += marge;

  // L'axe horizontal suit les vraies dates (deux simulations la même semaine sont proches)
  const jours = points.map(function (p) { return new Date(p.date + "T00:00:00").getTime(); });
  const premier = jours[0];
  const etendue = jours[jours.length - 1] - premier;
  function x(i) {
    const part = etendue > 0 ? (jours[i] - premier) / etendue : i / (points.length - 1);
    return gauche + part * (L - gauche - droite);
  }
  function y(valeur) {
    return haut + (maxi - valeur) / (maxi - mini) * (H - haut - bas);
  }

  const resume = titre + (langue === "fr" ? " : " : ": ") + formater(points[0].valeur) + " (" + dateCourte(points[0].date) + ") → " +
    formater(points[points.length - 1].valeur) + " (" + dateCourte(points[points.length - 1].date) + ")";
  let svg = '<svg class="graphique" viewBox="0 0 ' + L + " " + H + '" role="img" aria-label="' + texteSur(resume) + '">';

  // 3 lignes de repère, avec leur temps à gauche
  for (let k = 0; k <= 2; k++) {
    const valeur = basDonnees + k * (hautDonnees - basDonnees) / 2;
    if (k === 1 && hautDonnees === basDonnees) continue;
    const yy = y(valeur).toFixed(1);
    svg += '<line class="g-repere" x1="' + gauche + '" x2="' + (L - droite) + '" y1="' + yy + '" y2="' + yy + '"/>';
    svg += '<text class="g-texte" x="' + (gauche - 6) + '" y="' + yy + '" text-anchor="end" dominant-baseline="middle">' + formater(valeur) + "</text>";
  }

  // L'objectif, en pointillés
  if (objectif) {
    const yo = y(objectif).toFixed(1);
    svg += '<line class="g-objectif" x1="' + gauche + '" x2="' + (L - droite) + '" y1="' + yo + '" y2="' + yo + '"/>';
    svg += '<text class="g-texte g-objectif-texte" x="' + (L - droite) + '" y="' + (yo - 5) + '" text-anchor="end">' + t("suivi.gObjectif", "objectif {temps}", { temps: formater(objectif) }) + "</text>";
  }

  // La courbe et ses points
  const trace = points.map(function (p, i) { return (i === 0 ? "M" : "L") + x(i).toFixed(1) + " " + y(p.valeur).toFixed(1); }).join(" ");
  svg += '<path class="g-courbe" d="' + trace + '"/>';
  points.forEach(function (p, i) {
    svg += '<circle class="g-point' + (i === points.length - 1 ? " g-dernier" : "") + '" cx="' + x(i).toFixed(1) + '" cy="' + y(p.valeur).toFixed(1) + '" r="' + (i === points.length - 1 ? 5 : 3.5) + '"/>';
  });

  // La dernière valeur écrite près du dernier point, du côté où la courbe ne passe pas
  const dernier = points.length - 1;
  const yDernier = y(points[dernier].valeur);
  const courbeArriveDuHaut = points[dernier - 1].valeur > points[dernier].valeur;
  const yTexte = courbeArriveDuHaut ? Math.min(yDernier + 20, H - bas + 2) : Math.max(yDernier - 10, haut + 10);
  svg += '<text class="g-valeur" x="' + (x(dernier) - 4).toFixed(1) + '" y="' + yTexte.toFixed(1) + '" text-anchor="end">' + formater(points[dernier].valeur) + "</text>";

  // Les dates : la première et la dernière
  svg += '<text class="g-texte" x="' + gauche + '" y="' + (H - 8) + '">' + dateCourte(points[0].date) + "</text>";
  svg += '<text class="g-texte" x="' + (L - droite) + '" y="' + (H - 8) + '" text-anchor="end">' + dateCourte(points[dernier].date) + "</text>";
  return svg + "</svg>";
}

// Ce qu'on peut suivre sur les simulations complètes : le total, les 8 km de course, les stations, chaque station
function serieSimulation(choix) {
  return simulations.map(function (simulation) {
    let valeur = simulation.total;
    if (choix === "courses" || choix === "stations") {
      valeur = 0;
      simulation.temps.forEach(function (temps, i) {
        if ((i % 2 === 0) === (choix === "courses")) valeur += temps;
      });
    } else if (choix !== "total") {
      valeur = simulation.temps[Number(choix)];
    }
    return { date: simulation.date, valeur: valeur };
  });
}

function carteProgression(course) {
  if (simulations.length < 2) return "";
  let options = '<option value="total">' + t("suivi.gTotal", "Temps total") + "</option>" +
    '<option value="courses">' + t("suivi.gCourses", "Les 8 km de course") + "</option>" +
    '<option value="stations">' + t("commun.stations", "Stations") + "</option>";
  for (let i = 0; i < 8; i++) {
    options += '<option value="' + (2 * i + 1) + '">' + stations[i] + "</option>";
  }
  return '<div class="station"><h2>' + t("suivi.gProgression", "Ma progression") + "</h2>" +
    '<label><span class="sr-only">' + t("suivi.gQuoi", "Ce que montre le graphique") + '</span><select id="graphique-choix">' + options + "</select></label>" +
    '<div id="graphique-simulations"></div>' +
    '<p class="sous-titre">' + t("suivi.gLecture", "Chaque point est une simulation. Quand la courbe descend, tu vas plus vite.") + "</p></div>";
}

function dessinerProgression(course) {
  const menuChoix = document.getElementById("graphique-choix");
  if (menuChoix === null) return;
  function dessiner() {
    const choix = menuChoix.value;
    const objectif = (choix === "total" && course !== null && course.objectif) ? course.objectif : null;
    const titre = menuChoix.options[menuChoix.selectedIndex].text;
    document.getElementById("graphique-simulations").innerHTML = graphiqueLigne(serieSimulation(choix), objectif, titre, tempsAxe);
  }
  menuChoix.addEventListener("change", dessiner);
  dessiner();
}

// L'allure de course : les tests d'allure (page « Mes allures »), ramenés à une allure au km sur 5 km
function carteAllure() {
  const tests = lireTestsAllure();
  if (tests.length < 2) return "";
  const fauteuil = enFauteuil();
  const points = tests.map(function (test) { return { date: test.date, valeur: fauteuil ? test.secondes / test.distance : equivalent5k(test) / 5 }; });
  const titre = fauteuil ? t("suivi.gAllureFauteuil", "Mon allure de propulsion") : t("suivi.gAllure", "Mon allure de course");
  const lecture = fauteuil ? t("suivi.gAllureLectureFauteuil", "Tes tests de propulsion sur 1 km. <a href=\"allures.html\">Mes allures</a>")
    : t("suivi.gAllureLecture", "Tes tests d'allure, ramenés à ton allure sur 5 km. <a href=\"allures.html\">Mes allures</a>");
  return '<div class="station"><h2>' + titre + "</h2>" +
    graphiqueLigne(points, null, titre, function (s) { return tempsAxe(s) + "/km"; }) +
    '<p class="sous-titre">' + lecture + "</p></div>";
}

// Relais : les simulations de mes parties, rangées à part
let simulationsRelais = JSON.parse(localStorage.getItem("simulationsRelais")) || [];

function carteRelais() {
  if (simulationsRelais.length === 0) return "";
  const derniereRelais = simulationsRelais[simulationsRelais.length - 1];
  let html = '<div class="station"><h2>' + t("suivi.relaisTitre", "Mes parties de relais") + "</h2>";
  html += '<p class="temps-total">' + formaterChrono(derniereRelais.total) + "</p>";
  html += '<p class="sous-titre">' + dateEnLettres(derniereRelais.date) + " · " +
    derniereRelais.parties.map(function (numero) { return nomPartie(numero); }).join(" · ") + "</p>";
  // Le détail des 4 étapes de la dernière
  html += '<ul class="etapes">';
  let index = 0;
  for (const numero of derniereRelais.parties) {
    html += "<li><span>" + etapes[2 * numero] + "</span><span>" + formaterChrono(derniereRelais.temps[index]) + "</span></li>";
    html += "<li><span>" + etapes[2 * numero + 1] + "</span><span>" + formaterChrono(derniereRelais.temps[index + 1]) + "</span></li>";
    index += 2;
  }
  html += "</ul>";
  // La courbe, dès 2 simulations des mêmes parties
  const memesParties = simulationsRelais.filter(function (s) { return s.parties.join() === derniereRelais.parties.join(); });
  if (memesParties.length >= 2) {
    html += graphiqueLigne(memesParties.map(function (s) { return { date: s.date, valeur: s.total }; }), null, t("suivi.relaisTitre", "Mes parties de relais"), tempsAxe);
  }
  // Toutes mes simulations de relais
  html += '<details class="detail"><summary>' + t("suivi.relaisToutes", "Toutes mes simulations de relais ({n})", { n: simulationsRelais.length }) + '</summary><ul class="chiffres">';
  for (let i = simulationsRelais.length - 1; i >= 0; i--) {
    const simulation = simulationsRelais[i];
    html += "<li><span>" + dateEnLettres(simulation.date) + "</span><span><strong>" + formaterChrono(simulation.total) + "</strong>" +
      ' <button class="supprimer supprimer-relais" data-id="' + simulation.id + '" aria-label="' + t("suivi.supprimer", "Supprimer cette simulation") + '">×</button></span></li>';
  }
  html += "</ul></details></div>";
  return html;
}

function afficherSuivi() {
  if (simulations.length === 0 && simulationsRelais.length > 0) {
    // Seulement des simulations de relais : on montre leur carte
    zone.innerHTML = carteRelais() + carteAllure() + '<a href="simulation.html" class="bouton secondaire">' + t("simulation.nouvelle", "Nouvelle simulation") + "</a>";
    brancherSuppressions();
    return;
  }
  if (simulations.length === 0) {
    zone.innerHTML = '<div class="station"><h2>' + t("suivi.pasEncore", "Pas encore de simulation") + "</h2>" +
      "<p>" + t("suivi.pasEncoreTexte", "Fais une simulation complète avec le chrono : tu verras ici ta prédiction et ta progression.") + "</p>" +
      '<a href="simulation.html" class="bouton">' + t("suivi.lancer", "Lancer une simulation") + "</a></div>" + carteAllure();
    return;
  }

  const derniere = simulations[simulations.length - 1];
  const precedente = simulations.length >= 2 ? simulations[simulations.length - 2] : null;
  const course = JSON.parse(localStorage.getItem("course"));
  let html = carteRelais();

  // ===== 1. La prédiction (calculée dans commun.js) =====
  const resultat = calculerPrediction(simulations, course);
  html += '<div class="station"><h2>' + t("accueil.prediction", "Ma prédiction") + "</h2>";
  html += '<p class="temps-total">' + formaterDuree(resultat.temps) + "</p>";
  html += '<p class="sous-titre">' + resultat.explication + "</p>";
  if (course !== null && course.objectif !== undefined) {
    const ecartObjectif = resultat.temps - course.objectif;
    html += '<ul class="chiffres">';
    html += "<li><span>" + t("accueil.objectif", "Mon objectif") + "</span><strong>" + formaterDuree(course.objectif) + "</strong></li>";
    if (ecartObjectif <= 0) {
      html += '<li><span>' + t("accueil.ceRythme", "À ce rythme") + '</span><strong class="gain">' + t("accueil.atteint", "objectif atteint") + "</strong></li>";
    } else {
      const pourcentage = (ecartObjectif / resultat.temps * 100).toFixed(1).replace(".", langue === "fr" ? "," : ".");
      html += '<li><span>' + t("accueil.ilManque", "Il me manque") + '</span><strong class="perte">' + formaterEcart(ecartObjectif).slice(1) + "</strong></li>";
      html += "<li><span>" + t("suivi.chaqueEtape", "Soit sur chaque étape") + "</span><strong>" + t("suivi.plusVite", "{p} % plus vite", { p: pourcentage }) + "</strong></li>";
    }
    html += "</ul>";
  }
  html += "</div>";

  // ===== La courbe de progression, dès 2 simulations =====
  html += carteProgression(course);

  // ===== Mes points faibles =====
  const faibles = stationsFaibles();
  if (faibles.length > 0) {
    html += '<div class="station"><h2>' + t("suivi.pointsFaibles", "Mes points faibles") + '</h2><ul class="chiffres">';
    for (const station of faibles) {
      html += "<li><span>" + station.nom + '</span><strong class="perte">+' + Math.round(station.ecart * 100) + " %</strong></li>";
    }
    html += "</ul>";
    html += '<p class="sous-titre">' + t("suivi.faiblesTexte", "Par rapport à tes autres stations, d'après tes dernières simulations. Ton planning les travaille en priorité.") + "</p></div>";
  }

  // ===== 2. La dernière simulation =====
  html += '<div class="station"><h2>' + t("suivi.derniere", "Dernière simulation") + "</h2>";
  html += '<p class="temps-total">' + formaterChrono(derniere.total) + "</p>";
  html += '<p class="sous-titre">' + dateEnLettres(derniere.date);
  if (precedente !== null) {
    const ecartTotal = derniere.total - precedente.total;
    html += ' · <span class="' + (ecartTotal < 0 ? "gain" : "perte") + '">' + formaterEcart(ecartTotal) + "</span>" + t("simulation.precedente", " par rapport à la précédente");
  }
  html += "</p>";

  // Le détail des 16 étapes, replié
  html += '<details class="detail"><summary>' + t("simulation.detail", "Détail des 16 étapes") + '</summary><ul class="etapes">';
  for (let i = 0; i < etapes.length; i++) {
    // Le meilleur temps de l'étape, toutes simulations confondues
    let meilleur = simulations[0].temps[i];
    for (const simulation of simulations) {
      if (simulation.temps[i] < meilleur) meilleur = simulation.temps[i];
    }
    html += "<li><span>" + etapes[i];
    if (derniere.temps[i] === meilleur && simulations.length > 1) {
      html += '<small class="gain">' + t("suivi.meilleurTemps", "ton meilleur temps") + "</small>";
    } else if (simulations.length > 1) {
      html += "<small>" + t("suivi.meilleur", "meilleur : {temps}", { temps: formaterChrono(meilleur) }) + "</small>";
    }
    html += "</span><span>" + formaterChrono(derniere.temps[i]);
    if (precedente !== null) {
      const ecart = derniere.temps[i] - precedente.temps[i];
      html += '<small class="' + (ecart < 0 ? "gain" : "perte") + '">' + formaterEcart(ecart) + "</small>";
    }
    html += "</span></li>";
  }
  html += "</ul></details>";
  if (precedente === null) {
    html += '<p class="modifier">' + t("suivi.deuxieme", "Fais une deuxième simulation pour voir ta progression.") + "</p>";
  }
  html += "</div>";

  // ===== La courbe de mon allure de course, dès 2 tests =====
  html += carteAllure();

  // ===== 3. L'historique, replié =====
  html += '<details class="detail station"><summary>' + t("suivi.toutes", "Toutes mes simulations ({n})", { n: simulations.length }) + "</summary>";
  html += '<ul class="chiffres">';
  for (let i = simulations.length - 1; i >= 0; i--) {
    const simulation = simulations[i];
    html += "<li><span>" + dateEnLettres(simulation.date) + "</span><span><strong>" + formaterChrono(simulation.total) + "</strong>" +
      ' <button class="supprimer" data-id="' + simulation.id + '" aria-label="' + t("suivi.supprimer", "Supprimer cette simulation") + '">×</button></span></li>';
  }
  html += "</ul></details>";

  html += '<a href="simulation.html" class="bouton secondaire">' + t("simulation.nouvelle", "Nouvelle simulation") + "</a>";

  zone.innerHTML = html;

  dessinerProgression(course);
  brancherSuppressions();
}

// Les boutons « × » pour supprimer (simulations complètes et simulations de relais)
function brancherSuppressions() {
  for (const bouton of zone.querySelectorAll(".supprimer")) {
    bouton.addEventListener("click", function () {
      if (confirm(t("suivi.confirmer", "Supprimer cette simulation ?"))) {
        const id = Number(bouton.dataset.id);
        if (bouton.classList.contains("supprimer-relais")) {
          simulationsRelais = simulationsRelais.filter(function (simulation) { return simulation.id !== id; });
          localStorage.setItem("simulationsRelais", JSON.stringify(simulationsRelais));
        } else {
          simulations = simulations.filter(function (simulation) {
            return simulation.id !== id;
          });
          localStorage.setItem("simulations", JSON.stringify(simulations));
        }
        afficherSuivi();
      }
    });
  }
}

afficherSuivi();
