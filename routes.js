// Pedra a Pedra — Route data
// Each route contains its own set of barraques, GPX file, and metadata

const routes = [
  {
    id: "sector3-guixola",
    name: "Sector 3 - La Guíxola",
    subtitle: "Barraques de Pedra Seca",
    description: "Descobreix 13 barraques de pedra en sec del Sector 3 de La Guíxola. A cada barraca hauràs de verificar la teva ubicació i respondre una pregunta sobre les característiques reals de cadascuna.",
    area: "Les barraques es troben entre l'Església sud i Ca l'Esteve. Porta calçat còmode!",
    wikilocUrl: "https://loc.wiki/t/298069102?wa=share&og=pdIs7IoHlfc",
    wikilocLabel: "Ruta Barraques Pedra Seca 2026 a Wikiloc",
    gpxFile: "ruta-barraques-pedra-seca-2026.gpx",
    barraques: [
      {
        id: "02P",
        name: "Barraca del Josepet",
        lat: 41.650000,
        lng: 1.730000,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "26M",
        name: "Barraca del Pau",
        lat: 41.670715,
        lng: 1.769669,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "24M",
        name: "Barraca del Siló",
        lat: 41.667124,
        lng: 1.769861,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "30M",
        name: "Barraca del Trenca Xic",
        lat: 41.665914,
        lng: 1.767964,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "20M",
        name: "Barraca del Bosc Miralda",
        lat: 41.664507,
        lng: 1.765726,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "48M",
        name: "Barraca del Trenca Xic 2",
        lat: 41.663231,
        lng: 1.765349,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "TE06M",
        name: "Barraca del Trenca Xic (TE06M)",
        lat: 41.680000,
        lng: 1.780000,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "71M",
        name: "Barraca del Trenca Xic 1",
        lat: 41.663808,
        lng: 1.763436,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "83M",
        name: "Barraca dels Camps Miralda",
        lat: 41.665715,
        lng: 1.763692,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "68M",
        name: "Barraca del Petxo 1",
        lat: 41.668364,
        lng: 1.764761,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "45M",
        name: "Barraca del Valldeperes",
        lat: 41.670519,
        lng: 1.766881,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "46M",
        name: "Barraca de Cal Jepet",
        lat: 41.671058,
        lng: 1.767329,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      },
      {
        id: "25M",
        name: "Barraca del Benito",
        lat: 41.669708,
        lng: 1.769571,
        toleranceMeters: 100,
        question: "Pregunta pendent",
        options: ["Opció A", "Opció B", "Opció C", "Opció D"],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3"
      }
    ]
  }
];
