// localStorage "plan" = { vitesse: true | false, stations: [{ nom, total, unite, pas, partA, partB, estimation }], moi: "A" | "B" (facultatif) }
// Un plan peut aussi arriver par un lien envoyé par son binôme : plan.html#p=...

// Les 8 stations, pour vérifier un plan reçu par lien (on ne fait jamais confiance à ce qui arrive dans une adresse)
const stationsDuo = {
  "SkiErg": { total: 1000, unite: "m", pas: 50 },
  "Sled push": { total: 50, unite: "m", pas: 12.5 },
  "Sled pull": { total: 50, unite: "m", pas: 12.5 },
  "Burpee broad jumps": { total: 80, unite: "m", pas: 10 },
  "Rameur": { total: 1000, unite: "m", pas: 50 },
  "Farmers carry": { total: 200, unite: "m", pas: 50 },
  "Fentes sandbag": { total: 100, unite: "m", pas: 10 },
  "Wall balls": { total: 100, unite: "rep", pas: 5 }
};

const infos = document.getElementById("infos");
const zone = document.getElementById("plan");
const zoneMoi = document.getElementById("plan-moi");
const zoneRecu = document.getElementById("plan-recu");
const zonePartage = document.getElementById("plan-partage");

function nombre(n) {
  return langue === "fr" ? String(n).replace(".", ",") : String(n);
}

// ===== 1. Le lien de partage : le plan rangé dans l'adresse, sans compte ni serveur =====

// Plan -> lien
function planVersLien(plan) {
  const compact = { v: 1, x: plan.vitesse ? 1 : 0, s: plan.stations.map(function (s) { return [s.nom, s.partA, s.estimation]; }) };
  return location.href.split("#")[0] + "#p=" + objetVersCode(compact);
}

// Texte de l'adresse -> plan vérifié, ou null si le lien est abîmé
function lienVersPlan(code) {
  try {
    const compact = codeVersObjet(code);
    if (compact === null || compact.v !== 1 || !Array.isArray(compact.s) || compact.s.length === 0 || compact.s.length > 8) {
      return null;
    }
    const stations = [];
    for (const [nom, partA, estimation] of compact.s) {
      const ref = stationsDuo[nom];
      if (ref === undefined || typeof partA !== "number" || partA < 0 || partA > ref.total || (partA / ref.pas) % 1 !== 0) {
        return null;
      }
      if (estimation !== "–" && !/^\d{1,3} min \d{2}$/.test(estimation)) {
        return null;
      }
      stations.push({ nom: nom, total: ref.total, unite: ref.unite, pas: ref.pas, partA: partA, partB: ref.total - partA, estimation: estimation });
    }
    return { vitesse: compact.x === 1, stations: stations };
  } catch (erreur) {
    return null;
  }
}

// ===== 2. L'affichage du plan =====

function afficherPlan(plan, recu) {
  zone.innerHTML = "";
  zoneMoi.innerHTML = "";
  zoneRecu.innerHTML = "";
  zonePartage.innerHTML = "";
  document.getElementById("refaire").hidden = recu;   // « Refaire le calcul » : seulement pour son propre plan

  if (recu) {
    infos.textContent = t("plan.recu", "Voici le plan de course que ton binôme t'a envoyé.");
  } else if (plan.vitesse) {
    infos.textContent = t("plan.vitesse", "Plan calculé en mode priorité vitesse.");
  } else {
    infos.textContent = t("plan.egal", "Plan calculé à temps d'effort égal.");
  }

  // « Je suis A / Je suis B » : chacun voit sa part sur son téléphone
  zoneMoi.innerHTML = "<p>" + t("plan.quiEsTu", "Qui es-tu dans ce plan ?") + "</p>" +
    '<div class="choix-moi">' +
      '<button type="button" data-moi="A" aria-pressed="' + (plan.moi === "A") + '">' + t("plan.jeSuisA", "Je suis A") + "</button>" +
      '<button type="button" data-moi="B" aria-pressed="' + (plan.moi === "B") + '">' + t("plan.jeSuisB", "Je suis B") + "</button>" +
    "</div>";
  for (const bouton of zoneMoi.querySelectorAll("button")) {
    bouton.addEventListener("click", function () {
      plan.moi = bouton.dataset.moi;
      if (!recu) {
        localStorage.setItem("plan", JSON.stringify(plan));
      }
      afficherPlan(plan, recu);
    });
  }

  for (const station of plan.stations) {
    const commence = (station.partA >= station.partB) ? "A" : "B";
    const u = " " + station.unite;

    let contenu = "<h2>" + t("station." + station.nom, station.nom) + " – " + station.total + u + "</h2>";
    contenu += "<p><strong>" + t("plan.commence", "{qui} commence.", { qui: commence }) + "</strong></p>";
    if (plan.moi === "A" || plan.moi === "B") {
      const maPart = plan.moi === "A" ? station.partA : station.partB;
      const autrePart = plan.moi === "A" ? station.partB : station.partA;
      contenu += '<p class="ma-part">' + t("plan.toi", "Toi : {part}", { part: nombre(maPart) + u }) + "</p>";
      contenu += "<p>" + t("plan.binome", "Ton binôme : {part}, en blocs de {pas}.", { part: nombre(autrePart) + u, pas: nombre(station.pas) + u }) + "</p>";
    } else {
      contenu += "<p>" + t("plan.parts", "A : {a}, B : {b}, en blocs de {pas}.", { a: nombre(station.partA) + u, b: nombre(station.partB) + u, pas: nombre(station.pas) + u }) + "</p>";
    }
    if (station.estimation !== "–") {
      contenu += "<p>" + t("plan.estime", "Temps estimé : {temps}", { temps: station.estimation }) + "</p>";
    }

    const carte = document.createElement("div");
    carte.className = "station";
    carte.innerHTML = contenu;
    zone.appendChild(carte);
  }

  if (recu) {
    afficherRecu(plan);
  } else {
    afficherPartage(plan);
  }
}

