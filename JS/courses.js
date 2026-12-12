// Les courses officielles, avec les jours de passage de chaque catégorie
// provisoire: true -> programme publié mais encore susceptible de changer
// pas de programme -> pas encore publié par HYROX
const coursesOfficielles = [
  { nom: "Hyrox Paris – Porte de Versailles", date: "2026-12-12",
    programme: {
      "solo-Femmes Open": ["2026-12-13", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-20"],
      "solo-Hommes Open": ["2026-12-12", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19"],
      "solo-Femmes Pro": ["2026-12-12", "2026-12-18"],
      "solo-Hommes Pro": ["2026-12-12", "2026-12-18"],
      "duo-Femmes": ["2026-12-13", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-20"],
      "duo-Hommes": ["2026-12-13", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-20"],
      "duo-Mixte": ["2026-12-12", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19"],
      "duo-Femmes Pro": ["2026-12-12", "2026-12-19"],
      "duo-Hommes Pro": ["2026-12-12", "2026-12-19"],
      "relais-Femmes": ["2026-12-13", "2026-12-18"],
      "relais-Hommes": ["2026-12-13", "2026-12-18"],
      "relais-Mixte": ["2026-12-13", "2026-12-18"]
    } },
  { nom: "Hyrox Toulouse", date: "2027-02-03", provisoire: true,
    programme: {
      "solo-Femmes Open": ["2027-02-03", "2027-02-04", "2027-02-05", "2027-02-07"],
      "solo-Hommes Open": ["2027-02-03", "2027-02-04", "2027-02-05", "2027-02-06"],
      "solo-Femmes Pro": ["2027-02-05"],
      "solo-Hommes Pro": ["2027-02-05"],
      "duo-Femmes": ["2027-02-03", "2027-02-04", "2027-02-05", "2027-02-07"],
      "duo-Hommes": ["2027-02-03", "2027-02-04", "2027-02-05", "2027-02-07"],
      "duo-Mixte": ["2027-02-03", "2027-02-04", "2027-02-05", "2027-02-06"],
      "duo-Femmes Pro": ["2027-02-06"],
      "duo-Hommes Pro": ["2027-02-06"],
      "relais-Femmes": ["2027-02-05"],
      "relais-Hommes": ["2027-02-05"],
      "relais-Mixte": ["2027-02-05"]
    } },
  { nom: "Hyrox Paris – Grand Palais", date: "2027-04-08", provisoire: true,
    programme: {
      "solo-Femmes Open": ["2027-04-08", "2027-04-09", "2027-04-11", "2027-04-12"],
      "solo-Hommes Open": ["2027-04-08", "2027-04-09", "2027-04-10", "2027-04-12"],
      "solo-Femmes Pro": ["2027-04-09"],
      "solo-Hommes Pro": ["2027-04-09"],
      "duo-Femmes": ["2027-04-08", "2027-04-09", "2027-04-11", "2027-04-12"],
      "duo-Hommes": ["2027-04-08", "2027-04-09", "2027-04-11", "2027-04-12"],
      "duo-Mixte": ["2027-04-08", "2027-04-09", "2027-04-10", "2027-04-12"],
      "duo-Femmes Pro": ["2027-04-10"],
      "duo-Hommes Pro": ["2027-04-10"],
      "relais-Femmes": ["2027-04-09"],
      "relais-Hommes": ["2027-04-09"],
      "relais-Mixte": ["2027-04-09"]
    } },
  { nom: "Hyrox Lyon", date: "2027-05-12" }
];