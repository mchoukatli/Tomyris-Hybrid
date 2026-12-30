const bouton = document.getElementById("valider");

// En fauteuil : la question sur la reprise parle de propulsion
if (enFauteuil()) {
    document.querySelector('[data-t="questionnaire.reprise"]').textContent = t("questionnaire.repriseFauteuil", "Reprends-tu l'entraînement en fauteuil après une blessure ?");
    document.querySelector('[data-t="questionnaire.reprend"]').textContent = t("questionnaire.reprendFauteuil", "Oui, je reprends");
    document.querySelector('[data-t="questionnaire.repriseAide"]').textContent = t("questionnaire.repriseAideFauteuil", "« Oui » lance une reprise progressive : propulsion avec des pauses, puis en continu, puis retour du rythme. Réponds « Non » si tu t'entraînes normalement.");
}

// Si le profil est déjà rempli, on remet les réponses
const profilEnregistre = JSON.parse(localStorage.getItem("profil"));
// Les réponses aux 5 questions qui donnent le niveau : { q1: "0", q2: "1", … } (pas enregistrées avant la version 7)
const reponsesNiveau = JSON.parse(localStorage.getItem("reponsesNiveau")) || {};
for (const nom in reponsesNiveau) {
    const caseNiveau = document.querySelector('input[name="' + nom + '"][value="' + reponsesNiveau[nom] + '"]');
    if (caseNiveau !== null) caseNiveau.checked = true;
}
if (profilEnregistre !== null) {
    for (const nom of ["duree", "type", "reprise"]) {
        const caseACocher = document.querySelector('input[name="' + nom + '"][value="' + profilEnregistre[nom] + '"]');
        if (caseACocher !== null) caseACocher.checked = true;
    }
    // Objectif, nombre de courses et finisher
    const objectifEnregistre = document.querySelector('input[name="objectif"][value="' + (profilEnregistre.objectif || "performance") + '"]');
    if (objectifEnregistre !== null) objectifEnregistre.checked = true;
    const coursesEnregistrees = document.querySelector('input[name="courses"][value="' + (profilEnregistre.courses || "auto") + '"]');
    if (coursesEnregistrees !== null) coursesEnregistrees.checked = true;
    for (const zone of profilEnregistre.zones || []) {
        const caseZone = document.querySelector('input[name="zones"][value="' + zone + '"]');
        if (caseZone !== null) caseZone.checked = true;
    }
    if (profilEnregistre.finisher === false) document.querySelector('input[name="finisher"][value="non"]').checked = true;
    if (profilEnregistre.temps5k !== null) {
        document.getElementById("cinq-m").value = Math.floor(profilEnregistre.temps5k / 60);
        document.getElementById("cinq-s").value = profilEnregistre.temps5k % 60;
    }
}

// L'objectif propose un nombre de courses par défaut, tant que la personne ne l'a pas choisi elle-même
const coursesParObjectif = { performance: "auto", mixte: "2", physique: "1" };
let coursesChoisies = document.querySelector('input[name="courses"]:checked') !== null;
for (const caseCourses of document.querySelectorAll('input[name="courses"]')) {
    caseCourses.addEventListener("change", function () { coursesChoisies = true; });
}
for (const caseObjectif of document.querySelectorAll('input[name="objectif"]')) {
    caseObjectif.addEventListener("change", function () {
        if (!coursesChoisies) {
            document.querySelector('input[name="courses"][value="' + coursesParObjectif[caseObjectif.value] + '"]').checked = true;
        }
    });
}

// Le finisher ne concerne que les séances de muscu : caché pour l'objectif « performer »
function afficherFinisher() {
    const objectifCoche = document.querySelector('input[name="objectif"]:checked');
    document.getElementById("bloc-finisher").hidden = objectifCoche === null || objectifCoche.value === "performance";
}
for (const caseObjectif of document.querySelectorAll('input[name="objectif"]')) {
    caseObjectif.addEventListener("change", afficherFinisher);
}
afficherFinisher();

// Le temps exact sur 5 km coche tout seul la bonne tranche
function cocherTranche5k() {
    const minutes = Number(document.getElementById("cinq-m").value);
    if (minutes < 12 || minutes > 60) return;
    const total = minutes * 60 + Number(document.getElementById("cinq-s").value || 0);
    const tranche = total < 25 * 60 ? "2" : (total <= 30 * 60 ? "1" : "0");
    document.querySelector('input[name="q2"][value="' + tranche + '"]').checked = true;
}
document.getElementById("cinq-m").addEventListener("input", cocherTranche5k);
document.getElementById("cinq-s").addEventListener("input", cocherTranche5k);
// Un temps exact déjà enregistré répond aussi à la question sur le 5 km
cocherTranche5k();

