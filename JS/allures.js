// ===== La page « Mes allures » (Suivi) =====
// Les calculs sont dans commun.js (mesAllures, allureHyroxMesuree, allureObjectif) : cette page les affiche.

// 300 secondes par km -> "5:00"
function enAllure(secondes) {
  const total = Math.round(secondes);
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

// Une ligne de la liste des chiffres : "Footing" ... "6:15 – 6:45 /km"
function ligneChiffre(nom, valeur, detail) {
  return "<li><span>" + nom + (detail ? "<br><small>" + detail + "</small>" : "") + "</span><strong>" + valeur + "</strong></li>";
}

// 1500 secondes -> "25:00" (sous une heure), sinon "1:02:05"
function tempsCourt(secondes) {
  return secondes < 3600 ? enAllure(secondes) : formaterDuree(secondes);
}

function dateCourte(dateISO) {
  return new Date(dateISO + "T00:00:00").toLocaleDateString(localeDates, { day: "numeric", month: "long" });
}

function afficherTout() {
  const allures = mesAllures();
  const enFauteuil = familleAdaptive() === "assis";

  // 1. Mes allures d'entraînement
  const zoneActuelles = document.getElementById("allures-actuelles");
  if (enFauteuil) {
    zoneActuelles.innerHTML = "<p>" + t("allures.fauteuil", "En fauteuil, les allures au kilomètre ne s'appliquent pas : tes séances se règlent au ressenti et à la durée.") + "</p>";
  } else if (allures === null) {
    zoneActuelles.innerHTML = "<p>" + t("allures.aucune", "Pas encore d'allure : enregistre un test ci-dessous, ou indique ton temps sur 5 km dans ton profil.") + "</p>";
  } else {
    const source = allures.reference.source === "test"
      ? t("allures.sourceTest", "D'après ton test du {date} : {d} km en {temps}.", { date: dateCourte(allures.reference.test.date), d: allures.reference.test.distance, temps: tempsCourt(allures.reference.test.secondes) })
      : t("allures.sourceProfil", "D'après le temps sur 5 km de ton profil : {temps}.", { temps: tempsCourt(allures.reference.temps5k) });
    zoneActuelles.innerHTML = '<p class="modifier">' + source + "</p>" +
      '<ul class="chiffres">' +
      ligneChiffre(t("allures.footing", "Footing"), enAllure(allures.enduranceMin) + " – " + enAllure(allures.enduranceMax), t("allures.footingDetail", "endurance, récupération")) +
      ligneChiffre(t("allures.court", "Fractionné court"), enAllure(allures.vite), t("allures.courtDetail", "1 à 2 minutes rapides")) +
      ligneChiffre(t("allures.long", "Fractionné long"), enAllure(allures.seuil), t("allures.longDetail", "3 minutes et plus")) +
      ligneChiffre(t("allures.hyrox", "Course Hyrox, aujourd'hui"), enAllure(allures.hyroxActuelle), allures.hyroxMesuree ? t("allures.mesuree", "mesurée en simulation") : t("allures.estimee", "estimée, en attendant une simulation")) +
      (allures.hyroxObjectif !== null ? ligneChiffre(t("allures.hyroxObjectif", "Course Hyrox, objectif"), enAllure(allures.hyroxObjectif), t("allures.versObjectif", "ton cap pour le jour J")) : "") +
      "</ul>" +
      '<p class="modifier">' + t("allures.parKm", "Toutes les allures sont en minutes par kilomètre.") + "</p>";
  }

  // 3. Mes tests, du plus récent au plus ancien, avec le gain par rapport au précédent
  const tests = lireTestsAllure();
  const zoneTests = document.getElementById("allures-tests");
  if (tests.length === 0) {
    zoneTests.innerHTML = "";
  } else {
    let lignes = "";
    for (let i = tests.length - 1; i >= 0; i--) {
      const test = tests[i];
      let gain = "";
      if (i > 0) {
        const ecart = equivalent5k(test) - equivalent5k(tests[i - 1]);   // sur 5 km, en secondes
        gain = ecart < 0
          ? ' <span class="gain">−' + tempsCourt(-ecart) + "</span>"
          : ' <span class="perte">+' + tempsCourt(ecart) + "</span>";
      }
      lignes += ligneChiffre(dateCourte(test.date) + " · " + test.distance + " km", tempsCourt(test.secondes) + gain,
        t("allures.allureTest", "{allure} par km", { allure: enAllure(test.secondes / test.distance) }));
    }
    zoneTests.innerHTML = "<h2>" + t("allures.mesTests", "Mes tests") + '</h2><div class="station"><ul class="chiffres">' + lignes + "</ul>" +
      '<p class="modifier">' + t("allures.gainExplication", "En vert, le temps gagné sur 5 km par rapport au test précédent.") + "</p></div>";
  }

  // 4. Mon allure en Hyrox, d'après les simulations
  const zoneHyrox = document.getElementById("allures-hyrox");
  const mesuree = allureHyroxMesuree();
  if (enFauteuil || (familleAdaptive() !== null && mesuree === null && simulationsCompletes().length > 0)) {
    zoneHyrox.innerHTML = "<p>" + t("allures.hyroxAdaptive", "Avec ta division, les segments de course ne font pas 1 km : l'allure au kilomètre ne se mesure pas ici. Compare plutôt tes temps de segment dans tes simulations.") + "</p>";
  } else if (mesuree === null) {
    zoneHyrox.innerHTML = "<p>" + t("allures.sansSimulation", 'Fais une simulation complète avec le <a href="simulation.html">chrono</a> : l\'appli mesurera ton allure réelle avec les jambes fatiguées par les stations.') + "</p>";
  } else {
    let conseil;
    if (mesuree.perte > 0.08) {
      conseil = t("allures.conseilPerte", "Tu ralentis nettement en fin de course : les enchaînements (1 km + une station) sont ta priorité, pour apprendre à courir avec les jambes lourdes.");
    } else if (mesuree.perte > 0.03) {
      conseil = t("allures.conseilMoyen", "Tu ralentis un peu en fin de course : c'est normal. Les enchaînements t'aideront à tenir ton allure jusqu'au bout.");
    } else {
      conseil = t("allures.conseilBien", "Ton allure tient bien jusqu'au bout : tu peux viser un objectif un peu plus ambitieux.");
    }
    zoneHyrox.innerHTML = '<ul class="chiffres">' +
      ligneChiffre(t("allures.moyenne8", "Moyenne des 8 runs"), enAllure(mesuree.allure), mesuree.nombre > 1 ? t("allures.deuxSimus", "sur tes 2 dernières simulations") : t("allures.uneSimu", "sur ta dernière simulation")) +
      ligneChiffre(t("allures.debut", "Runs 1 et 2"), enAllure(mesuree.debut)) +
      ligneChiffre(t("allures.fin", "Runs 7 et 8"), enAllure(mesuree.fin)) +
      ligneChiffre(t("allures.ralentissement", "Ralentissement"), (mesuree.perte >= 0 ? "+" : "") + Math.round(mesuree.perte * 100) + " %") +
      "</ul><p>" + conseil + "</p>";
  }

  // 5. Mon objectif : l'allure de run nécessaire et le chemin qu'il reste
  const zoneObjectif = document.getElementById("allures-objectif");
  const objectif = allureObjectif();
  if (objectif === null) {
    zoneObjectif.innerHTML = "<p>" + t("allures.sansObjectif", 'Fixe un objectif de temps sur ton <a href="mon-parcours.html">Accueil</a> : l\'appli calculera l\'allure de run qu\'il te faut, et tes séances s\'en rapprocheront.') + "</p>";
  } else {
    const part = Math.round(objectif.part * 100);
    let html = '<ul class="chiffres">' +
      ligneChiffre(t("allures.tempsVise", "Temps visé"), formaterDuree(objectif.objectif)) +
      ligneChiffre(t("allures.allureNecessaire", "Allure de run nécessaire"), enAllure(objectif.allure),
        objectif.partMesuree ? t("allures.partMesuree", "avec {p} % du temps passé à courir, comme dans ta dernière simulation", { p: part }) : t("allures.partEstimee", "avec environ {p} % du temps passé à courir", { p: part }));
    if (allures !== null && !enFauteuil) {
      const reste = Math.round(allures.hyroxActuelle - objectif.allure);   // en secondes par km
      html += ligneChiffre(t("allures.aujourdhui", "Aujourd'hui"), enAllure(allures.hyroxActuelle),
        reste > 0 ? t("allures.resteGagner", "encore {s} secondes par km à gagner", { s: reste }) : t("allures.dejaLa", "tu tiens déjà l'allure de ton objectif"));
    }
    html += "</ul>";
    if (allures !== null && allures.objectifTropRapide) {
      html += '<p class="adaptation">' + t("allures.tropRapide", "Cet objectif demande de courir chaque kilomètre plus vite que ton allure sur 5 km, stations comprises. Fixe-toi d'abord un objectif intermédiaire : tes séances visent ton allure sur 5 km en attendant.") + "</p>";
    }
    zoneObjectif.innerHTML = html;
  }
}
afficherTout();

// 2. Enregistrer un test
document.getElementById("test-enregistrer").addEventListener("click", function () {
  const distance = Number(document.getElementById("test-distance").value);
  const minutes = Number(document.getElementById("test-m").value);
  const secondes = Number(document.getElementById("test-s").value);
  const total = minutes * 60 + secondes;
  const zoneErreur = document.getElementById("test-erreur");
  // Un temps réaliste : entre 2:30 et 20:00 par km
  if (!Number.isFinite(total) || total < distance * 150 || total > distance * 1200 || secondes > 59) {
    zoneErreur.textContent = t("allures.tempsInvalide", "Indique un temps valide, en minutes et en secondes.");
    zoneErreur.hidden = false;
    return;
  }
  zoneErreur.hidden = true;
  const tests = lireTestsAllure();
  tests.push({ date: new Date().toISOString().slice(0, 10), distance: distance, secondes: total });
  localStorage.setItem("testsAllure", JSON.stringify(tests));
  document.getElementById("test-m").value = "";
  document.getElementById("test-s").value = "";
  afficherTout();
  document.getElementById("allures-actuelles").scrollIntoView({ behavior: "smooth" });
});
