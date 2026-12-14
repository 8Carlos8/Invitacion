"use strict";

function deepFreeze(value) {
  Object.values(value).forEach((child) => {
    if (child && typeof child === "object" && !Object.isFrozen(child))
      deepFreeze(child);
  });
  return Object.freeze(value);
}

const EVENT_CONFIG = deepFreeze({
  id: "mis-xv-20270109",
  title: "Mis XV años",
  celebrantName: "Evelyn Romero Flores",
  dateTime: "2027-01-09T17:00:00-06:00",
  endDateTime: null, // Opcional; no se inventa una hora de término.
  timeZone: "America/Mexico_City",
  locale: "es-MX",
  IS_DEMO_MODE: false,

  theme: {
    rose: "#eabecf",
    paper: "#fffdfc",
    ink: "#624957",
    accent: "#9f5876",
    gold: "#876c4d",
  },

  location: {
    name: "Salón de Eventos El Arisbayo/Campestre",
    address:
      "74000, Ignacio José Allende 7, Col la Ciénega, San Martín Texmelucan de Labastida, Pue.",
    // coordinates: { lat: 19.284703402194904, lng: -98.44783921273222 },
    mapsUrl: "https://maps.app.goo.gl/3UMVY1gE58WdJZrL6",
  },

  locationCelebration: {
    name: "Capilla Fraccionamiento Estrella",
    address:
      "Llano Grande, El Angel, Tlanalapan, 74122 San Rafael Tlanalapan, Pue.",
    // coordinates: { lat: 19.2902793, lng: -98.4546367 },
    mapsUrl: "https://maps.app.goo.gl/arF8TLZ2y4WKPzXu5",
  },

  itinerary: [
    {
      time: "17:00",
      title: "Misa",
      description: "Comienza la celebración.",
    },
    {
      time: "18:00",
      title: "Comida",
      description: "Comienza a servirse la comida.",
    },
    {
      time: "20:00",
      title: "Vals",
      description: "Comienza mi vals.",
    },
  ],

  resources: {
    audio: "assets/Bruno Mars - Risk It All.mp3",
    heroImage: "assets/fotoEjemplo.jpeg", // Opcional: "assets/retrato.webp".
    heroImageAlt: "Retrato de la quinceañera",
    gallery: [
      { src: "assets/foto1.jpeg", alt: "Mi sesión de XV" },
      { src: "assets/foto2.jpeg", alt: "Mi sesión de XV" },
      { src: "assets/foto3.jpeg", alt: "Mi sesión de XV" },
      { src: "assets/foto4.jpeg", alt: "Mi sesión de XV" },
      { src: "assets/foto5.jpeg", alt: "Mi sesión de XV" },
      { src: "assets/foto6.jpeg", alt: "Mi sesión de XV" },
    ],
  },

  reference: {
    family: {
      parents: ["Alejandra Flores Xochihua", "Jose Luis Romero Ramirez"],
      godparents: ["Liliana Cervantes Sanchez"],
    },

    songTitle: "Risk it all",

    closingPhoto: "assets/fotoEjemplo.jpeg",
    closingPhotoAlt: "Un recuerdo especial de mis XV años",

    giftsMessage: "",

    fonts: {
      script: "",
      serif: "",
    },

    labels: {
      parents: "En compañia de mis padres",
      godparents: "Y mi madrina de XV",
      music: "Dale play a mi canción favorita",
      calendar: "Calendario de la celebración",
      gifts: "Regalos",
      photoTitle: "Un recuerdo especial",
      enlarge: "Ampliar foto",
      close: "Cerrar foto",

      weekdays: [
        ["D", "Domingo"],
        ["L", "Lunes"],
        ["M", "Martes"],
        ["X", "Miércoles"],
        ["J", "Jueves"],
        ["V", "Viernes"],
        ["S", "Sábado"],
      ],
    },
  },

  copy: {
    documentDescription:
      "Te invito a celebrar mis XV años el 9 de enero de 2027 a las 5:00 p. m. Lugar por confirmar.",
    preview: "Modo vista previa · Datos de ejemplo",
    gateEyebrow: "HAY MOMENTOS QUE SE GUARDAN PARA SIEMPRE",
    gateTitle: "Y este, quiero vivirlo contigo.",
    gateHint: "Una invitación muy especial para ti",
    open: "Abrir invitación",
    // skip: "Entrar sin animación",
    seal: "XV",
    cardCaption: "Un día para recordar",
    invitationEyebrow: "CON MUCHA ILUSIÓN, TE INVITO A",
    heroSubtitle: "Hay sueños que comienzan a florecer.",
    heroDescription:
      "Me encantaría que me acompañaras a celebrar el comienzo de una nueva etapa, rodeada de las personas que quiero.",
    detailsLink: "Descubre los detalles",
    countdownEyebrow: "CADA VEZ FALTA MENOS",
    countdownTitle: "Para compartir este día",
    countdownLabels: ["Días", "Horas", "Minutos", "Segundos"],
    today: "¡Hoy es el gran día!",
    started: "¡La celebración ha comenzado!",
    finished: "Gracias por ser parte de este recuerdo.",
    invalidDate: "Fecha por confirmar",
    detailsEyebrow: "RESERVA ESTE MOMENTO",
    detailsTitle: "Nuestra cita",
    dateLabel: "Cuándo",
    locationLavbelCelebration: "Celebración Eucarística",
    locationLabel: "Salón",
    timeZoneLabel: "",
    mapsCelebration: "Capilla",
    maps: "Salón de Eventos",
    itineraryEyebrow: "ASÍ LO VIVIREMOS",
    itineraryTitle: "Momentos especiales",
    galleryEyebrow: "PEDACITOS DE MI HISTORIA",
    galleryTitle: "Recuerdos que florecen",
    closing: "Tu presencia hará este día aún más especial.",
    closingSignature: "Con cariño",
    replay: "Volver a abrir el sobre",
    footer: "Una fecha. Mil recuerdos.",
    playAudio: "Reproducir música",
    pauseAudio: "Pausar música",
    audioUnavailable:
      "La música no está disponible. Puedes continuar disfrutando la invitación.",
    skipToContent: "Ir a la invitación",
  },
});
