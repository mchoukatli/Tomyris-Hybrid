// ===== L'accueil : une carte par séance =====
const zoneSeances = document.getElementById("liste-seances");
let html = "";

for (const seance of seances) {
  html += '<div class="station">';
  html += "<h2>" + seance.nom + "</h2>";
  html += "<ul>";
  for (const exercice of seance.exercices) {
    html += "<li>" + exercice.nom + " : " + exercice.series + " × " + exercice.reps + "</li>";
  }
  html += "</ul>";
  html += "</div>";
}

zoneSeances.innerHTML = html;