// ===== 3. Plan reçu : le garder sur son téléphone =====

function afficherRecu(plan) {
  const dejaUnPlan = localStorage.getItem("plan") !== null;
  let contenu = '<button type="button" id="garder-plan">' + t("plan.garder", "Garder ce plan sur mon téléphone") + "</button>";
  if (dejaUnPlan) {
    contenu += '<p class="modifier">' + t("plan.remplace", "Il remplacera le plan déjà enregistré sur ce téléphone.") + "</p>";
  }
  if (!parcoursTermine) {
    contenu += "<p>" + t("plan.pasEncore", "Tu ne prépares pas encore ta course avec Tomyris Hybrid ? Réponds à quelques questions, en duo, et ton plan t'attendra.") + "</p>" +
      '<a href="../index.html" class="bouton secondaire">' + t("plan.commencer", "Commencer") + "</a>";
  }
  zoneRecu.innerHTML = contenu;

  document.getElementById("garder-plan").addEventListener("click", function () {
    localStorage.setItem("plan", JSON.stringify(plan));
    history.replaceState(null, "", location.href.split("#")[0]);   // on retire le plan de l'adresse
    afficherPlan(plan, false);
    infos.textContent = t("plan.garde", "C'est enregistré : ce plan est maintenant le tien.");
  });
}

// ===== 4. Son propre plan : l'envoyer à son binôme =====

function afficherPartage(plan) {
  zonePartage.innerHTML = '<button type="button" id="envoyer-plan">' + t("plan.envoyer", "Envoyer le plan à mon binôme") + "</button>" +
    '<p class="modifier">' + t("plan.envoyerAide", "Ton binôme reçoit un lien : il ou elle voit le même plan et peut le garder sur son téléphone, sans compte.") + "</p>" +
    '<p id="plan-message" role="status"></p>';

  document.getElementById("envoyer-plan").addEventListener("click", function () {
    partagerLien(planVersLien(plan), t("planPage.2", "Notre plan de course"), t("plan.messagePartage", "Notre plan de course Hyrox en duo :"), document.getElementById("plan-message"));
  });
}

// ===== 5. Au chargement : un plan reçu par lien, sinon le plan enregistré =====

// Un nouveau lien ouvert alors que la page est déjà affichée : on recharge pour le lire
window.addEventListener("hashchange", function () {
  location.reload();
});

const codeRecu = location.hash.startsWith("#p=") ? location.hash.slice(3) : null;
const texte = localStorage.getItem("plan");

if (codeRecu !== null) {
  const planRecu = lienVersPlan(codeRecu);
  if (planRecu === null) {
    infos.innerHTML = t("plan.lienAbime", "Ce lien de plan est incomplet ou abîmé. Demande à ton binôme de te le renvoyer.");
  } else {
    afficherPlan(planRecu, true);
  }
} else if (texte === null) {
  infos.innerHTML = t("plan.aucun", "Aucun plan enregistré pour l'instant.") + ' <a href="repartiteur.html">' + t("accueil.calculerPartage", "Calculer notre partage") + "</a>";
} else {
  afficherPlan(JSON.parse(texte), false);
}
