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

// « · ajustée d'après tes séances (−3 s) », quand l'allure tenue en séance a modifié l'allure de base
function texteAjuste(allure, base) {
  const ecart = Math.round(allure - base);
  if (ecart === 0) return "";
  return " · " + t("allures.ajustee", "ajustée d'après tes séances ({ecart} s)", { ecart: (ecart < 0 ? "−" : "+") + Math.abs(ecart) });
}

function dateCourte(dateISO) {
  return new Date(dateISO + "T00:00:00").toLocaleDateString(localeDates, { day: "numeric", month: "long" });
}

function afficherTout() {
  const allures = mesAllures();
  const fauteuil = enFauteuil();

  // 1. Mes allures d'entraînement
  const zoneActuelles = document.getElementById("allures-actuelles");
  if (allures === null && fauteuil) {
    zoneActuelles.innerHTML = "<p>" + t("allures.aucuneFauteuil", "Pas encore d'allure : fais un test de propulsion sur 1 km et enregistre-le ci-dessous.") + "</p>";
  } else if (allures === null) {
    zoneActuelles.innerHTML = "<p>" + t("allures.aucune", "Pas encore d'allure : enregistre un test ci-dessous, ou indique ton temps sur 5 km dans ton profil.") + "</p>";
  } else {
    let source;
    if (fauteuil) {
      source = t("allures.sourceFauteuil", "D'après ton test du {date} : 1 km de propulsion en {temps}.", { date: dateCourte(allures.reference.test.date), temps: tempsCourt(allures.reference.test.secondes) });
    } else if (allures.reference.source === "test") {
      source = t("allures.sourceTest", "D'après ton test du {date} : {d} km en {temps}.", { date: dateCourte(allures.reference.test.date), d: allures.reference.test.distance, temps: tempsCourt(allures.reference.test.secondes) });
    } else {
      source = t("allures.sourceProfil", "D'après le temps sur 5 km de ton profil : {temps}.", { temps: tempsCourt(allures.reference.temps5k) });
    }
    zoneActuelles.innerHTML = '<p class="modifier">' + source + "</p>" +
      '<ul class="chiffres">' +
      (fauteuil
        ? ligneChiffre(t("allures.propulsionFacile", "Propulsion facile"), enAllure(allures.enduranceMin) + " – " + enAllure(allures.enduranceMax), t("allures.footingDetail", "endurance, récupération"))
        : ligneChiffre(t("allures.footing2", "Endurance fondamentale (EF)"), enAllure(allures.enduranceMin) + " – " + enAllure(allures.enduranceMax), t("allures.footingDetail", "endurance, récupération"))) +
      ligneChiffre(fauteuil ? t("allures.vmaFauteuil", "Effort très court") : t("allures.vma", "VMA estimée"), enAllure(allures.vma),
        (fauteuil ? "" : t("allures.vmaDetail", "{v} km/h, efforts de 30 secondes à 1 minute", { v: (3600 / allures.vma).toLocaleString(localeDates, { maximumFractionDigits: 1 }) })) + texteAjuste(allures.vma, allures.vmaBase)) +
      ligneChiffre(t("allures.court2", "VMA longue"), enAllure(allures.vite), t("allures.courtDetail2", "efforts de 2 à 4 minutes") + texteAjuste(allures.vite, allures.viteBase)) +
      ligneChiffre(t("allures.long2", "Seuil"), enAllure(allures.seuil), t("allures.longDetail2", "efforts de 5 à 20 minutes") + texteAjuste(allures.seuil, allures.seuilBase)) +
      ligneChiffre(fauteuil ? t("allures.hyroxFauteuil", "Propulsion Hyrox, aujourd'hui") : t("allures.hyrox", "Course Hyrox, aujourd'hui"), enAllure(allures.hyroxActuelle), allures.hyroxMesuree ? t("allures.mesuree", "mesurée en simulation") : t("allures.estimee", "estimée, en attendant une simulation")) +
      (allures.hyroxObjectif !== null ? ligneChiffre(fauteuil ? t("allures.hyroxObjectifFauteuil", "Propulsion Hyrox, objectif") : t("allures.hyroxObjectif", "Course Hyrox, objectif"), enAllure(allures.hyroxObjectif), t("allures.versObjectif", "ton cap pour le jour J")) : "") +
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
        // En course : l'écart sur 5 km ; en fauteuil : l'écart sur le test de 1 km (en secondes)
        const ecart = fauteuil ? test.secondes - tests[i - 1].secondes : equivalent5k(test) - equivalent5k(tests[i - 1]);
        gain = ecart < 0
          ? ' <span class="gain">−' + tempsCourt(-ecart) + "</span>"
          : ' <span class="perte">+' + tempsCourt(ecart) + "</span>";
      }
      lignes += ligneChiffre(dateCourte(test.date) + " · " + test.distance + " km" + (fauteuil ? " " + t("allures.enFauteuil", "en fauteuil") : ""), tempsCourt(test.secondes) + gain,
        t("allures.allureTest", "{allure} par km", { allure: enAllure(test.secondes / test.distance) }));
    }
    zoneTests.innerHTML = "<h2>" + t("allures.mesTests", "Mes tests") + '</h2><div class="station"><ul class="chiffres">' + lignes + "</ul>" +
      '<p class="modifier">' + (fauteuil ? t("allures.gainExplicationFauteuil", "En vert, le temps gagné sur 1 km par rapport au test précédent.")
        : t("allures.gainExplication", "En vert, le temps gagné sur 5 km par rapport au test précédent.")) + "</p></div>";
  }

  // 4. Mon allure en Hyrox, d'après les simulations
  const zoneHyrox = document.getElementById("allures-hyrox");
  const mesuree = allureHyroxMesuree();
  if (familleAdaptive() !== null && mesuree === null && simulationsCompletes().length > 0) {
    zoneHyrox.innerHTML = "<p>" + t("allures.hyroxAdaptive", "Avec ta division, les segments de course ne font pas 1 km : l'allure au kilomètre ne se mesure pas ici. Compare plutôt tes temps de segment dans tes simulations.") + "</p>";
  } else if (mesuree === null && fauteuil) {
    zoneHyrox.innerHTML = "<p>" + t("allures.sansSimulationFauteuil", 'Fais une simulation complète avec le <a href="simulation.html">chrono</a> : l\'appli mesurera ton allure de propulsion réelle, avec les bras fatigués par les stations.') + "</p>";
  } else if (mesuree === null) {
    zoneHyrox.innerHTML = "<p>" + t("allures.sansSimulation", 'Fais une simulation complète avec le <a href="simulation.html">chrono</a> : l\'appli mesurera ton allure réelle avec les jambes fatiguées par les stations.') + "</p>";
  } else {
    let conseil;
    if (fauteuil && mesuree.perte > 0.03) {
      conseil = t("allures.conseilFauteuil", "Tu ralentis en fin de course : les enchaînements (1 km de propulsion + une station) t'apprendront à garder ton allure avec les bras fatigués.");
    } else if (mesuree.perte > 0.08) {
      conseil = t("allures.conseilPerte", "Tu ralentis nettement en fin de course : les enchaînements (1 km + une station) sont ta priorité, pour apprendre à courir avec les jambes lourdes.");
    } else if (mesuree.perte > 0.03) {
      conseil = t("allures.conseilMoyen", "Tu ralentis un peu en fin de course : c'est normal. Les enchaînements t'aideront à tenir ton allure jusqu'au bout.");
    } else {
      conseil = t("allures.conseilBien", "Ton allure tient bien jusqu'au bout : tu peux viser un objectif un peu plus ambitieux.");
    }
    zoneHyrox.innerHTML = '<ul class="chiffres">' +
      ligneChiffre(fauteuil ? t("allures.moyenne8Fauteuil", "Moyenne des 8 segments") : t("allures.moyenne8", "Moyenne des 8 runs"), enAllure(mesuree.allure), mesuree.nombre > 1 ? t("allures.deuxSimus", "sur tes 2 dernières simulations") : t("allures.uneSimu", "sur ta dernière simulation")) +
      ligneChiffre(fauteuil ? t("allures.debutFauteuil", "Segments 1 et 2") : t("allures.debut", "Runs 1 et 2"), enAllure(mesuree.debut)) +
      ligneChiffre(fauteuil ? t("allures.finFauteuil", "Segments 7 et 8") : t("allures.fin", "Runs 7 et 8"), enAllure(mesuree.fin)) +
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
      (fauteuil
        ? ligneChiffre(t("allures.allureNecessaireFauteuil", "Allure de propulsion nécessaire"), enAllure(objectif.allure),
          objectif.partMesuree ? t("allures.partMesureeFauteuil", "avec {p} % du temps passé à pousser, comme dans ta dernière simulation", { p: part }) : t("allures.partEstimeeFauteuil", "avec environ {p} % du temps passé à pousser", { p: part }))
        : ligneChiffre(t("allures.allureNecessaire", "Allure de run nécessaire"), enAllure(objectif.allure),
          objectif.partMesuree ? t("allures.partMesuree", "avec {p} % du temps passé à courir, comme dans ta dernière simulation", { p: part }) : t("allures.partEstimee", "avec environ {p} % du temps passé à courir", { p: part })));
    if (allures !== null) {
      const reste = Math.round(allures.hyroxActuelle - objectif.allure);   // en secondes par km
      html += ligneChiffre(t("allures.aujourdhui", "Aujourd'hui"), enAllure(allures.hyroxActuelle),
        reste > 0 ? t("allures.resteGagner", "encore {s} secondes par km à gagner", { s: reste }) : t("allures.dejaLa", "tu tiens déjà l'allure de ton objectif"));
    }
    html += "</ul>";
    if (allures !== null && allures.objectifTropRapide && fauteuil) {
      html += '<p class="adaptation">' + t("allures.tropRapideFauteuil", "Cet objectif demande de pousser chaque kilomètre plus vite que ton test sur 1 km, stations comprises. Fixe-toi d'abord un objectif intermédiaire : tes séances visent l'allure de ton test en attendant.") + "</p>";
    } else if (allures !== null && allures.objectifTropRapide) {
      html += '<p class="adaptation">' + t("allures.tropRapide", "Cet objectif demande de courir chaque kilomètre plus vite que ton allure sur 5 km, stations comprises. Fixe-toi d'abord un objectif intermédiaire : tes séances visent ton allure sur 5 km en attendant.") + "</p>";
    }
    zoneObjectif.innerHTML = html;
  }
}
// En fauteuil : un test de 1 km de propulsion, et l'explication du calcul qui va avec
if (enFauteuil()) {
  document.getElementById("test-distance").innerHTML = '<option value="1">' + t("allures.unKmFauteuil", "1 km en fauteuil") + "</option>";
  document.getElementById("test-aide").textContent = t("allures.testAideFauteuil", "Un test toutes les 5 semaines est prévu dans ton planning : 1 km de propulsion à fond, sur un parcours plat et lisse, toujours le même.");
  document.getElementById("allures-calcul").innerHTML =
    "<summary>" + t("allures.calculTitre", "Comment c'est calculé") + "</summary>" +
    "<p>" + t("allures.calculFauteuil1", "Tout part de ton test de propulsion sur 1 km, la distance d'un segment de la course.") + "</p>" +
    "<p>" + t("allures.calculFauteuil2b", "La propulsion facile se fait 25 à 40 % plus lentement que ton test, les efforts très courts un peu plus vite (97 %), les efforts de 2 à 4 minutes à peu près à la même allure (102 %), et le seuil plus lentement (113 %). Sans simulation, ton allure Hyrox est estimée à 115 % de ton test.") + "</p>" +
    "<p>" + t("allures.calculFauteuil3", "Ces écarts sont des repères de départ, pas des règles : après chaque fractionné, ton ressenti et ton allure tenue les ajustent.") + "</p>";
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
  // Les tests de l'autre mode (course ou fauteuil) restent enregistrés à côté
  const tousLesTests = JSON.parse(localStorage.getItem("testsAllure")) || [];
  const nouveau = { date: new Date().toISOString().slice(0, 10), distance: distance, secondes: total };
  if (enFauteuil()) nouveau.mode = "fauteuil";
  tousLesTests.push(nouveau);
  localStorage.setItem("testsAllure", JSON.stringify(tousLesTests));
  document.getElementById("test-m").value = "";
  document.getElementById("test-s").value = "";
  afficherTout();
  document.getElementById("allures-actuelles").scrollIntoView({ behavior: "smooth" });
});
