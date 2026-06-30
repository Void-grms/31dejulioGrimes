// ============================================================
// copy.js — Todo el texto de la invitación en un solo lugar.
// Edita aquí para personalizar tu invitación.
// ============================================================

export const copy = {
  // ── Meta / OG ──────────────────────────────────────────────
  meta: {
    title: 'Tienes una invitación 🕷️',
    description: 'Alguien quiere invitarte al cine. Abre para ver.',
  },

  // ── Lottie Animations (Capa 2) ──────────────────────────────
  lottie: {
    // Descarga cualquier archivo .json o .lottie de LottieFiles,
    // guárdalo en public/animations/ y actualiza la ruta aquí:
    hero: '/animations/spider-hero.json',
    ticket: '/animations/spider-ticket.json',
    // URLs de respaldo gratuitas y públicas para pruebas inmediatas:
    heroFallbackUrl: 'https://lottie.host/76251b18-b2a6-42bb-9be4-8a4a5840d2bc/S6PzT3h4nZ.json', // Web animation
    ticketFallbackUrl: 'https://lottie.host/8040d16c-e696-410a-8bf8-86d7e008f1b6/N2K6kpeW0o.json', // Test spinner
  },

  // ── Hero ───────────────────────────────────────────────────
  hero: {
    line1: 'Hay un héroe que vuelve',
    line2: 'a los cines el 31 de julio.',
    line3: 'Y yo quería invitarte a ti.',
    scrollHint: 'Desliza',
  },

  // ── Reconexión ─────────────────────────────────────────────
  reconnect: {
    lines: [
      'Sé que ha pasado un rato.',
      'Más de un rato, la verdad.',
      'Pero me acordé de ti y pensé que esto',
      'era mejor que un "hola" de la nada.',
    ],
  },

  // ── Video ──────────────────────────────────────────────────
  video: {
    intro: 'Es más fácil mostrártelo que escribirlo.',
    cta: 'Dale play ▶',
    fallback: 'Tu navegador no soporta video. Pero el mensaje sigue abajo.',
  },

  // ── Invitación (Ticket) ────────────────────────────────────
  ticket: {
    movie: 'Spider-Man',
    subtitle: 'Beyond the Spider-Verse',
    date: 'Sábado 31 de julio',
    time: '7:00 PM',           // ← edita tu hora
    place: 'Por definir',      // ← edita tu cine
    admit: 'ADMIT TWO',
    serial: 'SPIDEY-2025-0731',
  },

  // ── RSVP ───────────────────────────────────────────────────
  rsvp: {
    question: '¿Vienes conmigo?',
    sub: 'Sin presión, solo una película y nosotros dos poniéndonos al día.',
    primary: 'Sí, voy 🕷️',
    secondary: 'Hablemos primero',
    confirmation: 'Te veo el 31. Trae hambre de canchita. 🍿',
  },

  // ── Cierre ─────────────────────────────────────────────────
  closing: {
    line: 'Pase lo que pase, me alegra haberte escrito.',
    signature: '— Patrick',     // ← tu nombre
  },

  // ── WhatsApp ───────────────────────────────────────────────
  whatsapp: {
    number: '51XXXXXXXXX',     // ← tu número con código de país, sin +
    messageYes: '¡Sí, voy! 🕷️ Nos vemos el 31 de julio.',
    messageTalk: 'Hola, vi tu invitación. ¡Hablemos!',
  },
};
