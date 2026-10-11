interface NotificationContent {
  title: string;
  body: string;
}

export const getRandomKitchenMessage = (firstName?: string): NotificationContent => {
  const name = firstName ? ` ${firstName}` : "";

  const templates: NotificationContent[] = [
    {
      title: `¡Hola${name}!`,
      body: "¿Qué vas a cocinar hoy? Revisa qué ingredientes tienes en tu despensa.",
    },
    {
      title: `¡Ojo a tu inventario${name}!`,
      body: "Algunos alimentos podrían estar cerca de vencer. Dales un vistazo rápido.",
    },
    {
      title: `¿Sin ideas para hoy ${name}?`,
      body: "Abre Freshia y descubre qué platillos puedes preparar con lo que tienes.",
    },
    {
      title: `¡No olvides tu cocina${name}!`,
      body: "Mantén tus ingredientes al día para evitar desperdicios de comida.",
    },
    {
      title: `¿Qué haces ahí ${name}?`,
      body: "Revisa tu inventario antes de planear tu próxima comida.",
    },
    {
      title: `Hora de revisar la despensa ${name}`,
      body: "Verifica qué alimentos tienes disponibles antes de salir de compras.",
    },
    {
      title: `Tu cocina te necesita ${name}`,
      body: "Asegúrate de aprovechar los productos que compraste esta semana.",
    },
    {
      title: `Planifica tu menú ${name}`,
      body: "Un vistazo rápido a tus existencias te ahorrará tiempo al cocinar.",
    },
    {
      title: `Control de alimentos al día${name}`,
      body: "Registra los nuevos productos o actualiza los que ya utilizaste.",
    },
    {
      title: `Evita sorpresas en el refrigerador${name}`,
      body: "Revisa las fechas clave de tus ingredientes para usarlos a tiempo.",
    },
    {
      title: `¿Ya sabes qué preparar${name}?`,
      body: "Consulta tus existencias en Freshia y cocina con lo que ya tienes a mano.",
    },
    {
      title: `Mantén todo fresco${name}`,
      body: "Organiza tus alimentos para que nada se quede en el fondo del estante.",
    },
  ];

  const randomIndex = Math.floor(Math.random() * templates.length);
  return templates[randomIndex];
};