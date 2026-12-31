// ===== La musculation avec une partie du matériel =====
// Utilisé quand « Musculation » est réglé sur « Non » dans « Mon matériel », avec des cases cochées,
// et sans matériel quand j'ai une zone à ménager. Dans les autres cas, ce sont les programmes de seances.js.

// Pour chaque mouvement, les exercices possibles, du meilleur au plus simple :
// [matériel nécessaire, nom, répétitions, sans charge lourde ?, zones à ménager qui l'excluent]
// Le dernier de chaque liste ne demande ni matériel, ni zone particulière : il y a toujours une solution.
const mouvements = {
  squat: [
    ["barre", "Squat", "8-10", false, "genoux dos"],
    ["machine", t("mvt.squat.2", "Presse à cuisses"), "8-10", false, ""],
    ["haltere", "Goblet squat", "10-12", false, "genoux"],
    ["elastique", t("mvt.squat.4", "Squat avec un élastique sous les pieds"), "20", true, "genoux"],
    ["", t("mvt.squat.5", "Squat bulgare (pied arrière sur une chaise)"), t("repsMuscu.12j", "12 par jambe"), true, "genoux"],
    ["", t("mvt.squat.6", "Pont fessier sur une jambe, 2 secondes de pause en haut"), t("repsMuscu.12j", "12 par jambe"), true, ""]
  ],
  fentes: [
    ["haltere", t("mvt.fentes.1", "Fentes marchées avec haltères"), t("repsMuscu.10j", "10 par jambe"), false, "genoux chevilles"],
    ["haltere banc", t("mvt.fentes.2", "Montées sur un banc avec haltères"), t("repsMuscu.10j", "10 par jambe"), false, "genoux"],
    ["barre", t("mvt.fentes.3", "Fentes arrière avec barre"), t("repsMuscu.10j", "10 par jambe"), false, "genoux dos"],
    ["", t("mvt.fentes.4", "Fentes marchées"), t("repsMuscu.15j", "15 par jambe"), true, "genoux chevilles"],
    ["", t("mvt.fentes.5", "Kickback fessier à quatre pattes"), t("repsMuscu.15j", "15 par jambe"), true, "poignets"],
    ["", t("mvt.fentes.6", "Élévations de jambe, couché sur le côté"), t("repsMuscu.15j", "15 par jambe"), true, ""]
  ],
  quadri: [
    ["machine", "Leg extension", "12-15", false, "genoux"],
    ["haltere", t("mvt.quadri.2", "Squat talons surélevés, avec haltère"), "12-15", false, "genoux"],
    ["elastique", t("mvt.quadri.3", "Extension de la jambe avec un élastique, assis"), t("repsMuscu.20j", "20 par jambe"), true, "genoux"],
    ["", t("mvt.quadri.4", "Squat lent (3 secondes à la descente)"), "15", true, "genoux"],
    ["", t("mvt.quadri.5", "Jambe tendue levée, allongé sur le dos"), t("repsMuscu.15j", "15 par jambe"), true, ""]
  ],
  mollets: [
    ["machine", t("mvt.mollets.1", "Mollets debout ou à la presse"), "12-15", false, "chevilles"],
    ["haltere", t("mvt.mollets.2", "Mollets debout avec haltères"), "12-15", false, "chevilles"],
    ["barre", t("mvt.mollets.3", "Mollets debout avec barre"), "12-15", false, "chevilles"],
    ["", t("mvt.mollets.4", "Mollets sur une marche"), "20", true, "chevilles"],
    ["", t("mvt.mollets.5", "Mollets assis, amplitude confortable"), "20", true, ""]
  ],
  rdl: [
    ["barre", t("mvt.rdl.1", "Soulevé de terre roumain avec barre"), "8-10", false, "dos"],
    ["haltere", t("mvt.rdl.2", "Soulevé de terre roumain avec haltères"), "8-10", false, "dos"],
    ["poulie", t("mvt.rdl.3", "Tirage de la poulie entre les jambes (pull-through)"), "12", false, ""],
    ["elastique", t("mvt.rdl.4", "Good morning avec un élastique"), "15", true, "dos"],
    ["", t("mvt.rdl.5", "Good morning avec un sac à dos lesté"), "15", true, "dos"],
    ["", t("mvt.rdl.6", "Pont fessier, pieds surélevés"), "15", true, ""]
  ],
  hanches: [
    ["barre banc", t("mvt.hanches.1", "Hip thrust avec barre"), "10", false, ""],
    ["machine", t("mvt.hanches.2", "Hip thrust à la machine"), "10", false, ""],
    ["haltere", t("mvt.hanches.3", "Hip thrust avec un haltère"), "12", false, ""],
    ["elastique", t("mvt.hanches.4", "Hip thrust avec un élastique"), "15", true, ""],
    ["", t("mvt.hanches.5", "Hip thrust avec un sac à dos lesté"), "15", true, ""]
  ],
  legcurl: [
    ["machine", "Leg curl", "12", false, ""],
    ["haltere banc", t("mvt.legcurl.2", "Leg curl allongé, haltère entre les pieds"), "12", false, ""],
    ["elastique", t("mvt.legcurl.3", "Leg curl avec un élastique"), "15", true, ""],
    ["", t("mvt.legcurl.4", "Pont fessier, puis pieds glissés vers l'avant"), "10", true, ""]
  ],
  lombaires: [
    ["machine", t("mvt.lombaires.1", "Extensions lombaires"), "12", false, "dos"],
    ["elastique", t("mvt.lombaires.2", "Tirage du bassin avec un élastique, genoux souples"), "15", true, ""],
    ["", "Superman", "15", true, "dos"],
    ["", t("mvt.lombaires.4", "Bird dog, à quatre pattes"), t("repsMuscu.10c", "10 par côté"), true, ""]
  ],
  abducteurs: [
    ["machine", t("mvt.abducteurs.1", "Abducteurs à la machine"), "15", false, ""],
    ["poulie", t("mvt.abducteurs.2", "Abduction de la hanche à la poulie"), t("repsMuscu.15j", "15 par jambe"), false, ""],
    ["elastique", t("mvt.abducteurs.3", "Pas latéraux avec un élastique"), t("repsMuscu.15c", "15 par côté"), true, ""],
    ["", t("mvt.abducteurs.4", "Élévations de jambe sur le côté, allongé"), t("repsMuscu.15j", "15 par jambe"), true, ""]
  ],
  couche: [
    ["barre banc", t("mvt.couche.1", "Développé couché"), "8-10", false, "epaules poignets"],
    ["haltere banc", t("mvt.couche.2", "Développé couché avec haltères"), "8-10", false, ""],
    ["machine", t("mvt.couche.3", "Développé à la machine"), "10", false, ""],
    ["poulie", t("mvt.couche.4", "Développé debout à la poulie"), "12", false, ""],
    ["haltere", t("mvt.couche.5", "Développé avec haltères, allongé au sol"), "10-12", false, ""],
    ["elastique", t("mvt.couche.6", "Développé avec un élastique"), "15", true, ""],
    ["", t("mvt.couche.7", "Pompes sur des poignées ou sur les poings"), t("repsMuscu.max", "au maximum, moins 2"), true, ""]
  ],
  militaire: [
    ["haltere", t("mvt.militaire.1", "Développé épaules avec haltères, prise neutre"), "8-10", false, ""],
    ["barre", t("mvt.militaire.2", "Développé militaire"), "8-10", false, "epaules dos"],
    ["machine", t("mvt.militaire.3", "Développé épaules à la machine"), "10", false, "epaules"],
    ["elastique", t("mvt.militaire.4", "Développé épaules avec un élastique"), "15", true, ""],
    ["", "Pike push-ups", "10", true, "epaules poignets"],
    ["", t("mvt.militaire.6", "Pompes sur les genoux, mains sur des poignées"), "12", true, ""]
  ],
  incline: [
    ["haltere banc", t("mvt.incline.1", "Développé incliné avec haltères"), "10-12", false, "epaules"],
    ["poulie", t("mvt.incline.2", "Écarté à la poulie"), "12", false, ""],
    ["machine", t("mvt.incline.3", "Écarté à la machine, amplitude confortable"), "12", false, ""],
    ["barre banc", t("mvt.incline.4", "Développé incliné à la barre"), "10", false, "epaules"],
    ["elastique", t("mvt.incline.5", "Écarté avec un élastique"), "15", true, ""],
    ["", t("mvt.incline.6", "Pompes pieds surélevés"), "10", true, "epaules poignets"],
    ["", t("mvt.incline.7", "Pompes mains surélevées, sur des poignées"), "12", true, ""]
  ],
  lateral: [
    ["haltere", t("mvt.lateral.1", "Élévations latérales, sous la hauteur des épaules"), "12-15", false, ""],
    ["poulie", t("mvt.lateral.2", "Élévations latérales à la poulie"), "12-15", false, ""],
    ["elastique", t("mvt.lateral.3", "Élévations latérales avec un élastique"), "15", true, ""],
    ["", t("mvt.lateral.4", "Élévations latérales avec des bouteilles"), "15", true, ""]
  ],
  triceps: [
    ["poulie", t("mvt.triceps.1", "Extensions des triceps à la poulie"), "12-15", false, ""],
    ["haltere", t("mvt.triceps.2", "Extension des triceps au-dessus de la tête, avec haltère"), "12", false, ""],
    ["elastique", t("mvt.triceps.3", "Extensions des triceps avec un élastique"), "15", true, ""],
    ["", t("mvt.triceps.4", "Dips sur une chaise"), "12", true, "epaules poignets"],
    ["", t("mvt.triceps.5", "Extension des triceps avec un sac à dos lesté"), "15", true, ""]
  ],
  vertical: [
    ["traction", t("mvt.vertical.1", "Tractions"), t("repsMuscu.max", "au maximum, moins 2"), true, "epaules"],
    ["poulie", t("mvt.vertical.2", "Tirage vertical, prise neutre"), "8-10", false, ""],
    ["machine", t("mvt.vertical.3", "Tirage vertical à la machine"), "8-10", false, ""],
    ["elastique", t("mvt.vertical.4", "Tirage avec un élastique fixé en hauteur"), "15", true, ""],
    ["haltere", t("mvt.vertical.5", "Pull-over avec un haltère"), "12", false, "epaules"],
    ["", t("mvt.vertical.6", "Rowing inversé sous une table solide"), "10", true, ""]
  ],
  rowing: [
    ["haltere", t("mvt.rowing.1", "Rowing haltère, main en appui"), t("repsMuscu.10b", "10 par bras"), false, ""],
    ["barre", t("mvt.rowing.2", "Rowing barre"), "10", false, "dos"],
    ["poulie", t("mvt.rowing.3", "Rowing à un bras à la poulie"), t("repsMuscu.10b", "10 par bras"), false, ""],
    ["machine", t("mvt.rowing.4", "Rowing à la machine"), "10", false, ""],
    ["elastique", t("mvt.rowing.5", "Rowing avec un élastique"), "15", true, ""],
    ["", t("mvt.rowing.6", "Rowing avec un sac à dos lesté"), "12", true, "dos"],
    ["", t("mvt.rowing.7", "Rowing inversé, talons au sol, sous une table solide"), "10", true, ""]
  ],
  horizontal: [
    ["poulie", t("mvt.horizontal.1", "Tirage horizontal"), "12", false, ""],
    ["machine", t("mvt.horizontal.2", "Rowing à la machine, buste calé"), "12", false, ""],
    ["traction", t("mvt.horizontal.3", "Tractions prise serrée, avec aide si besoin"), t("repsMuscu.max", "au maximum, moins 2"), true, "epaules"],
    ["haltere banc", t("mvt.horizontal.4", "Rowing avec haltères, poitrine sur un banc incliné"), "12", false, ""],
    ["elastique", t("mvt.horizontal.5", "Tirage horizontal avec un élastique"), "15", true, ""],
    ["haltere", t("mvt.horizontal.6", "Rowing avec deux haltères, buste penché"), "12", false, "dos"],
    ["barre", t("mvt.horizontal.7", "Rowing barre, prise large"), "12", false, "dos"],
    ["", t("mvt.horizontal.8", "Superman en Y puis en T"), "12", true, "dos"],
    ["", t("mvt.horizontal.9", "Rapprochement des omoplates, dos contre un mur"), "15", true, ""]
  ],
  arriere: [
    ["poulie", "Face pull", "15", false, ""],
    ["haltere", t("mvt.arriere.2", "Oiseau avec haltères"), "15", false, "dos"],
    ["elastique", t("mvt.arriere.3", "Face pull avec un élastique"), "15", true, ""],
    ["machine", t("mvt.arriere.4", "Oiseau à la machine"), "15", false, ""],
    ["", t("mvt.arriere.5", "Nageur, à plat ventre"), "12", true, "dos"],
    ["", t("mvt.arriere.6", "Glissés des bras contre un mur"), "12", true, ""]
  ],
  biceps: [
    ["haltere", t("mvt.biceps.1", "Curl biceps avec haltères"), "12", false, ""],
    ["barre", t("mvt.biceps.2", "Curl biceps à la barre"), "12", false, ""],
    ["poulie", t("mvt.biceps.3", "Curl biceps à la poulie"), "12", false, ""],
    ["elastique", t("mvt.biceps.4", "Curl avec un élastique"), "15", true, ""],
    ["", t("mvt.biceps.5", "Curl avec un sac à dos lesté"), "15", true, ""]
  ],
  gainage: [
    ["", t("mvt.gainage.1", "Gainage sur les avant-bras"), t("repsMuscu.45s", "45 secondes"), true, ""],
    ["", t("mvt.gainage.2", "Gainage sur le côté"), t("repsMuscu.30s", "30 secondes"), true, ""]
  ],
  a_dev: [
    ["haltere", t("mvt.a_dev.1", "Développé assis avec haltères"), "8-10", false, ""],
    ["machine", t("mvt.a_dev.2", "Développé à la machine, assis"), "10", false, ""],
    ["elastique", t("mvt.a_dev.3", "Poussées contre un élastique"), "15", true, ""],
    ["", t("mvt.a_dev.4", "Développé avec un sac lesté"), "12", true, ""]
  ],
  a_pecs: [
    ["haltere banc", t("mvt.a_pecs.1", "Développé couché avec haltères (si tu peux te transférer)"), "10", false, ""],
    ["barre banc", t("mvt.a_pecs.2", "Développé couché (si tu peux te transférer)"), "8-10", false, "epaules poignets"],
    ["poulie", t("mvt.a_pecs.3", "Développé à la poulie, assis"), "12", false, ""],
    ["elastique", t("mvt.a_pecs.4", "Écarté avec un élastique, assis"), "15", true, ""],
    ["", t("mvt.a_pecs.5", "Développé au-dessus de la tête avec un sac lesté"), "12", true, ""]
  ],
  a_dips: [
    ["", t("mvt.a_dips.1", "Dips au fauteuil"), "8-10", true, "epaules poignets"],
    ["elastique", t("mvt.a_dips.2", "Triceps avec un élastique"), "15", true, ""],
    ["", t("mvt.a_dips.3", "Extension des triceps avec un sac lesté"), "15", true, ""]
  ],
  a_lateral: [
    ["haltere", t("mvt.a_lateral.1", "Élévations latérales assis, sous la hauteur des épaules"), "12-15", false, ""],
    ["elastique", t("mvt.a_lateral.2", "Élévations latérales assis, avec un élastique"), "15", true, ""],
    ["", t("mvt.a_lateral.3", "Élévations latérales assis, avec des bouteilles"), "15", true, ""]
  ],
  a_triceps: [
    ["poulie", t("mvt.a_triceps.1", "Triceps à la poulie"), "12-15", false, ""],
    ["elastique", t("mvt.a_triceps.2", "Extension des triceps à l'élastique, assis"), "15", true, ""],
    ["haltere", t("mvt.a_triceps.3", "Extension des triceps avec haltère, assis"), "12", false, ""],
    ["", t("mvt.a_triceps.4", "Extension des triceps assis, avec un sac lesté"), "15", true, ""]
  ],
  a_vertical: [
    ["poulie", t("mvt.a_vertical.1", "Tirage vertical assis"), "8-10", false, ""],
    ["elastique", t("mvt.a_vertical.2", "Tirage avec un élastique fixé en hauteur"), "12", true, ""],
    ["haltere", t("mvt.a_vertical.3", "Rowing haltère, une main sur le fauteuil"), t("repsMuscu.10b", "10 par bras"), false, ""],
    ["", t("mvt.a_vertical.4", "Rowing avec un sac lesté, assis"), "12", true, ""]
  ],
  a_rowing: [
    ["poulie", t("mvt.a_rowing.1", "Rowing à la poulie"), "10", false, ""],
    ["haltere", t("mvt.a_rowing.2", "Rowing haltère, appuyé sur le fauteuil"), t("repsMuscu.10b", "10 par bras"), false, ""],
    ["elastique", t("mvt.a_rowing.3", "Tirage horizontal avec un élastique"), "15", true, ""],
    ["", t("mvt.a_rowing.4", "Rapprochement des omoplates, tenu 5 secondes"), "12", true, ""]
  ],
  a_arriere: [
    ["poulie", "Face pull", "15", false, ""],
    ["elastique", t("mvt.a_arriere.2", "Face pull avec un élastique"), "15", true, ""],
    ["haltere", t("mvt.a_arriere.3", "Oiseau assis, haltères légers"), "15", false, ""],
    ["", t("mvt.a_arriere.4", "Oiseau assis, avec des bouteilles"), "15", true, ""]
  ],
  a_biceps: [
    ["haltere", t("mvt.a_biceps.1", "Curl biceps assis avec haltères"), "12", false, ""],
    ["elastique", t("mvt.a_biceps.2", "Curl assis avec un élastique"), "15", true, ""],
    ["", t("mvt.a_biceps.3", "Curl avec un sac lesté"), "15", true, ""]
  ],
  a_tronc: [
    ["", t("mvt.a_tronc.1", "Gainage assis, adapté à ta fonction de tronc"), t("repsMuscu.30s", "30 secondes"), true, ""]
  ]
};

