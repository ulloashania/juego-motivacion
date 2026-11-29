// Contenido del juego: empleados, acciones y situaciones.
// Basado en el tema 20 de Administración de la Empresa (técnicas de motivación).
// Para cambiar textos o números del juego, se toca solo este archivo.

const CATEGORIAS = {
  confort:        { nombre: "Oficina y comodidad",  icono: "🏢", color: "#7aa6c2" },
  dinero:         { nombre: "Dinero",               icono: "💶", color: "#e0b33a" },
  flexibilidad:   { nombre: "Tiempo y flexibilidad",icono: "⏰", color: "#7cc08a" },
  participacion:  { nombre: "Participación",        icono: "🗳️", color: "#e58a5b" },
  crecimiento:    { nombre: "Crecer en el puesto",  icono: "🌱", color: "#58b5a6" },
  reconocimiento: { nombre: "Liderazgo",            icono: "⭐", color: "#c97fc4" },
};

const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

// Una startup pequeña de 6 personas.
// necesidades: cuánto le importa cada cosa (0.5 = poco, 1 = normal, 2 = muchísimo)
const EMPLEADOS = [
  { id: "lucia", nombre: "Lucía", edad: 38, puesto: "Finanzas",
    historia: "Madre soltera de un niño de 7 años. Muy organizada, pero va siempre con prisa.",
    piel: "#f1c7a5", pelo: "#5a3825", peinado: "largo", ropa: "#e86a6a", felicidad: 52,
    necesidades: { confort: 1, dinero: 1.2, flexibilidad: 2, participacion: 0.8, crecimiento: 0.7, reconocimiento: 1 } },
  { id: "dani", nombre: "Dani", edad: 23, puesto: "Marketing",
    historia: "Recién licenciado. Tiene mil ideas y ganas de aprender de todo.",
    piel: "#e8b48f", pelo: "#2b2b2b", peinado: "pincho", ropa: "#5b8def", felicidad: 60,
    necesidades: { confort: 0.8, dinero: 0.9, flexibilidad: 1, participacion: 1.2, crecimiento: 2, reconocimiento: 1.3 } },
  { id: "carmen", nombre: "Carmen", edad: 61, puesto: "Atención al cliente",
    historia: "Vino de una gran empresa después de 30 años. Le queda poco para jubilarse y lo sabe todo.",
    piel: "#f3d0b5", pelo: "#c9c9c9", peinado: "mono", ropa: "#9b6bd1", felicidad: 50,
    necesidades: { confort: 1.3, dinero: 0.6, flexibilidad: 1.1, participacion: 1, crecimiento: 0.5, reconocimiento: 2 } },
  { id: "omar", nombre: "Omar", edad: 29, puesto: "Programador",
    historia: "Llegó al país hace un año. Trabaja muy bien, pero aún no se siente parte del grupo.",
    piel: "#a8704a", pelo: "#1d1d1d", peinado: "rizado", ropa: "#3fb27f", felicidad: 48,
    necesidades: { confort: 0.9, dinero: 1.1, flexibilidad: 1.2, participacion: 1.9, crecimiento: 1.3, reconocimiento: 1.2 } },
  { id: "pedro", nombre: "Pedro", edad: 34, puesto: "Administración",
    historia: "Lleva tres años haciendo exactamente las mismas tareas cada día.",
    piel: "#f0c09a", pelo: "#8a5a2b", peinado: "corto", ropa: "#7a8a99", felicidad: 45,
    necesidades: { confort: 1, dinero: 1, flexibilidad: 0.9, participacion: 1, crecimiento: 2, reconocimiento: 1 } },
  { id: "marta", nombre: "Marta", edad: 31, puesto: "Ventas",
    historia: "La que más vende. Ambiciosa y competitiva; le gusta que se note lo que consigue.",
    piel: "#f5cfa8", pelo: "#d9a441", peinado: "coleta", ropa: "#f08bb0", felicidad: 58,
    necesidades: { confort: 0.8, dinero: 2, flexibilidad: 0.7, participacion: 0.8, crecimiento: 1.2, reconocimiento: 1.6 } },
];

