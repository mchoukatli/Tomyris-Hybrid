const bouton = document.getElementById("valider");

// Si le profil est déjà rempli, on remet les réponses
const profilEnregistre = JSON.parse(localStorage.getItem("profil"));
if (profilEnregistre !== null) {
    for (const nom of ["duree", "type", "reprise"]) {
        const caseACocher = document.querySelector('input[name="' + nom + '"][value="' + profilEnregistre[nom] + '"]');
        if (caseACocher !== null) caseACocher.checked = true;
    }
    if (profilEnregistre.temps5k !== null) {
        document.getElementById("cinq-m").value = Math.floor(profilEnregistre.temps5k / 60);
        document.getElementById("cinq-s").value = profilEnregistre.temps5k % 60;
    }
}

bouton.addEventListener("click", function() {
    let score = 0;

    for (let i = 1; i <= 5; i++) {
        const reponse = document.querySelector('input[name="q' + i + '"]:checked');

        if (reponse === null) {
            document.getElementById("niveau").textContent = t("commun.repondsTout", "Réponds à toutes les questions !");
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
            document.getElementById("niveau").textContent = t("commun.repondsTout", "Réponds à toutes les questions !");
            return;
        }
        profil[nom] = nom === "duree" ? Number(reponse.value) : reponse.value;
    }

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

    localStorage.setItem("niveau", niveau);
    localStorage.setItem("profil", JSON.stringify(profil));
    window.location.href = parcoursTermine ? "plus.html" : "resultat.html";
});