// Les mouvements de chaque séance, avec le nombre de séries. Les 2 derniers : seulement si la séance dure 1 h 30 ou plus.
const seancesMouvements = {
  jambes: [["squat", 4], ["fentes", 3], ["quadri", 3], ["mollets", 3], ["hanches", 3], ["gainage", 3]],
  post: [["rdl", 4], ["hanches", 4], ["legcurl", 3], ["lombaires", 3], ["abducteurs", 3], ["fentes", 3], ["gainage", 3]],
  push: [["couche", 4], ["militaire", 3], ["incline", 3], ["lateral", 3], ["triceps", 3], ["couche", 3], ["gainage", 3]],
  pull: [["vertical", 4], ["rowing", 3], ["horizontal", 3], ["arriere", 3], ["biceps", 3], ["vertical", 3], ["gainage", 3]],
  haut: [["couche", 3], ["vertical", 3], ["rowing", 3], ["lateral", 3], ["biceps", 2], ["incline", 3], ["arriere", 3]],
  bas: [["squat", 4], ["rdl", 4], ["fentes", 3], ["legcurl", 3], ["mollets", 3], ["hanches", 3], ["gainage", 3]],
  corps: [["squat", 3], ["couche", 3], ["rdl", 3], ["rowing", 3], ["militaire", 3], ["gainage", 3], ["fentes", 3], ["vertical", 3]]
};
const seancesMouvementsAssis = {
  push: [["a_dev", 4], ["a_pecs", 3], ["a_dips", 3], ["a_lateral", 3], ["a_triceps", 3], ["a_arriere", 3], ["a_tronc", 3]],
  pull: [["a_vertical", 4], ["a_rowing", 3], ["a_arriere", 3], ["a_biceps", 3], ["a_tronc", 3], ["a_lateral", 3], ["a_dev", 3]],
  haut: [["a_dev", 3], ["a_vertical", 3], ["a_dips", 3], ["a_rowing", 3], ["a_tronc", 2], ["a_arriere", 3], ["a_lateral", 3]]
};

