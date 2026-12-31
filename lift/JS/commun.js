// ===== Les outils partagés par toutes les pages =====

// L'accueil est à la racine de lift, les autres pages sont dans HTML
const dansHtml = location.pathname.includes("/HTML/");
const racine = dansHtml ? "../" : "";
const pageActuelle = location.pathname.split("/").pop() || "index.html";

// ----- Les données : toutes les clés commencent par « lift- » -----
// Hybrid est sur le même site : ce préfixe évite de mélanger les deux applications
function lire(cle, parDefaut) {
  const texte = localStorage.getItem(cle);
  return texte === null ? parDefaut : JSON.parse(texte);
}

function enregistrer(cle, valeur) {
  localStorage.setItem(cle, JSON.stringify(valeur));
}

// Le journal : toutes les séances terminées, de la plus ancienne à la plus récente
// { id, date, code, nom, exercices: [{ nom, note, faites: [{ charge, reps, ressenti, echauffement }] }] }
function lireJournal() {
  return lire("lift-journal", []);
}

// ----- Le thème : clair, sombre, ou comme le téléphone -----
const themeChoisi = localStorage.getItem("lift-theme");
if (themeChoisi !== null) {
  document.documentElement.dataset.theme = themeChoisi;
}

// ----- Les textes -----
// Empêcher un texte écrit par l'utilisateur d'être lu comme du HTML
function texteSur(texte) {
  return String(texte).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Les noms des séances et des exercices tout prêts sont traduits ; les autres restent tels quels
function nomExercice(nom) {
  return texteSur(t("exo." + nom, nom));
}

function nomSeance(seance) {
  return texteSur(t("seance." + seance.code, seance.nom));
}

// "10 par bras" -> "10 per arm" en anglais
function nomReps(reps) {
  return texteSur(String(reps).replace("par bras", t("reps.bras", "par bras")).replace("par jambe", t("reps.jambe", "par jambe")));
}

// "Squat ou Presse à cuisses" quand un remplaçant est prévu
function nomAvecAutres(exercice) {
  return [exercice.nom].concat(exercice.autres || []).map(nomExercice).join(" " + t("commun.ou", "ou") + " ");
}

// L'objectif d'une série : "8-10", ou "30-45 s" pour un exercice compté en temps
function nomCible(exercice) {
  return exercice.unite === "temps" ? texteSur(exercice.reps) + " s" : nomReps(exercice.reps);
}

// Une série notée : "8 × 40 kg", "45 s" ou "45 s à 10 kg"
function nomSerie(serie) {
  if (!serie.temps) return serie.reps + " × " + nomCharge(serie.charge);
  return serie.reps + " s" + (serie.charge > 0 ? " " + t("series.avec", "à {charge}", { charge: nomCharge(serie.charge) }) : "");
}

// 42.5 -> "42,5" en français
function nombre(valeur) {
  const texte = String(Math.round(valeur * 100) / 100);
  return langue === "fr" ? texte.replace(".", ",") : texte;
}

// 40 -> "40 kg" ; 0 -> "poids du corps"
function nomCharge(charge) {
  return charge === 0 ? t("charge.corps", "poids du corps") : nombre(charge) + " kg";
}

// "42,5" ou "42.5" -> 42.5 ; NaN si ce n'est pas un nombre
function lireNombre(texte) {
  const propre = texte.trim().replace(",", ".");
  return propre === "" ? NaN : Number(propre);
}

// ----- Les dates -----
// La date du téléphone, au format "2026-12-30"
function dateDuJour() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function dateEnLettres(texte) {
  return new Date(texte + "T00:00:00").toLocaleDateString(localeDates, { weekday: "long", day: "numeric", month: "long" });
}

function dateCourte(texte) {
  return new Date(texte + "T00:00:00").toLocaleDateString(localeDates, { day: "numeric", month: "short" });
}

// ----- Les séries -----
// Les séries de travail : sans l'échauffement, qui ne compte pas dans la progression
function seriesDeTravail(exercice) {
  return exercice.faites.filter(function (serie) { return !serie.echauffement; });
}

// Les séries de travail d'un exercice, soit en temps, soit en répétitions : on ne compare pas les deux
function seriesDuType(exercice, enTemps) {
  return seriesDeTravail(exercice).filter(function (serie) { return (serie.temps === true) === enTemps; });
}

// La dernière fois que j'ai fait un exercice : { date, note, series } ou null
function derniereFois(nom, enTemps) {
  const journal = lireJournal();
  for (let i = journal.length - 1; i >= 0; i--) {
    const exercice = journal[i].exercices.find(function (e) { return e.nom === nom; });
    if (exercice !== undefined && seriesDuType(exercice, enTemps).length > 0) {
      return { date: journal[i].date, note: exercice.note, series: seriesDuType(exercice, enTemps) };
    }
  }
  return null;
}

// "4 × 8 à 40 kg" si toutes les séries sont pareilles, sinon "8 × 40 kg · 6 × 42,5 kg"
function resumerSeries(series) {
  const premiere = series[0];
  const pareilles = series.every(function (s) { return s.charge === premiere.charge && s.reps === premiere.reps; });
  const enTemps = series.some(function (s) { return s.temps; });
  if (enTemps) return pareilles ? series.length + " × " + nomSerie(premiere) : series.map(nomSerie).join(" · ");
  if (pareilles) {
    return t("series.pareilles", "{n} × {reps} à {charge}", { n: series.length, reps: premiere.reps, charge: nomCharge(premiere.charge) })
      .replace("à poids du corps", "au poids du corps");
  }
  return series.map(nomSerie).join(" · ");
}

// Le tonnage : charge × répétitions, pour toutes les séries de travail (sans celles comptées en temps)
function volume(series) {
  return series.reduce(function (total, s) { return total + (s.temps ? 0 : s.charge * s.reps); }, 0);
}

// ----- Le menu du bas -----
const icones = {
  accueil: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  suivi: '<path d="M4 19h16M6 15l4-4 3 3 5-6"/>',
  plus: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};
const onglets = [
  ["index.html", t("menu.seances", "Séances"), "accueil", ["index.html", "creer.html"]],
  ["HTML/suivi.html", t("menu.suivi", "Suivi"), "suivi", ["suivi.html"]],
  ["HTML/plus.html", t("menu.plus", "Plus"), "plus", ["plus.html", "a-propos.html"]]
];
const menu = document.querySelector("nav");
if (menu !== null) {
  document.body.classList.add("avec-menu");
  menu.setAttribute("aria-label", t("menu.aria", "Menu principal"));
  for (const [adresse, texte, icone, pages] of onglets) {
    const lien = document.createElement("a");
    lien.href = racine + adresse;
    lien.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + icones[icone] + "</svg><span>" + texte + "</span>";
    if (pages.includes(pageActuelle)) {
      lien.className = "actif";
      lien.setAttribute("aria-current", "page");
    }
    menu.appendChild(lien);
  }
}

// ----- L'application installable (seulement sur un vrai site, pas en ouvrant le fichier) -----
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register(racine + "sw.js");
}
