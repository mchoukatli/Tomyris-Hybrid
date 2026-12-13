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
    zone.innerHTML = carteRelais() + '<a href="simulation.html" class="bouton secondaire">' + t("simulation.nouvelle", "Nouvelle simulation") + "</a>";
    brancherSuppressions();
    return;
  }
  if (simulations.length === 0) {
    zone.innerHTML = '<div class="station"><h2>' + t("suivi.pasEncore", "Pas encore de simulation") + "</h2>" +
      "<p>" + t("suivi.pasEncoreTexte", "Fais une simulation complète avec le chrono : tu verras ici ta prédiction et ta progression.") + "</p>" +
      '<a href="simulation.html" class="bouton">' + t("suivi.lancer", "Lancer une simulation") + "</a></div>";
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
