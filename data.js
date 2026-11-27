// Barraca data: 5 barraques de marger in Mallorca
// Coordinates are approximate real locations in the Serra de Tramuntana area

const barraques = [
  {
    id: 1,
    name: "Barraca de sa Font Coberta",
    lat: 39.7835,
    lng: 2.7165,
    toleranceMeters: 150,
    question: "Quin material s'utilitza per construir una barraca de marger tradicional a Mallorca?",
    options: [
      "Fusta d'olivera i palla",
      "Pedra calcària en sec, sense mortar",
      "Fang mesclat amb palla",
      "Maons i mortar de calç"
    ],
    correctOption: 1,
    infoUrl: "https://ca.wikipedia.org/wiki/Barraca_de_marger"
  },
  {
    id: 2,
    name: "Barraca de son Sureda",
    lat: 39.6505,
    lng: 2.5170,
    toleranceMeters: 150,
    question: "Quina era la funció principal de les barraques de marge per als pagesos mallorquins?",
    options: [
      "Habitatge permanent del pagesos",
      "Refugi temporal durant les feines del camp",
      "Magatzem d'eines agrícoles",
      "Lloc de reunió del poble"
    ],
    correctOption: 1,
    infoUrl: "https://ca.wikipedia.org/wiki/Marge_(pedra_en_sec)"
  },
  {
    id: 3,
    name: "Barraca des Bous",
    lat: 39.6830,
    lng: 2.6670,
    toleranceMeters: 150,
    question: "Quin nom rep la tècnica de construcció amb pedra sense mortar?",
    options: [
      "Maçoneria",
      "Pedra en sec",
      "Cantería",
      "Opus caementicium"
    ],
    correctOption: 1,
    infoUrl: "https://ca.wikipedia.org/wiki/Pedra_en_sec"
  },
  {
    id: 4,
    name: "Barraca de ses Rotes",
    lat: 39.5500,
    lng: 2.9165,
    toleranceMeters: 150,
    question: "Com s'anomena l'estructura interior de la barraca que permet als margers descansar?",
    options: [
      "La llar de foc",
      "El llit de pedra",
      "L'alloca",
      "El coval"
    ],
    correctOption: 3,
    infoUrl: "https://www.mallorcaweb.net/marges/"
  },
  {
    id: 5,
    name: "Barraca de son Torrella",
    lat: 39.6335,
    lng: 2.7330,
    toleranceMeters: 150,
    question: "Quina declaració va rebre la Serra de Tramuntana de la UNESCO el 2011?",
    options: [
      "Reserva de la Biosfera",
      "Patrimoni Mundial com a Paisatge Cultural",
      "Patrimoni Immaterial de la Humanitat",
      "Lloc d'Interès Geològic"
    ],
    correctOption: 1,
    infoUrl: "https://whc.unesco.org/en/list/1371/"
  }
];