// ---------- ACCIONES DEL MENÚ ----------
// personal: hay que elegir a una persona. unaVez: solo se puede hacer una vez.
// hacer(j, emp) aplica el efecto y devuelve el texto que se ve.
const ACCIONES = [
  // Oficina y comodidad (factores de higiene)
  { id: "aire", cat: "confort", icono: "❄️", nombre: "Poner aire acondicionado", coste: 3000, unaVez: true,
    hacer: j => { j.flags.aire = true; j.efecto("todos", "confort", 6); return "Se acabó sudar en verano."; },
    leccion: "La comodidad evita quejas, pero no hace que nadie se esfuerce más. Herzberg lo llama factor de higiene." },
  { id: "calefaccion", cat: "confort", icono: "🔥", nombre: "Poner calefacción", coste: 2500, unaVez: true,
    hacer: j => { j.flags.calefaccion = true; j.efecto("todos", "confort", 6); return "Adiós a trabajar con bufanda."; },
    leccion: "Quita el malestar del frío, pero por sí sola no motiva: solo evita el descontento." },
  { id: "cafetera", cat: "confort", icono: "☕", nombre: "Comprar cafetera y café", coste: 400, unaVez: true,
    hacer: j => { j.flags.cafetera = true; j.efecto("todos", "confort", 4); j.efecto("todos", "participacion", 1); return "La cafetera se convierte en el punto de encuentro."; },
    leccion: "Detalles pequeños que hacen el día más agradable. Ayudan, pero no sustituyen a lo demás." },

  // Dinero
  { id: "subida", cat: "dinero", icono: "📈", nombre: "Subir el sueldo a todos (+5%)", coste: 0, costeMensual: 600,
    hacer: j => { j.costeMensual += 600; j.efecto("todos", "dinero", 15); return "Todos encantados… este mes. Costará 600 € cada mes a partir de ahora."; },
    leccion: "El dinero motiva mucho al principio, pero el efecto se va pasando y el coste se queda para siempre." },
  { id: "bono", cat: "dinero", icono: "🎯", nombre: "Bono por cumplir objetivos", coste: 2000,
    hacer: j => {
      j.flags.bono = true;
      if (j.flags.dpo) { j.efecto("todos", "dinero", 10); j.efecto("todos", "reconocimiento", 3); j.prodExtra += 2;
        return "Como cada uno sabía qué objetivos tenía, el bono se siente justo."; }
      j.efecto("todos", "dinero", 6); j.efecto(["lucia", "omar", "pedro"], "reconocimiento", -4);
      return "Nadie sabía qué objetivos había. Algunos piensan que el reparto ha sido injusto.";
    },
    leccion: "Pagar por resultados funciona si el sistema es justo y los objetivos están claros. Si no, pierde su fuerza." },
  { id: "beneficios", cat: "dinero", icono: "🤝", nombre: "Repartir beneficios", coste: 2500, minDinero: 12000,
    hacer: j => { j.efecto("todos", "dinero", 8); j.efecto("todos", "participacion", 4); return "El equipo siente que lo que gana la empresa también es suyo."; },
    leccion: "Repartir beneficios hace a los empleados partícipes de lo que se consigue entre todos." },
  { id: "esop", cat: "dinero", icono: "📜", nombre: "Dar acciones de la startup", coste: 0, unaVez: true,
    hacer: j => { j.flags.esop = true; j.costeMensual += 200; j.efecto("todos", "participacion", 6); j.efecto("todos", "dinero", 4);
      return "Ahora todos son un poco dueños. Repartir dividendos costará 200 € al mes."; },
    leccion: "Con un plan de acciones (ESOP) el empleado se siente propietario: motiva el dinero y también la pertenencia." },

  // Tiempo y flexibilidad
  { id: "flexpersona", cat: "flexibilidad", icono: "🧩", nombre: "Adaptarle el horario", coste: 0, personal: true,
    hacer: (j, e) => {
      if (j.flags.horario || e.flexible) { j.efecto(e.id, "flexibilidad", 2); return `${e.nombre} ya tiene un horario flexible.`; }
      e.flexible = true; j.efecto(e.id, "flexibilidad", 9);
      return `${e.nombre} ahora entra y sale cuando mejor le viene.`;
    },
    leccion: "Adaptar el horario a una persona responde a su situación concreta. Cada empleado tiene necesidades distintas." },
  { id: "horario", cat: "flexibilidad", icono: "🕘", nombre: "Horario flexible para todos", coste: 0, unaVez: true,
    hacer: j => { j.flags.horario = true; j.efecto("todos", "flexibilidad", 8); return "Cada uno entra y sale dentro de una franja. Menos estrés y menos retrasos."; },
    leccion: "Con horario flexible cada persona organiza mejor su día: baja el estrés y el absentismo." },
  { id: "teletrabajo", cat: "flexibilidad", icono: "🏠", nombre: "Teletrabajo dos días a la semana", coste: 1200, unaVez: true,
    hacer: j => { j.flags.teletrabajo = true; j.efecto("todos", "flexibilidad", 7); j.efecto("carmen", "participacion", -3);
      return "Comprados portátiles para todos. A Carmen le cuesta un poco más estar conectada."; },
    leccion: "El teletrabajo funciona si hay buena conexión y comunicación con la empresa." },
  { id: "semana", cat: "flexibilidad", icono: "📅", nombre: "Semana comprimida (viernes tarde libre)", coste: 0, unaVez: true,
    hacer: j => { j.flags.semana = true; j.efecto("todos", "flexibilidad", 6); j.prodExtra -= 3;
      return "Les encanta. Pero los clientes llaman el viernes por la tarde y no hay nadie."; },
    leccion: "La semana comprimida gusta mucho, pero es difícil en empresas que atienden al cliente." },

  // Participación
  { id: "dpo", cat: "participacion", icono: "📋", nombre: "Fijar objetivos con cada persona", coste: 0, unaVez: true,
    hacer: j => { j.flags.dpo = true; j.efecto("todos", "participacion", 6); return "Cada uno ha pactado sus objetivos contigo. Ahora saben cómo se les va a valorar."; },
    leccion: "Dirección por objetivos (DPO): el empleado participa en fijar sus metas y sabe de antemano cómo se le evaluará." },
  { id: "360", cat: "participacion", icono: "🔄", nombre: "Evaluación 360°", coste: 1500, unaVez: true,
    hacer: j => { j.flags["360"] = true; j.efecto("todos", "participacion", 4); j.efecto("todos", "crecimiento", 4);
      return "Una consultora recoge opiniones anónimas de jefes, compañeros y colaboradores."; },
    leccion: "El 360° muestra a cada persona cómo la ven los demás. Debe ser anónimo y confidencial." },
  { id: "circulo", cat: "participacion", icono: "⭕", nombre: "Círculo de calidad", coste: 300,
    hacer: j => {
      j.veces.circulo = (j.veces.circulo || 0) + 1;
      if (j.veces.circulo <= 2) { j.efecto("todos", "participacion", 6); j.prodExtra += 3;
        return "El grupo propone mejoras en su trabajo y se aplican. ¡Se nota en la productividad!"; }
      j.efecto("todos", "participacion", 1);
      return "Otra reunión más… El grupo empieza a aburrirse y algunos ya no van.";
    },
    leccion: "Los círculos de calidad motivan mucho, pero con el tiempo la gente se cansa si no se cuidan." },
  { id: "kickoff", cat: "participacion", icono: "🎤", nombre: "Hacer un kickoff con el equipo", coste: 600,
    hacer: j => {
      j.veces.kickoff = (j.veces.kickoff || 0) + 1;
      const f = j.veces.kickoff === 1 ? 1 : 0.4;
      j.efecto("todos", "participacion", 5 * f); j.efecto("todos", "reconocimiento", 2 * f);
      return j.veces.kickoff === 1 ? "Explicas los planes del año y todos saben hacia dónde vais." : "Otra charla… ya se la saben.";
    },
    leccion: "Comunicar con claridad qué se espera y hacia dónde va la empresa es parte de un buen liderazgo." },

  // Crecer en el puesto (personal)
  { id: "formacion", cat: "crecimiento", icono: "🎓", nombre: "Pagarle un curso", coste: 1000, personal: true,
    hacer: (j, e) => { e.formado = true; j.efecto(e.id, "crecimiento", 10); return `${e.nombre} se apunta al curso con muchas ganas.`; },
    leccion: "Facilitar la formación es bueno para el trabajador y para la empresa." },
  { id: "ampliar", cat: "crecimiento", icono: "➕", nombre: "Darle más tareas distintas", coste: 0, personal: true,
    hacer: (j, e) => {
      if (!e.ampliado) { e.ampliado = true; j.efecto(e.id, "crecimiento", 3); return `${e.nombre} agradece no hacer siempre lo mismo… un poco.`; }
      j.efecto(e.id, "crecimiento", -6); return `${e.nombre}: «Antes tenía una tarea aburrida y ahora tengo tres».`;
    },
    leccion: "Ampliar el puesto reduce la monotonía, pero por sí solo no motiva. Hace falta enriquecerlo." },
  { id: "enriquecer", cat: "crecimiento", icono: "🚀", nombre: "Darle responsabilidad y autonomía", coste: 0, personal: true,
    hacer: (j, e) => { const ya = e.enriquecido; e.enriquecido = true; j.efecto(e.id, "crecimiento", ya ? 3 : 10);
      return ya ? `${e.nombre} ya lleva su propio trabajo.` : `${e.nombre} ahora planifica y revisa su propio trabajo.`; },
    leccion: "Enriquecer el puesto es dar al trabajador planificación, control y libertad sobre su trabajo." },

  // Liderazgo (personal)
  { id: "hablar", cat: "reconocimiento", icono: "💬", nombre: "Hablar a solas", coste: 0, personal: true,
    hacer: (j, e) => { const nuevo = !e.conocido; e.conocido = true; j.efecto(e.id, "reconocimiento", 3);
      const top = j.loQueMasValora(e);
      return nuevo ? `Te cuenta lo que le importa. Ahora sabes que a ${e.nombre} lo que más le motiva es: ${top}.` : `${e.nombre} agradece que le escuches.`; },
    leccion: "Cada persona necesita cosas distintas. Para motivar hay que conocer a tu equipo." },
  { id: "reconocer", cat: "reconocimiento", icono: "👏", nombre: "Reconocer su trabajo delante de todos", coste: 0, personal: true,
    hacer: (j, e) => { const reciente = e.ultimoReconocimiento && j.mes - e.ultimoReconocimiento < 2; e.ultimoReconocimiento = j.mes;
      j.efecto(e.id, "reconocimiento", reciente ? 2 : 7); return reciente ? `Otra vez ${e.nombre}… pierde un poco de valor.` : `${e.nombre} se pone colorado, pero le ha encantado.`; },
    leccion: "Reconocer los méritos hace que la persona se sienta apreciada e importante." },
  { id: "delegar", cat: "reconocimiento", icono: "🗂️", nombre: "Delegarle un proyecto", coste: 0, personal: true,
    hacer: (j, e) => { j.efecto(e.id, "crecimiento", 5); j.efecto(e.id, "participacion", 3); return `${e.nombre} se siente con tu confianza.`; },
    leccion: "Saber delegar y confiar en tus colaboradores es parte del liderazgo." },
];

