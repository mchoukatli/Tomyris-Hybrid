// ===== Le minuteur d'intervalles, pour les séances de fractionné =====
// Les durées arrivent dans l'adresse de la page : minuteur.html?rep=5&effort=180&recup=120
// effort=0 : l'effort se fait à la distance (par exemple 1 km) ; on appuie sur le bouton quand il est fini.
// À chaque changement de phase : la carte clignote et le téléphone vibre (pas de son).

const parametres = new URLSearchParams(location.search);
const repetitions = Number(parametres.get("rep")) || 5;
const dureeEffort = Number(parametres.get("effort")) || 0;
const dureeRecup = Number(parametres.get("recup")) || 90;
// Les séries : par exemple 2 × 8 répétitions, avec une récupération plus longue entre les deux
const parSerie = Number(parametres.get("serie")) || 0;
const dureePause = Number(parametres.get("pause")) || dureeRecup;
const distanceEffort = parametres.get("distance") || "1 km";
const allureCible = parametres.get("allure");   // par exemple "4:52" (par km), ou null
const tempsReps = [];                              // efforts à la distance : le temps de chaque répétition
const zoneAllure = parametres.get("zone");          // "vma", "vite", "seuil" ou "hyrox" : pour noter l'allure tenue à la fin
const allureBase = Number(parametres.get("base")) || null;

// 1. La liste des phases : 5 secondes pour se préparer, puis effort et récupération
// (pas de récupération après la dernière répétition)
const phases = [{ type: "depart", duree: 5, numero: 0 }];
for (let n = 1; n <= repetitions; n++) {
  phases.push({ type: "effort", duree: dureeEffort, numero: n });
  if (n < repetitions) {
    phases.push({ type: "recup", duree: parSerie > 0 && n % parSerie === 0 ? dureePause : dureeRecup, numero: n });
  }
}

const carte = document.getElementById("minuteur-carte");
const zoneRepetition = document.getElementById("minuteur-repetition");
const zonePhase = document.getElementById("minuteur-phase");
const zoneTemps = document.getElementById("minuteur-temps");
const zoneProgression = document.getElementById("minuteur-progression");
const zoneSuivante = document.getElementById("minuteur-suivante");
const zoneCible = document.getElementById("minuteur-cible");
const boutonPrincipal = document.getElementById("minuteur-bouton");
const boutonPause = document.getElementById("minuteur-pause");
const boutonArreter = document.getElementById("minuteur-arreter");
const lienFin = document.getElementById("minuteur-fin");

let indexPhase = -1;      // la phase en cours (-1 : pas encore commencé)
let debutPhase = 0;       // le moment où la phase a commencé, en millisecondes
let finPhase = 0;         // le moment où elle se termine
let enPause = false;
let tempsGarde = 0;       // pendant une pause : le temps restant (ou écoulé, pour un effort à la distance)
let boucle = null;

