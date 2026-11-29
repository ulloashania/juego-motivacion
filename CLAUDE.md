# Juego de motivación (para la clase de Isabella)

Simulación en 2D, estilo cómic, para que los alumnos de Isabella (prima de Shania, con dos L) practiquen el tema 20 de Administración de la Empresa: «Técnicas modernas de motivación y gestión de recursos humanos». Se juega entre toda la clase (unas 30 personas) en el proyector: la clase dirige **Croqueta Labs** (una startup con una app de croquetas caseras a domicilio, nombre y textos en `EMPRESA` de `datos.js`) con 6 empleados durante 12 meses. Cada mes dura 2 minutos (24 minutos en total): una situación y todas las acciones que quieran mientras haya tiempo y dinero (cada acción, una vez al mes con cada persona).

Proyecto personal de Shania (no de Gorditos SL). Si Ricardo se apunta más adelante, se le invita al repo y se añade su sección.

## Cómo está hecho

- Web estática sin instalar nada: `index.html`, `estilos.css`, `datos.js` (todo el contenido: empleados, acciones, situaciones, textos de teoría) y `juego.js` (motor y pantalla).
- Para cambiar textos, costes o efectos se toca solo `datos.js`.
- Al cambiar un `.js` o `.css`, subir el número `?v=` en `index.html` y `movil.html`: si no, los móviles siguen usando la versión vieja guardada.
- Para verla: abrir `index.html` en el navegador (no necesita servidor).
- Ideas clave del juego, sacadas del tema:
  - Oficina y comodidad (calefacción, aire acondicionado, café) solo quitan el descontento: no suben a nadie por encima de 60 (factores de higiene de Herzberg).
  - El efecto del dinero se va pasando cada mes y las subidas de sueldo dejan un gasto fijo.
  - Cada empleado valora cosas distintas (diversidad); se descubre hablando a solas con cada persona.
  - Ampliar el puesto a secas puede salir mal; enriquecerlo funciona.
  - El bono por objetivos solo es justo si antes se han fijado objetivos con cada persona.
  - Las situaciones del mes tienen `variantes` que leen lo ya hecho (si ya hay aire acondicionado, en julio se rompe en vez de pedir ponerlo). Toda situación nueva debe tener en cuenta las acciones que la contradigan.
  - Si se acaba el tiempo sin decidir, se aplica la última opción de la situación.
- **Modo grupo** (idea de Ricardo, tipo Kahoot): al empezar se elige «Jugar en grupo» o «Jugar con una pantalla». En grupo, Isabella propone en la pantalla grande y los alumnos votan desde el móvil (`movil.html`, entran con QR y código de sala). Mayoría gana; empate en una acción = no; empate en una situación = decide Isabella; si nadie vota, la última opción.
  - `grupo.js` (pantalla grande), `movil.js` + `movil.css` (móvil), `red.js` (conexión). Los votos van por Firebase Realtime Database (`config-firebase.js`). Sin internet, el modo con una pantalla funciona igual.
  - Cada alumno tiene una partida "en la sombra" donde se hace lo que él votó (si no vota, lo que decida la clase). Al final, su móvil compara su resultado con el de la clase.
  - Para probar sin Firebase: servidor local y `index.html?local` (los "móviles" son otras pestañas con `movil.html?sala=XXXX&local`).
- Casi todo lo que se puede hacer para el equipo se puede hacer también con una sola persona (`personal: true`), porque cada una quiere cosas distintas.
- Es una clase de Administración y Dirección de Empresas: el panel de cuentas (ventas, gastos fijos, gastos mensuales añadidos, gasto en acciones, resultado y caja) se ve siempre, y el informe final trae indicadores, gráficos y análisis.
- Gráficos: SVG hecho a mano en `juego.js`, sin librerías. Azul `#2a78d6` y naranja `#eb6834` (paleta validada de la skill dataviz).
- Dificultad: constantes al principio de `juego.js` (`SEGUNDOS_POR_MES`, `FUERZA`, `FUERZA_PERSONAL`, `GASTOS_FIJOS`, `PRODUCE_POR_PERSONA`). Se comprobó simulando cientos de partidas: jugar al azar deja al equipo en torno al 60 %, jugar bien en torno al 70 %, solo dinero arruina la empresa y no hacer nada vacía la plantilla.

## Tareas en Hive

Las tareas viven en `TODO.md` con el formato de Hive:

- Secciones `## Claude`, `## Ricardo`, `## Shania`, `## Ricardo y Shania`, `## Hecho`, `## Registro`. `###` solo para agrupar.
- Si lo pedido tiene varias partes: una tarea con el objetivo, debajo la descripción con las palabras de quien lo pidió y una subtarea por parte (`  - [ ] …`, un solo nivel). Si es una sola cosa, tarea sola. No inventar subtareas.
- Lo que le toca a una persona (probar, revisar, decidir, unir) va tras `  Para Shania:` o `  Para Ricardo:`, después de las subtareas.
- Decisiones: `- [ ] Decidir: ¿…?` y debajo `  Opciones: A | B`. Fecha límite: `(para 20/11/2026)`.
- Lo hecho se marca en su sitio con `(hecha 12/11/2026, Nombre)`; a «Hecho» va la tarea entera al terminar. Cambiar solo las líneas afectadas, sin reordenar.