// Un exercice par mouvement, avec le matériel que j'ai, sans solliciter mes zones à ménager.
// deuxieme : un cycle sur deux, on prend la 2e possibilité quand elle utilise aussi du matériel.
// possede : la liste de mon matériel (vide = sans matériel). Réponse : [nom, séries, répétitions, sans charge lourde ?]
function choisirExercices(listeMouvements, possede, zones, deuxieme) {
  const dejaPris = [];
  return listeMouvements.map(function ([mouvement, series], rang) {
    const possibles = mouvements[mouvement].filter(function ([besoin, nom, , , exclu]) {
      return besoin.split(" ").every(function (b) { return b === "" || possede.includes(b); }) &&
        !zones.some(function (zone) { return exclu.split(" ").includes(zone); }) && !dejaPris.includes(nom);
    });
    if (possibles.length === 0) return null;
    // Les 2 premiers exercices ne changent pas : c'est avec eux qu'on voit ses progrès
    const avecMateriel = possibles.filter(function (e) { return e[0] !== ""; });
    const choisi = deuxieme && rang >= 2 && avecMateriel.length > 1 ? avecMateriel[1] : possibles[0];
    dejaPris.push(choisi[1]);
    return [choisi[1], series, choisi[2], choisi[3]];
  }).filter(function (e) { return e !== null; });
}