// 75 -> "1:15"
function formaterMinuteur(secondes) {
  const total = Math.max(0, Math.round(secondes));
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

function nomPhase(phase) {
  if (phase.type === "depart") return t("minuteur.prepare", "Prépare-toi");
  if (phase.type === "recup") return t("minuteur.recup", "Récupération");
  if (phase.duree > 0) return t("minuteur.rapide", "Rapide");
  return t("minuteur.distance", "{d} au rythme de course", { d: distanceEffort });
}

// 2. Le résumé avant de commencer : « 5 × 3:00 rapide · récupération 2:00 »
zoneRepetition.textContent = dureeEffort > 0
  ? t("minuteur.resume", "{n} × {effort} rapide · récupération {recup}", { n: repetitions, effort: formaterMinuteur(dureeEffort), recup: formaterMinuteur(dureeRecup) })
  : t("minuteur.resumeDistance", "{n} × {d} · récupération {recup}", { n: repetitions, d: distanceEffort, recup: formaterMinuteur(dureeRecup) });
if (parSerie > 0) {
  zoneRepetition.textContent += " · " + t("minuteur.series", "{pause} entre les séries de {n}", { n: parSerie, pause: formaterMinuteur(dureePause) });
}
zoneTemps.textContent = dureeEffort > 0 ? formaterMinuteur(dureeEffort) : "–";
if (allureCible !== null) {
  zoneCible.textContent = t("minuteur.cible", "Allure cible : {allure} par km", { allure: allureCible });
  zoneCible.hidden = false;
}
for (let n = 0; n < repetitions; n++) {
  zoneProgression.insertAdjacentHTML("beforeend", "<span></span>");
}

// 3. Le signal de changement de phase : la carte clignote, le téléphone vibre s'il le permet
function signal() {
  if ("vibrate" in navigator) {
    navigator.vibrate([250, 120, 250]);
  }
  carte.classList.remove("flash");
  void carte.offsetWidth;   // relance l'animation, même si elle vient de se jouer
  carte.classList.add("flash");
  setTimeout(function () {
    carte.classList.remove("flash");
  }, 800);
}

// 4. Afficher la phase en cours
function afficherPhase() {
  const phase = phases[indexPhase];
  carte.classList.toggle("phase-effort", phase.type === "effort");
  carte.classList.toggle("phase-recup", phase.type === "recup");
  zonePhase.textContent = nomPhase(phase);
  zoneRepetition.textContent = phase.numero > 0 ? t("minuteur.repetition", "Répétition {n} sur {total}", { n: phase.numero, total: repetitions }) : "";

  const suivante = phases[indexPhase + 1];
  if (suivante === undefined) {
    zoneSuivante.textContent = t("minuteur.derniere", "Dernière répétition, tiens bon !");
  } else {
    const duree = suivante.duree > 0 ? " · " + formaterMinuteur(suivante.duree) : "";
    zoneSuivante.textContent = t("minuteur.ensuite", "Ensuite : {phase}", { phase: nomPhase(suivante) + duree });
  }

  // La barre : une case par répétition
  const cases = zoneProgression.children;
  for (let n = 0; n < cases.length; n++) {
    cases[n].className = "";
    if (n + 1 < phase.numero || (n + 1 === phase.numero && phase.type === "recup")) cases[n].className = "fini";
    if (n + 1 === phase.numero && phase.type === "effort") cases[n].className = "en-cours";
  }

  // L'allure cible, seulement pendant les efforts (et avant de commencer)
  zoneCible.hidden = allureCible === null || phase.type === "recup";

  // Un effort à la distance : c'est toi qui dis quand il est fini
  boutonPrincipal.hidden = phase.duree > 0;
  boutonPrincipal.textContent = t("minuteur.fini", "J'ai fini la répétition");
}

// 5. Le temps qui passe : un compte à rebours, ou le temps écoulé pour un effort à la distance
function tic() {
  if (enPause) return;
  const phase = phases[indexPhase];
  if (phase.duree === 0) {
    zoneTemps.textContent = formaterMinuteur((Date.now() - debutPhase) / 1000);
    return;
  }
  const reste = (finPhase - Date.now()) / 1000;
  if (reste <= 0) {
    lancerPhase(indexPhase + 1);
    return;
  }
  zoneTemps.textContent = formaterMinuteur(Math.ceil(reste));
}

function lancerPhase(index) {
  indexPhase = index;
  if (indexPhase >= phases.length) {
    terminer();
    return;
  }
  debutPhase = Date.now();
  finPhase = debutPhase + phases[indexPhase].duree * 1000;
  afficherPhase();
  if (phases[indexPhase].type !== "depart") signal();
  tic();
}

// 6. Garder l'écran allumé pendant le minuteur (comme pour la simulation)
let verrouEcran = null;
async function garderEcranAllume() {
  if (!("wakeLock" in navigator)) return;
  try {
    verrouEcran = await navigator.wakeLock.request("screen");
  } catch (erreur) {
    console.log("Impossible de garder l'écran allumé : " + erreur.message);
  }
}
function libererEcran() {
  if (verrouEcran !== null) {
    verrouEcran.release();
    verrouEcran = null;
  }
}
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && boucle !== null && !enPause) {
    garderEcranAllume();
  }
});