// Les questions encore sans réponse (les zones à ménager et le temps exact sont facultatifs)
function questionsSansReponse() {
    return Array.from(document.querySelectorAll("fieldset.question")).filter(function (question) {
        return question.querySelector('input[type="radio"]') !== null && question.querySelector('input[type="radio"]:checked') === null;
    });
}

// Il manque une réponse : on entoure les questions concernées et on remonte à la première
function montrerQuestionsSansReponse() {
    const manquantes = questionsSansReponse();
    for (const question of manquantes) question.classList.add("a-completer");
    document.getElementById("niveau").textContent = t("commun.repondsTout", "Réponds à toutes les questions !");
    if (manquantes.length > 0) manquantes[0].scrollIntoView({ block: "center" });
}
for (const question of document.querySelectorAll("fieldset.question")) {
    question.addEventListener("change", function () {
        for (const autre of document.querySelectorAll(".a-completer")) {
            if (autre.querySelector('input[type="radio"]:checked') !== null) autre.classList.remove("a-completer");
        }
    });
}

// Profil déjà rempli : on explique que les réponses précédentes sont déjà cochées
if (profilEnregistre !== null) {
    const note = document.createElement("p");
    note.className = "sous-titre";
    note.textContent = questionsSansReponse().length === 0
        ? t("questionnaire.dejaRempli", "Tes réponses sont déjà cochées. Change seulement ce qui a changé, puis valide.")
        : t("questionnaire.aCompleter", "Tes réponses sont déjà cochées, sauf quelques-unes que l'appli n'enregistrait pas encore. Complète-les une dernière fois : elles seront gardées.");
    document.querySelector("main h1").after(note);
}

bouton.addEventListener("click", function() {
    let score = 0;

    for (let i = 1; i <= 5; i++) {
        const reponse = document.querySelector('input[name="q' + i + '"]:checked');

        if (reponse === null) {
            montrerQuestionsSansReponse();
            return;
        }

        score += Number(reponse.value);
    }
    let niveau;
    if (score <= 3) {
        niveau = "Débutant";
    } else if (score <= 7) {
        niveau = "Confirmé";
    } else {
        niveau = "Pro";
    }
    // Le profil sportif
    const profil = {};
    for (const nom of ["duree", "type", "reprise"]) {
        const reponse = document.querySelector('input[name="' + nom + '"]:checked');
        if (reponse === null) {
            montrerQuestionsSansReponse();
            return;
        }
        profil[nom] = nom === "duree" ? Number(reponse.value) : reponse.value;
    }

    // La reprise après blessure avance semaine par semaine : on garde sa date de début si elle est déjà en cours
    if (profil.reprise === "course") {
        const dejaEnReprise = profilEnregistre !== null && profilEnregistre.reprise === "course";
        profil.repriseDepuis = dejaEnReprise ? (profilEnregistre.repriseDepuis || null) : new Date().toLocaleDateString("sv-SE");
    }

    // L'objectif, le nombre de courses par semaine et le finisher
    const objectif = document.querySelector('input[name="objectif"]:checked');
    const courses = document.querySelector('input[name="courses"]:checked');
    if (objectif === null || courses === null) {
        montrerQuestionsSansReponse();
        return;
    }
    profil.objectif = objectif.value;
    profil.courses = courses.value === "auto" ? null : Number(courses.value);
    profil.finisher = document.querySelector('input[name="finisher"]:checked').value === "oui";
    profil.zones = Array.from(document.querySelectorAll('input[name="zones"]:checked')).map(function (caseZone) { return caseZone.value; });

    // Le temps sur 5 km, s'il est indiqué
    const minutes5k = Number(document.getElementById("cinq-m").value);
    const secondes5k = Number(document.getElementById("cinq-s").value);
    profil.temps5k = null;
    if (minutes5k > 0) {
        if (minutes5k < 12 || minutes5k > 60 || secondes5k > 59) {
            document.getElementById("niveau").textContent = t("questionnaire.verifie5k", "Vérifie ton temps sur 5 km.");
            return;
        }
        profil.temps5k = minutes5k * 60 + secondes5k;
    }

    // On garde aussi les réponses du niveau, pour les retrouver cochées la prochaine fois
    const reponses = {};
    for (let i = 1; i <= 5; i++) {
        reponses["q" + i] = document.querySelector('input[name="q' + i + '"]:checked').value;
    }
    localStorage.setItem("reponsesNiveau", JSON.stringify(reponses));
    localStorage.setItem("niveau", niveau);
    localStorage.setItem("profil", JSON.stringify(profil));
    window.location.href = parcoursTermine ? "plus.html" : "resultat.html";
});

