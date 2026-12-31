// ===== Le chrono de repos =====
// L'heure de fin est enregistrée avec la séance : le chrono continue même si on recharge la page.
const barreRepos = document.getElementById("repos");
const zoneRepos = document.getElementById("repos-temps");
let finRepos = null;       // l'heure de fin, en millisecondes
let minuterie = null;
let son = null;

// 95 -> "1:35"
function minutesSecondes(secondes) {
  return Math.floor(secondes / 60) + ":" + String(secondes % 60).padStart(2, "0");
}

// Le navigateur autorise le son seulement après un appui : on le prépare à ce moment-là
function preparerSon() {
  if (lire("lift-son", "sonore") === "silencieux") return;
  const Contexte = window.AudioContext || window.webkitAudioContext;
  if (son === null && Contexte !== undefined) son = new Contexte();
  if (son !== null && son.state === "suspended") son.resume();
}

// L'écran devient vert un instant : on le voit même sans le son
function signalVisible() {
  const voile = document.createElement("div");
  voile.className = "signal";
  document.body.appendChild(voile);
  setTimeout(function () { voile.remove(); }, 1500);
}

function signalFin() {
  signalVisible();
  if ("vibrate" in navigator) navigator.vibrate([250, 120, 250]);
  if (son === null) return;
  for (const depart of [0, 0.3]) {
    const note = son.createOscillator();
    const niveau = son.createGain();
    note.frequency.value = 880;
    niveau.gain.value = 0.2;
    note.connect(niveau);
    niveau.connect(son.destination);
    note.start(son.currentTime + depart);
    note.stop(son.currentTime + depart + 0.18);
  }
}

function lancerRepos(fin) {
  finRepos = fin;
  clearInterval(minuterie);
  barreRepos.hidden = false;
  barreRepos.classList.remove("fini");
  document.body.classList.add("avec-repos");
  minuterie = setInterval(afficherRepos, 250);
  afficherRepos();
}

function afficherRepos() {
  const restant = Math.ceil((finRepos - Date.now()) / 1000);
  if (restant > 0) {
    zoneRepos.textContent = minutesSecondes(restant);
    return;
  }
  clearInterval(minuterie);
  zoneRepos.textContent = t("repos.fini", "C'est reparti !");
  barreRepos.classList.add("fini");
  if (restant > -3) signalFin();   // pas de son si le repos est fini depuis longtemps
  setTimeout(function () {
    if (barreRepos.classList.contains("fini")) arreterRepos();
  }, 5000);
}

function arreterRepos() {
  clearInterval(minuterie);
  finRepos = null;
  barreRepos.hidden = true;
  document.body.classList.remove("avec-repos");
  changerFinRepos(null);
}

function decalerRepos(secondes) {
  if (barreRepos.classList.contains("fini")) return;
  finRepos += secondes * 1000;
  changerFinRepos(finRepos);
  afficherRepos();
}

document.getElementById("repos-moins").addEventListener("click", function () { decalerRepos(-15); });
document.getElementById("repos-plus").addEventListener("click", function () { decalerRepos(15); });
document.getElementById("repos-passer").addEventListener("click", arreterRepos);