// 7. Les boutons
boutonPrincipal.addEventListener("click", function () {
  if (indexPhase === -1) {
    // Démarrer
    document.body.classList.add("en-course");   // le menu disparaît, pour ne pas quitter la page par erreur
    boutonPause.hidden = false;
    boutonArreter.hidden = false;
    garderEcranAllume();
    boucle = setInterval(tic, 200);
    lancerPhase(0);
  } else if (!enPause) {
    // « J'ai fini la répétition » (effort à la distance) : on garde son temps
    tempsReps.push((Date.now() - debutPhase) / 1000);
    lancerPhase(indexPhase + 1);
  }
});

boutonPause.addEventListener("click", function () {
  const phase = phases[indexPhase];
  if (!enPause) {
    enPause = true;
    tempsGarde = phase.duree > 0 ? finPhase - Date.now() : Date.now() - debutPhase;
    carte.classList.add("en-pause");
    boutonPause.textContent = t("minuteur.reprendre", "Reprendre");
    libererEcran();
  } else {
    enPause = false;
    if (phase.duree > 0) {
      finPhase = Date.now() + tempsGarde;
    } else {
      debutPhase = Date.now() - tempsGarde;
    }
    carte.classList.remove("en-pause");
    boutonPause.textContent = t("minuteur.pause", "Pause");
    garderEcranAllume();
  }
});

boutonArreter.addEventListener("click", function () {
  terminer(true);
});

// 8. La fin : séance terminée, ou minuteur arrêté
function terminer(arrete) {
  clearInterval(boucle);
  boucle = null;
  libererEcran();
  document.body.classList.remove("en-course");
  carte.classList.remove("phase-effort", "phase-recup", "en-pause");
  boutonPrincipal.hidden = true;
  boutonPause.hidden = true;
  boutonArreter.hidden = true;
  lienFin.hidden = false;
  zoneRepetition.textContent = "";
  zoneSuivante.textContent = "";
  zoneTemps.textContent = "";
  if (arrete === true) {
    zonePhase.textContent = t("minuteur.arrete", "Minuteur arrêté");
  } else {
    zonePhase.textContent = t("minuteur.termine", "Terminé, bravo !");
    for (const morceau of zoneProgression.children) morceau.className = "fini";
    // Les efforts à la distance : le temps de chaque répétition, à comparer à l'allure cible
    if (tempsReps.length > 0) {
      let lignes = "";
      tempsReps.forEach(function (secondes, i) {
        lignes += "<li>" + t("minuteur.tempsRep", "Répétition {n} : {temps}", { n: i + 1, temps: formaterMinuteur(secondes) }) + "</li>";
      });
      zoneSuivante.innerHTML = "<ul class=\"temps-reps\">" + lignes + "</ul>";
    }
    signal();
    afficherBilan();
  }
}

// 9. Le bilan : l'allure tenue et le ressenti, pour ajuster les prochaines séances
// "4:52" -> 292 secondes
function lireAllure(texte) {
  const morceaux = /^(\d{1,2}):(\d{2})$/.exec(texte || "");
  return morceaux === null ? null : Number(morceaux[1]) * 60 + Number(morceaux[2]);
}

// "1 km" -> 1 ; "800 m" -> 0.8 ; sinon null
function distanceEnKm(texte) {
  const morceaux = /^([\d.,]+)\s*(km|m)$/.exec(texte.trim());
  if (morceaux === null) return null;
  const nombre = Number(morceaux[1].replace(",", "."));
  return morceaux[2] === "km" ? nombre : nombre / 1000;
}

