// ===== Le conseil de charge pour la prochaine fois =====

// "8-10" -> { mini: 8, maxi: 10 } ; "10 par bras" -> { mini: 10, maxi: 10 } ; null sans nombre
function lireReps(reps) {
  const nombres = String(reps).match(/\d+/g);
  if (nombres === null) return null;
  return { mini: Number(nombres[0]), maxi: Number(nombres[1] || nombres[0]) };
}

// De combien monter : un petit pas pour les petites charges
function pas(charge) {
  if (charge < 20) return 1;
  return charge < 80 ? 2.5 : 5;
}

// Un exercice compté en temps : on tient 5 secondes de plus quand tout est tenu sans que ce soit dur
function conseilTemps(series, cible) {
  const charge = Math.max.apply(null, series.map(function (s) { return s.charge; }));
  const lourdes = series.filter(function (s) { return s.charge === charge; });
  const tenu = Math.min.apply(null, lourdes.map(function (s) { return s.reps; }));
  if (lourdes.length >= 2 && tenu >= cible.maxi && lourdes.every(function (s) { return s.ressenti !== "dur"; })) {
    return { sens: "monter", charge: charge, reps: tenu + 5, texte: t("conseil.tempsPlus", "Tiens {n} secondes.", { n: tenu + 5 }) };
  }
  return { sens: "garder", charge: charge, texte: t("conseil.temps", "Vise {n} secondes à chaque série.", { n: Math.max(tenu, cible.maxi) }) };
}

// On regarde les séries de travail à la charge la plus lourde de la dernière fois :
// - au moins 2 séries, toutes en haut de la fourchette et aucune « dur » : on monte
// - la moitié des séries ou plus à la fois « dur » et sous la fourchette : on allège
// - sinon : on garde la charge, et on vise une répétition de plus
// Renvoie { sens: "monter" | "garder" | "alleger", charge, texte }
function conseilCharge(series, reps, enTemps) {
  const cible = lireReps(reps);
  if (cible === null || series.length === 0) return null;
  if (enTemps) return conseilTemps(series, cible);
  const charge = Math.max.apply(null, series.map(function (s) { return s.charge; }));
  const lourdes = series.filter(function (s) { return s.charge === charge; });
  const reussies = lourdes.length >= 2 && lourdes.every(function (s) { return s.reps >= cible.maxi && s.ressenti !== "dur"; });
  const ratees = lourdes.filter(function (s) { return s.reps < cible.mini && s.ressenti === "dur"; });

  if (charge === 0) {
    return { sens: "garder", charge: 0, texte: reussies
      ? t("conseil.corpsPlus", "Ajoute une ou deux répétitions, ou un peu de poids.")
      : t("conseil.corps", "Garde le poids du corps et vise {n} répétitions.", { n: cible.maxi }) };
  }
  if (reussies) {
    const nouvelle = charge + pas(charge);
    return { sens: "monter", charge: nouvelle, texte: t("conseil.monter", "Monte à {charge}.", { charge: nomCharge(nouvelle) }) };
  }
  if (ratees.length * 2 >= lourdes.length) {
    const nouvelle = Math.max(0.5, Math.min(charge - pas(charge), Math.round(charge * 0.9 * 2) / 2));
    return { sens: "alleger", charge: nouvelle, texte: t("conseil.alleger", "Allège à {charge} pour retrouver des séries propres.", { charge: nomCharge(nouvelle) }) };
  }
  return { sens: "garder", charge: charge, texte: t("conseil.garder", "Garde {charge} et vise {n} répétitions à chaque série.", { charge: nomCharge(charge), n: cible.maxi }) };
}
