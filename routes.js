// Pedra a Pedra — Route data
// Each route contains its own set of barraques, GPX file, and metadata

const routes = [
  {
    id: "sector3-guixola",
    name: "Sector 3 - La Guíxola",
    subtitle: "Barraques de Pedra Seca",
    description: "Descobreix 9 barraques de pedra en sec del Sector 3 de La Guíxola. A cada barraca hauràs de verificar la teva ubicació i respondre una pregunta sobre les característiques reals de cadascuna.",
    area: "Les barraques es troben entre l'Església sud i Ca l'Esteve. Porta calçat còmode!",
    wikilocUrl: "https://loc.wiki/t/298069102?wa=share&og=pdIs7IoHlfc",
    wikilocLabel: "Ruta Barraques Pedra Seca 2026 a Wikiloc",
    gpxFile: "ruta-barraques-pedra-seca-2026.gpx",
    barraques: [
      {
        id: "26M",
        name: "Barraca del Pau",
        lat: 41.670715,
        lng: 1.769669,
        toleranceMeters: 100,
        question: "Quin estat de conservació té la Barraca del Pau?",
        options: [
          "Dolent",
          "Bo",
          "Regular",
          "Enderroc"
        ],
        correctOption: 1,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3#h.islzdugtz1wu",
        imageUrl: "https://sites.google.com/sitesv-images-rt/APXyLQe3gSxXI_nbZyezy1oE6-YSypwfKiRTAw3GtcjRhw_NCOkdVa_6r3wnFATSnml2POLoYismHEtup862oiJLb96s_A-2bOOORCFJthxxiDp_qyG4Uj-gpoz7KJ76Wz8KQ7dWNBagKs941vEqD2LIi0yoqBu0_OMWd-bS3iGxSRS2w4jPzXzwjirpdkcPR6s=w16383"
      },
      {
        id: "24M",
        name: "Barraca del Siló",
        lat: 41.667124,
        lng: 1.769861,
        toleranceMeters: 100,
        question: "Quin element conserva la Barraca del Siló a la coberta?",
        options: [
          "El túmul de terra i part del voladís",
          "Teules modernes",
          "Bigues de fusta",
          "No té coberta"
        ],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3#h.uex3aen3z7rf",
        imageUrl: "https://sites.google.com/sitesv-images-rt/APXyLQeJTXHJuyeB1J_XOcP1QUR2jyZ6pdcFOvPQnd8n2APbvE7wX36FOW1-A5G9lo8TaSioZqR8YMcaddmyaZGO5cpriaZiwHh9zKyKj7zltWRenQqjWGAt4i7y_nyQyxg-nGWC2NK7zD5Dnk-IWza2WMdWjYrcSAk46wKqfpS_Sigxfa08HWw=w16383"
      },
      {
        id: "16M",
        name: "Barraca Corriols 1",
        lat: 41.66229,
        lng: 1.75388,
        toleranceMeters: 100,
        question: "Quina forma té la Barraca Corriols 1?",
        options: [
          "Circular",
          "El·líptica",
          "Quadrada",
          "Rectangular"
        ],
        correctOption: 1,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3#h.tnc9n5yl82uo",
        imageUrl: "https://sites.google.com/sitesv-images-rt/APXyLQcT9yQnZMKhCWVt5qa7R4CtXTQSOLCOZiSPN2xcWGyGy32ZCdzq1pItsi73YD9igDpMwpJpmogK57U3tAS-JzeOVddsP7UX1UZe95_fvAZPMTS2hOSQHBLRcsqssx1WtZk2WAY7AEtgG7_kGwpoeQNvfQOVGmwszqke1klPagmTL1eaNYC4575vQrka=w16383"
      },
      {
        id: "30M",
        name: "Barraca del Trenca Xic",
        lat: 41.665914,
        lng: 1.767964,
        toleranceMeters: 100,
        question: "Quina planta va plantar Marc Sellarés al túmul de la Barraca del Trenca Xic?",
        options: [
          "Rosers",
          "Lliris blaus",
          "Ginesteres",
          "Heures"
        ],
        correctOption: 1,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3#h.duyfg4f4yi3f",
        imageUrl: "https://sites.google.com/sitesv-images-rt/APXyLQf8H0-E2sBbUwLAzYVAtbPFDlZ8W-zbu238vAYqOv9MIrWveZleBn03kyNGF2_ieQWKKNcMH48mz_45WgR2XTUcBXR-h3DVPD35McNzThpt5l1621BXDDsokuUDK-A32uUdiHjSrlBlEutYNAAF-G7CxjNMWj7sD9ZWyd6M-XIfFRpkC00TQ5ZfEYzD=w16383"
      },
      {
        id: "18M",
        name: "Barraca Corriols 3",
        lat: 41.663289,
        lng: 1.752735,
        toleranceMeters: 100,
        question: "Quin element li falta a la coberta de la Barraca Corriols 3?",
        options: [
          "La pedra de tancament",
          "El túmul de terra",
          "La porta",
          "Les espitlleres"
        ],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3#h.vai8vejsq41q",
        imageUrl: "https://sites.google.com/sitesv-images-rt/APXyLQfPNQRusu7WzLkV-STGZhX2YnyBtbkgICFWR84QoCpjzjndl98sIdwjwcU_FKdYQAunDPfV30IWpoD2_Z99By3yHYUeyuu8XoHofVbjmFFPaTp292jF0dkG4C78OS1FHApn4kPf7FzN_rGc7mqsLfizk4Pywpe8qkltKK1EeRa0WJS8l_ufmsFD5l04=w16383"
      },
      {
        id: "68M",
        name: "Barraca del Petxo 1",
        lat: 41.668364,
        lng: 1.764761,
        toleranceMeters: 100,
        question: "Quina forma té la Barraca del Petxo 1?",
        options: [
          "Circular",
          "Quadrada",
          "Irregular",
          "Rectangular"
        ],
        correctOption: 1,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3#h.2p233tgercxt",
        imageUrl: "https://sites.google.com/sitesv-images-rt/APXyLQdkMATGvvWCwiA2kby93r9WF92jinZcc7P_ruIGjhjYAJ0Qj4qHTThPyJWk0mtU8qtuRVHmjdXXIVQ4GN8xt1GLO9IO0suDVaK5wvDWfuC_l4f_6BoMYOBtH1QvyCsZ9Ps4TOWUfQghEQmAwczWhdBMD5YzdR3BAOlgYmsHMCOR4JmujYczSxHvmL-qPzQ6rWk=w16383"
      },
      {
        id: "45M",
        name: "Barraca del Valldeperes",
        lat: 41.670519,
        lng: 1.766881,
        toleranceMeters: 100,
        question: "Quin element defensiu té la Barraca del Valldeperes?",
        options: [
          "Una espitllera",
          "Un fossat",
          "Un merlet",
          "Una torre"
        ],
        correctOption: 0,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3#h.uiao7mgo80ph",
        imageUrl: "https://sites.google.com/sitesv-images-rt/APXyLQck_FBRlmCEp5gVXSjtvJVNEYiLU8i61sY1XqqQ-kwYXoLfKc5vjjgQvvuQcm2h98wQ5kX1CQG4v6eL0dp2qbL4_D4yg1SNikLY6EUA5P1hsb8txy2ai_9X86aSKYCCBkbI3niSCaarrsEd4VfrkYRzcBcLQfBlymlzztmajX8LJbyVGbe0m1u-dfVowEw=w16383"
      },
      {
        id: "46M",
        name: "Barraca de Cal Jepet",
        lat: 41.671058,
        lng: 1.767329,
        toleranceMeters: 100,
        question: "Cap a on està orientada la porta de la Barraca de Cal Jepet?",
        options: [
          "Al nord",
          "Al sud",
          "A l'est",
          "A l'oest"
        ],
        correctOption: 2,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3#h.k1a7md9kni6y",
        imageUrl: "https://sites.google.com/sitesv-images-rt/APXyLQdyIdB--z7Ksc8OaPHQa9iFYN7N_2L4G3eIw9V6-vXbia7tMIyWDvHjf0C6g45yWgj7AI1-hYicr22rdIqzGOfEC_6PmNHULsTRHEtjF9wTm3kyYY0JrQTuit6XRzZLAvTCdoqhN4Zv9fcMRlpGTtvzp8s6rjDvOqoG8Du_H_XJPhmU-7NMiZ_UgAdCe18=w16383"
      },
      {
        id: "25M",
        name: "Barraca del Benito",
        lat: 41.669708,
        lng: 1.769571,
        toleranceMeters: 100,
        question: "Quin estat de conservació té la Barraca del Benito?",
        options: [
          "Bo",
          "Regular",
          "Dolent",
          "Enderroc"
        ],
        correctOption: 1,
        infoUrl: "https://sites.google.com/view/laguixola/barraques/sector-3#h.z02krnlbdkzx",
        imageUrl: "https://sites.google.com/sitesv-images-rt/APXyLQcWR_ebm38nm2zVSYVZr8iyZVR39RpDNfnmStn93yF3yZ0y3g_3hDI1D2RC9Er5DO5qdVDLSiRACzIw7S5pl6VpCvaBJklA8hZ7ObbVoCqOClXtPXn-LCE81sHKsmAZv57T2aBu35SvrMToevVOotRr4LzsYH0Ln3t3CCC1WRUnLhRQShVrVZg9aPmirKs=w16383"
      }
    ]
  }
];