function afficherBilan() {
  const cible = lireAllure(allureCible);
  if (cible === null || allureBase === null || !["vma", "vite", "seuil", "hyrox"].includes(zoneAllure)) return;

  // Effort à la distance : l'allure se calcule toute seule avec le temps de chaque répétition
  const km = distanceEnKm(distanceEffort);
  let allureCalculee = null;
  if (dureeEffort === 0 && km !== null && tempsReps.length > 0) {
    const moyenne = tempsReps.reduce(function (a, b) { return a + b; }, 0) / tempsReps.length;
    allureCalculee = moyenne / km;
  }

  const bilan = document.getElementById("minuteur-bilan");
  let html = "<h2>" + t("bilan.titre", "Comment ça s'est passé ?") + "</h2>";
  if (allureCalculee !== null) {
    html += '<p class="bilan-allure">' + t("bilan.calculee", "Ton allure moyenne : {allure} par km (cible {cible})", { allure: formaterMinuteur(allureCalculee), cible: allureCible }) + "</p>";
  } else {
    html += "<p>" + t("bilan.montre", "Ton allure moyenne sur les efforts rapides, d'après ta montre (facultatif) :") + "</p>" +
      '<div class="date-choix">' +
        '<input type="number" id="bilan-m" min="2" max="15" placeholder="min" inputmode="numeric" aria-label="' + t("aria.minutes", "Minutes") + '">' +
        '<input type="number" id="bilan-s" min="0" max="59" placeholder="s" inputmode="numeric" aria-label="' + t("aria.secondes", "Secondes") + '">' +
      "</div>";
  }
  html += "<p>" + t("bilan.ressenti", "Et à l'allure cible ({cible} par km), c'était :", { cible: allureCible }) + "</p>" +
    '<div class="choix-moi">' +
      '<button type="button" data-ressenti="-1" aria-pressed="false">' + t("bilan.facile", "Trop facile") + "</button>" +
      '<button type="button" data-ressenti="0" aria-pressed="false">' + t("bilan.juste", "Juste bien") + "</button>" +
      '<button type="button" data-ressenti="1" aria-pressed="false">' + t("bilan.dur", "Trop dur") + "</button>" +
    "</div>" +
    '<button type="button" id="bilan-enregistrer" disabled>' + t("bilan.enregistrer", "Enregistrer") + "</button>" +
    '<p id="bilan-message" role="status"></p>';
  bilan.innerHTML = html;
  bilan.hidden = false;

  let ressenti = null;
  const boutonEnregistrer = document.getElementById("bilan-enregistrer");
  for (const bouton of bilan.querySelectorAll("[data-ressenti]")) {
    bouton.addEventListener("click", function () {
      ressenti = Number(bouton.dataset.ressenti);
      for (const autre of bilan.querySelectorAll("[data-ressenti]")) autre.setAttribute("aria-pressed", String(autre === bouton));
      boutonEnregistrer.disabled = false;
    });
  }

  boutonEnregistrer.addEventListener("click", function () {
    let tenue = allureCalculee;
    if (tenue === null) {
      const minutes = document.getElementById("bilan-m").value;
      const secondes = document.getElementById("bilan-s").value;
      if (minutes !== "") {
        tenue = Number(minutes) * 60 + Number(secondes || 0);
        // Une allure réaliste : entre 2:30 et 15:00 par km
        if (!Number.isFinite(tenue) || tenue < 150 || tenue > 900 || Number(secondes) > 59) {
          document.getElementById("bilan-message").textContent = t("bilan.invalide", "Indique une allure valide, en minutes et en secondes par km, ou laisse vide.");
          return;
        }
      }
    }
    const seances = lireSeancesAllure();
    seances.push({ date: new Date().toISOString().slice(0, 10), zone: zoneAllure, base: allureBase, cible: cible, tenue: tenue === null ? null : Math.round(tenue), ressenti: ressenti });
    localStorage.setItem("seancesAllure", JSON.stringify(seances));

    // La prochaine séance de cette zone
    const prochaine = allureBase * ajustementAllure(zoneAllure);
    let message = t("bilan.prochaine", "C'est noté. Ta prochaine séance de ce type visera {allure} par km.", { allure: formaterMinuteur(prochaine) });
    if (zoneAllure === "hyrox") {
      message = t("bilan.prochaineHyrox", "C'est noté. Tes prochains enchaînements viseront environ {allure} par km.", { allure: formaterMinuteur(prochaine) });
    }
    bilan.innerHTML = "<h2>" + t("bilan.titre", "Comment ça s'est passé ?") + '</h2><p role="status">' + message + "</p>";
  });
}