// ---------- SITUACIONES (una por mes) ----------
// Cada situación puede tener "variantes": la primera cuyo "si" se cumpla sustituye a la normal.
// Así la situación tiene en cuenta lo que ya hiciste en meses anteriores.
// "nota" es el recuadro verde que explica por qué ha cambiado la situación.
// La ÚLTIMA opción de cada situación es la que se aplica si se acaba el tiempo sin decidir.
// Una opción con "si" solo aparece cuando se cumple.
const SITUACIONES = [
  { mes: 1, titulo: "¡Qué frío hace!", quien: "carmen",
    texto: "Es enero y en la oficina hace 15 °C. Carmen trabaja con abrigo y guantes.",
    variantes: [
      { si: j => j.flags.calefaccion, titulo: "Se ha estropeado la calefacción", quien: "carmen",
        nota: "Ya tenéis calefacción, pero hoy ha dejado de funcionar.",
        texto: "Carmen llega y la oficina está helada. El técnico dice que puede venir hoy o la semana que viene.",
        opciones: [
          { texto: "Que venga hoy, aunque cueste más", coste: 400, hacer: j => { j.efecto("todos", "confort", 2); },
            resultado: "Arreglada en un par de horas. Todo vuelve a la normalidad.", leccion: "Mantener las condiciones básicas evita que aparezca el descontento." },
          { texto: "Esperar a la semana que viene", coste: 0, hacer: j => { j.efecto("todos", "confort", -5); },
            resultado: "Una semana entera con abrigo. Las quejas no paran.", leccion: "Cuando falla un factor de higiene, el descontento llega enseguida." },
        ] },
    ],
    opciones: [
      { texto: "Poner calefacción", coste: 2500, hacer: j => { j.flags.calefaccion = true; j.efecto("todos", "confort", 6); },
        resultado: "Temperatura perfecta. Ya nadie se queja… pero tampoco trabajan con más ganas.",
        leccion: "La calefacción es un factor de higiene: quita el descontento, pero no motiva por sí sola." },
      { texto: "Comprar unas estufas baratas", coste: 300, hacer: j => { j.efecto("todos", "confort", 2); },
        resultado: "Algo es algo. Pero en un rincón hace frío y en otro calor.", leccion: "Arreglar a medias calma un poco el descontento, pero no del todo." },
      { texto: "Que se abriguen, ya pasará", coste: 0, hacer: j => { j.efecto("todos", "confort", -6); },
        resultado: "Estornudos, quejas y caras largas.", leccion: "Si las condiciones básicas fallan, aparece el descontento." },
    ] },

  { mes: 2, titulo: "Lucía tiene que salir a las tres", quien: "lucia",
    texto: "Han cambiado el horario del cole de su hijo. Lucía te pide salir a las 15:00, aunque recuperaría las horas.",
    variantes: [
      { si: j => j.flags.horario || j.emp("lucia").flexible, titulo: "Lucía está más tranquila", quien: "lucia",
        nota: "Como Lucía ya tiene horario flexible, ha podido adaptarse al nuevo horario del cole sin pedirte nada.",
        antes: j => j.efecto("lucia", "flexibilidad", 4),
        texto: "Su hijo se ha puesto malo esta semana. Lucía te pregunta si puede trabajar desde casa unos días.",
        opciones: [
          { texto: "Sí, que trabaje desde casa estos días", coste: 0, hacer: j => { j.efecto("lucia", "flexibilidad", 6); j.efecto("lucia", "reconocimiento", 2); },
            resultado: "Lucía cuida de su hijo y entrega todo a tiempo.", leccion: "Confiar en las personas y adaptarse a su vida refuerza su compromiso." },
          { texto: "Mejor que coja días de vacaciones", coste: 0, hacer: j => { j.efecto("lucia", "flexibilidad", -6); },
            resultado: "Lucía gasta sus vacaciones y vuelve agotada.", leccion: "No atender las necesidades personales desmotiva." },
        ] },
    ],
    opciones: [
      { texto: "Horario flexible para todo el equipo", coste: 0, hacer: j => { j.flags.horario = true; j.efecto("todos", "flexibilidad", 8); j.efecto("lucia", "flexibilidad", 6); },
        resultado: "Lucía respira tranquila y el resto también lo agradece.", leccion: "La flexibilidad de horario ayuda mucho a equipos diversos, con vidas distintas." },
      { texto: "Adaptar el horario solo a Lucía", coste: 0, hacer: j => { j.emp("lucia").flexible = true; j.efecto("lucia", "flexibilidad", 12); },
        resultado: "Lucía sale a las tres y recupera las horas por la mañana.", leccion: "Una solución a medida para una necesidad concreta." },
      { texto: "Compartir su puesto con otra persona a media jornada", coste: 1000, hacer: j => { j.emp("lucia").flexible = true; j.efecto("lucia", "flexibilidad", 12); },
        resultado: "Lucía hace las mañanas y una compañera nueva las tardes. Mismo puesto, dos personas.", leccion: "Trabajo compartido: un mismo puesto cubierto por dos personas en distintos horarios." },
      { texto: "Las normas son las normas", coste: 0, hacer: j => { j.efecto("lucia", "flexibilidad", -15); j.efecto("todos", "reconocimiento", -2); },
        resultado: "Lucía sale cada día corriendo y angustiada. El equipo toma nota.", leccion: "No atender las necesidades personales desmotiva, y el resto del equipo lo ve." },
    ] },

  { mes: 3, titulo: "Pedro se aburre", quien: "pedro",
    texto: "Pedro lleva tres años con las mismas tareas. Últimamente comete errores y mira el reloj cada cinco minutos.",
    variantes: [
      { si: j => j.emp("pedro").enriquecido, titulo: "Pedro tiene una idea", quien: "pedro",
        nota: "Como ya le diste responsabilidad y autonomía, Pedro ya no se aburre.",
        texto: "Pedro ha pensado cómo hacer en un día el papeleo que antes llevaba tres. Te lo propone.",
        opciones: [
          { texto: "Aplicar su idea", coste: 0, hacer: j => { j.efecto("pedro", "participacion", 8); j.prodExtra += 2; },
            resultado: "Funciona. Pedro está orgulloso y todos ganan tiempo.", leccion: "Aplicar las propuestas del equipo motiva y mejora la empresa." },
          { texto: "Mejor seguir como siempre", coste: 0, hacer: j => { j.efecto("pedro", "participacion", -6); },
            resultado: "Pedro se desanima. ¿Para qué proponer nada?", leccion: "Si no se escuchan las ideas, la gente deja de proponerlas." },
        ] },
    ],
    opciones: [
      { texto: "Darle más tareas distintas", coste: 0, hacer: j => { const e = j.emp("pedro"); e.ampliado = true; j.efecto("pedro", "crecimiento", 3); },
        resultado: "Hace más cosas, pero todas igual de rutinarias.", leccion: "Ampliar el puesto no es suficiente: «antes tenía un trabajo aburrido y ahora tengo tres»." },
      { texto: "Que organice y controle él su propio trabajo", coste: 0, hacer: j => { const e = j.emp("pedro"); e.enriquecido = true; j.efecto("pedro", "crecimiento", 12); },
        resultado: "Pedro planifica, revisa la calidad y propone mejoras. ¡Es otra persona!", leccion: "Enriquecimiento vertical: añadir planificación y control al puesto." },
      { texto: "Subirle el sueldo 200 € al mes", coste: 0, hacer: j => { j.costeMensual += 200; j.efecto("pedro", "dinero", 12); },
        resultado: "Se pone contento… pero su trabajo sigue siendo igual de aburrido.", leccion: "El dinero no arregla un puesto mal diseñado." },
      { texto: "No hacer nada", coste: 0, hacer: j => { j.efecto("pedro", "crecimiento", -6); },
        resultado: "Pedro sigue igual, cada vez más apagado.", leccion: "Un puesto monótono desmotiva con el tiempo." },
    ] },

  { mes: 4, titulo: "Una oferta para Marta", quien: "marta",
    texto: "La competencia le ofrece a Marta un 20 % más de sueldo. Es la que más vende y lo sabe.",
    antes: j => j.efecto("marta", "dinero", -12),
    variantes: [
      { si: j => j.flags.bono && j.flags.dpo, titulo: "Una oferta para Marta", quien: "marta",
        nota: "Como Marta ya tiene objetivos claros y bono por cumplirlos, la oferta le tienta menos.",
        antes: j => j.efecto("marta", "dinero", -4),
        texto: "La competencia le ofrece a Marta un 20 % más de sueldo. Te lo cuenta, pero dice que aquí está a gusto.",
        opciones: [
          { texto: "Darle la cuenta más importante", coste: 0, hacer: j => { j.efecto("marta", "reconocimiento", 8); j.efecto("marta", "crecimiento", 5); },
            resultado: "Marta rechaza la oferta y se lanza a por el nuevo reto.", leccion: "Un sistema de recompensas justo ayuda a retener a los mejores." },
          { texto: "Darle las gracias y nada más", coste: 0, hacer: j => { j.efecto("marta", "reconocimiento", 2); },
            resultado: "Se queda, aunque se lo sigue pensando.", leccion: "Reconocer es importante, pero cada persona valora cosas distintas." },
        ] },
    ],
    opciones: [
      { texto: "Igualar la oferta", coste: 0, hacer: j => { j.costeMensual += 400; j.efecto("marta", "dinero", 25); },
        resultado: "Marta se queda. Te cuesta 400 € más al mes. ¿Será suficiente dentro de unos meses?", leccion: "El sueldo sirve para retener talento, pero su efecto motivador se va pasando." },
      { texto: "Bonus ligado a sus ventas", coste: 0, hacer: j => { j.costeMensual += 150; j.efecto("marta", "dinero", 12); j.efecto("marta", "reconocimiento", 6); j.prodExtra += 1; },
        resultado: "Si vende más, gana más. A Marta le encanta el reto.", leccion: "Remuneración por resultados: una parte del sueldo depende de lo que consigue." },
      { texto: "Reconocerla y darle la cuenta más importante", coste: 0, hacer: j => { j.efecto("marta", "reconocimiento", 10); j.efecto("marta", "crecimiento", 6); },
        resultado: "Marta se siente valorada. Aun así, el dinero le sigue importando mucho.", leccion: "El reconocimiento motiva, pero cada persona valora cosas distintas." },
      { texto: "Dejarla ir", coste: 0, hacer: j => { j.despedir("marta", "Marta acepta la otra oferta y se va."); },
        resultado: "Marta se despide. Las ventas lo van a notar.", leccion: "Perder a los mejores sale caro: retener el talento es parte del trabajo del líder." },
    ] },

  { mes: 5, titulo: "Ideas en la máquina de café", quien: "omar",
    texto: "Omar y Dani han pensado una forma de repartir el trabajo que ahorraría horas a todos. Te lo cuentan con ilusión.",
    opciones: [
      { texto: "Escucharles y aplicar la idea", coste: 0, hacer: j => { j.efecto(["omar", "dani"], "participacion", 10); j.efecto("todos", "participacion", 3); j.prodExtra += 2; },
        resultado: "La idea funciona. Omar y Dani se sienten parte de la empresa.", leccion: "Estimular la creatividad y aplicar las propuestas del equipo motiva muchísimo." },
      { si: j => !j.veces.circulo, texto: "Montar un círculo de calidad para estudiarla", coste: 300, hacer: j => { j.veces.circulo = 1; j.efecto("todos", "participacion", 6); j.prodExtra += 3; },
        resultado: "Un grupo de voluntarios se reúne cada semana para mejorar cómo trabajan.", leccion: "Círculo de calidad: grupo pequeño y voluntario que resuelve problemas de su propio trabajo." },
      { si: j => j.veces.circulo, texto: "Llevarla al círculo de calidad que ya tenéis", coste: 0, hacer: j => { j.efecto("todos", "participacion", 5); j.prodExtra += 3; },
        resultado: "El círculo la estudia, la mejora y la aplica. Para eso está.", leccion: "Los círculos de calidad funcionan cuando sus propuestas se escuchan y se aplican." },
      { texto: "«Ya lo pensaré»", coste: 0, hacer: j => { j.efecto(["omar", "dani"], "participacion", -8); },
        resultado: "Nunca lo piensas. Omar y Dani no vuelven a proponer nada.", leccion: "Si las propuestas no se escuchan, la gente deja de participar." },
    ] },

  { mes: 6, titulo: "Ola de calor", quien: "pedro",
    texto: "38 °C fuera y 31 °C dentro. Pedro dice que su ordenador y él se van a derretir.",
    variantes: [
      { si: j => j.flags.aire, titulo: "Se ha roto el aire acondicionado", quien: "pedro",
        nota: "Ya pusiste aire acondicionado, pero con la ola de calor ha dejado de funcionar.",
        texto: "38 °C fuera y el aparato no arranca. El técnico puede venir hoy o dentro de diez días.",
        opciones: [
          { texto: "Repararlo hoy mismo", coste: 600, hacer: j => { j.efecto("todos", "confort", 2); },
            resultado: "Vuelve el fresquito esa misma tarde.", leccion: "Cuidar las condiciones básicas evita el descontento." },
          { texto: "Ventiladores mientras tanto", coste: 200, hacer: j => { j.efecto("todos", "confort", -2); },
            resultado: "Se aguanta, pero se nota.", leccion: "Una solución a medias reduce un poco el descontento." },
          { texto: "Esperar al técnico", coste: 0, hacer: j => { j.efecto("todos", "confort", -6); },
            resultado: "Diez días de horno. El equipo está agotado.", leccion: "Cuando falla un factor de higiene, el descontento crece rápido." },
        ] },
    ],
    opciones: [
      { texto: "Poner aire acondicionado", coste: 3000, hacer: j => { j.flags.aire = true; j.efecto("todos", "confort", 6); },
        resultado: "Fresquito. Se acabaron las quejas.", leccion: "Factor de higiene: evita el descontento, pero no motiva más." },
      { texto: "Comprar ventiladores", coste: 300, hacer: j => { j.efecto("todos", "confort", 2); },
        resultado: "Mueven el aire caliente de un lado a otro.", leccion: "Una solución a medias reduce un poco el descontento." },
      { texto: "Abrir las ventanas", coste: 0, hacer: j => { j.efecto("todos", "confort", -6); },
        resultado: "Entra más calor y ruido. El equipo está agotado.", leccion: "Cuando fallan las condiciones básicas, el descontento crece." },
    ] },

  { mes: 7, titulo: "Carmen se siente invisible", quien: "carmen",
    texto: "Carmen le comenta a una compañera que ya nadie le pregunta nada, «como estoy a punto de jubilarme…».",
    variantes: [
      { si: j => j.fel(j.emp("carmen")) >= 62, titulo: "Carmen quiere dejar huella", quien: "carmen",
        nota: "Como has tenido en cuenta a Carmen estos meses, se siente valorada.",
        texto: "Carmen te propone enseñar a los más jóvenes todo lo que sabe antes de jubilarse.",
        opciones: [
          { texto: "¡Claro! Que forme a Dani y a Omar", coste: 0, hacer: j => { j.efecto("carmen", "reconocimiento", 8); j.efecto(["dani", "omar"], "crecimiento", 5); },
            resultado: "Carmen enseña con mucha paciencia y los chicos aprenden un montón.", leccion: "Reconocer la experiencia de alguien y darle un papel nuevo es muy motivador." },
          { texto: "Ahora no hay tiempo para eso", coste: 0, hacer: j => { j.efecto("carmen", "reconocimiento", -8); },
            resultado: "Carmen se queda con las ganas.", leccion: "Rechazar la implicación de alguien le desmotiva." },
        ] },
    ],
    opciones: [
      { texto: "Pedirle que forme a Dani", coste: 0, hacer: j => { j.efecto("carmen", "reconocimiento", 12); j.efecto("dani", "crecimiento", 6); },
        resultado: "Carmen enseña todo lo que sabe y Dani aprende un montón. Los dos encantados.", leccion: "Reconocer la experiencia de alguien y darle un papel nuevo es muy motivador." },
      { texto: "Hacerle un regalo", coste: 500, hacer: j => { j.efecto("carmen", "dinero", 6); },
        resultado: "Lo agradece, pero sigue sintiéndose apartada.", leccion: "El dinero no siempre cubre lo que la persona necesita." },
      { texto: "No hacer nada", coste: 0, hacer: j => { j.efecto("carmen", "reconocimiento", -10); },
        resultado: "Carmen cuenta los días que le quedan.", leccion: "Cada persona tiene necesidades distintas según su momento vital." },
    ] },

  { mes: 8, titulo: "¡Proyecto urgente!", quien: "marta",
    texto: "Marta ha cerrado un cliente grande que necesita un trabajo enorme para final de mes. Pagaría muy bien.",
    opciones: [
      { texto: "Horas extra obligatorias para todos", coste: 0, hacer: j => { j.dinero += 3500; j.efecto("todos", "flexibilidad", -8); },
        resultado: "Llegáis a tiempo (+3.500 €), pero el equipo acaba agotado.", leccion: "Exprimir al equipo da dinero a corto plazo y lo quema a largo." },
      { texto: "Pedir voluntarios y pagar las horas extra", coste: 1500, hacer: j => { j.dinero += 3500; j.efecto("todos", "dinero", 5); },
        resultado: "Llegáis a tiempo (+3.500 €). Quien quiso, ganó un extra.", leccion: "Recompensar el esfuerzo extra de forma justa mantiene la motivación." },
      { texto: "Que el equipo decida cómo organizarse", coste: 0, hacer: j => { j.dinero += 3000; j.efecto("todos", "participacion", 6); },
        resultado: "Se reparten el trabajo a su manera y lo sacan (+3.000 €).", leccion: "Equipos autónomos: se responsabilizan de una tarea completa y rinden cuentas." },
      { texto: "Rechazar el proyecto", coste: 0, hacer: j => { j.efecto("marta", "reconocimiento", -8); },
        resultado: "Marta no entiende por qué le has hecho perder su mejor venta.", leccion: "No decidir también tiene consecuencias." },
    ] },

  { mes: 9, titulo: "Dani quiere aprender", quien: "dani",
    texto: "Dani ha encontrado un curso de marketing digital y te pregunta si la empresa se lo pagaría.",
    variantes: [
      { si: j => j.emp("dani").formado, titulo: "Dani vuelve con ideas", quien: "dani",
        nota: "Como ya le pagaste un curso a Dani, vuelve con muchas ideas nuevas.",
        texto: "Dani propone una campaña en redes sociales con lo que ha aprendido.",
        opciones: [
          { texto: "Dejar que la lleve él", coste: 300, hacer: j => { j.efecto("dani", "crecimiento", 8); j.efecto("dani", "participacion", 4); j.dinero += 1500; },
            resultado: "La campaña funciona: llegan clientes nuevos (+1.500 €).", leccion: "La formación beneficia al trabajador y a la empresa." },
          { texto: "Ahora no toca", coste: 0, hacer: j => { j.efecto("dani", "crecimiento", -6); },
            resultado: "Dani se pregunta para qué hizo el curso.", leccion: "Formar y no dejar aplicar lo aprendido desmotiva." },
        ] },
    ],
    opciones: [
      { texto: "Pagarle el curso", coste: 1000, hacer: j => { j.emp("dani").formado = true; j.efecto("dani", "crecimiento", 12); },
        resultado: "Dani vuelve con ideas nuevas para la empresa.", leccion: "La formación beneficia al trabajador y a la empresa." },
      { texto: "Darle un proyecto propio para que aprenda haciendo", coste: 0, hacer: j => { j.efecto("dani", "crecimiento", 8); j.efecto("dani", "participacion", 3); },
        resultado: "Se equivoca un par de veces, pero aprende y se siente útil.", leccion: "Delegar y confiar también hace crecer a las personas." },
      { texto: "«Ahora no hay presupuesto»", coste: 0, hacer: j => { j.efecto("dani", "crecimiento", -8); },
        resultado: "Dani empieza a mirar ofertas de otras empresas.", leccion: "Si alguien no puede crecer, buscará hacerlo en otro sitio." },
    ] },

  { mes: 10, titulo: "Marta quiere liderar", quien: "marta",
    texto: "La startup crece y Marta quiere coordinar a un pequeño equipo. ¿Está preparada?",
    variantes: [
      { si: j => j.flags["360"], titulo: "Marta quiere liderar", quien: "marta",
        nota: "Como ya hiciste una evaluación 360°, sabes cómo ven a Marta sus compañeros: muy buena vendiendo, pero le cuesta escuchar.",
        texto: "La startup crece y Marta quiere coordinar a un pequeño equipo.",
        opciones: [
          { texto: "Ascenderla y pagarle formación en liderazgo", coste: 800, hacer: j => { j.efecto("marta", "crecimiento", 10); j.efecto("marta", "reconocimiento", 6); },
            resultado: "Marta trabaja justo lo que le faltaba y el equipo la acepta.", leccion: "El 360° detecta fortalezas y áreas de mejora para desarrollar a la persona." },
          { texto: "Todavía no", coste: 0, hacer: j => { j.efecto("marta", "crecimiento", -6); },
            resultado: "Marta se siente frenada.", leccion: "Si la promoción no se corresponde con los méritos, se pierde talento." },
        ] },
    ],
    opciones: [
      { texto: "Hacer antes una evaluación 360°", coste: 1500, hacer: j => { j.flags["360"] = true; j.efecto("marta", "crecimiento", 8); j.efecto("todos", "participacion", 3); },
        resultado: "Sus compañeros dicen, de forma anónima, que vende genial pero le cuesta escuchar. Ya sabe qué trabajar.", leccion: "La evaluación 360° recoge la opinión de todos los que trabajan con la persona." },
      { texto: "Ascenderla sin más", coste: 0, hacer: j => { j.efecto("marta", "reconocimiento", 8); j.efecto(["dani", "omar"], "participacion", -4); },
        resultado: "Marta está feliz, pero su forma de mandar choca con Dani y Omar.", leccion: "Sin información sobre cómo la ven los demás, es difícil acertar." },
      { texto: "«Ya lo hablaremos»", coste: 0, hacer: j => { j.efecto("marta", "crecimiento", -6); },
        resultado: "Marta se siente frenada.", leccion: "Si la promoción no se corresponde con los méritos, se pierde talento." },
    ] },

  { mes: 11, titulo: "Omar no encaja", quien: "omar",
    texto: "Omar come solo cada día. Los demás hacen planes y no se acuerdan de avisarle.",
    variantes: [
      { si: j => j.fel(j.emp("omar")) >= 62, titulo: "Omar invita a comer", quien: "omar",
        nota: "Como Omar ya se siente parte del equipo, es él quien propone el plan.",
        texto: "Omar quiere cocinar un plato de su país para todo el equipo el viernes.",
        opciones: [
          { texto: "¡Comida de equipo en la oficina!", coste: 200, hacer: j => { j.efecto("todos", "participacion", 4); j.efecto("omar", "reconocimiento", 6); },
            resultado: "Todos repiten. Omar está feliz.", leccion: "Un equipo diverso que se conoce trabaja mejor junto." },
          { texto: "Mejor no, que hay mucho trabajo", coste: 0, hacer: j => { j.efecto("omar", "participacion", -8); },
            resultado: "Omar se siente rechazado.", leccion: "La diversidad hay que cuidarla." },
        ] },
    ],
    opciones: [
      { texto: "Organizar una comida de equipo", coste: 400, hacer: j => { j.efecto("omar", "participacion", 10); j.efecto("todos", "participacion", 3); },
        resultado: "Descubren que Omar cocina de maravilla. Ya tiene planes para el viernes.", leccion: "Aceptar que personas distintas trabajen juntas es clave en los equipos diversos." },
      { texto: "Que Omar lidere un proyecto con otros", coste: 0, hacer: j => { j.efecto("omar", "participacion", 8); j.efecto("omar", "crecimiento", 4); },
        resultado: "Trabajar codo con codo les une.", leccion: "Implicar a la persona en el equipo crea sentido de pertenencia." },
      { texto: "Ya se adaptará", coste: 0, hacer: j => { j.efecto("omar", "participacion", -10); },
        resultado: "Omar se siente cada vez más solo.", leccion: "La diversidad hay que gestionarla; no se arregla sola." },
    ] },

  { mes: 12, titulo: "¡Llega la Navidad!", quien: "dani",
    texto: "Último mes del año. El equipo espera algo especial.",
    opciones: [
      { texto: "Fiesta de Navidad", coste: 1200, hacer: j => { j.efecto("todos", "reconocimiento", 5); j.efecto("todos", "participacion", 3); },
        resultado: "Cena, karaoke y amigo invisible. Gran final de año.", leccion: "Celebrar juntos refuerza la pertenencia." },
      { texto: "Cesta de Navidad para cada uno", coste: 600, hacer: j => { j.efecto("todos", "dinero", 5); },
        resultado: "Turrón y jamón para todos.", leccion: "Un detalle material se agradece, aunque dura poco." },
      { texto: "Un día libre extra", coste: 0, hacer: j => { j.efecto("todos", "flexibilidad", 6); j.prodExtra -= 1; },
        resultado: "Un día más con la familia.", leccion: "El tiempo libre también es una recompensa." },
      { texto: "Nada, que trabajen", coste: 0, hacer: j => { j.efecto("todos", "reconocimiento", -5); },
        resultado: "Las caras lo dicen todo.", leccion: "No reconocer el esfuerzo del año desmotiva." },
    ] },
];

const PREGUNTAS_DEBATE = [
  "¿Qué acción os pareció más eficaz y por qué? ¿Habría funcionado igual con todos los empleados?",
  "¿Por qué la calefacción o el aire acondicionado no hacían a nadie más feliz de lo normal?",
  "¿Qué pasó con el efecto de subir el sueldo con el paso de los meses?",
  "¿En qué situaciones os ayudó haber hecho algo en los meses anteriores?",
];
