# Juego de motivación (para la clase de Isabella)

Simulación en 2D, estilo cómic, para que los alumnos de Isabella (prima de Shania, con dos L) practiquen el tema 20 de Administración de la Empresa: «Técnicas modernas de motivación y gestión de recursos humanos». Se juega entre toda la clase (unas 30 personas) en el proyector: la clase dirige una startup de 6 personas durante 12 meses. Cada mes dura 2 minutos (24 minutos en total) y tiene una situación más 2 acciones.

Proyecto personal de Shania (no de Gorditos SL). Si Ricardo se apunta más adelante, se le invita al repo y se añade su sección.

## Cómo está hecho

- Web estática sin instalar nada: `index.html`, `estilos.css`, `datos.js` (todo el contenido: empleados, acciones, situaciones, textos de teoría) y `juego.js` (motor y pantalla).
- Para cambiar textos, costes o efectos se toca solo `datos.js`.
- Para verla: abrir `index.html` en el navegador (no necesita servidor).
- Ideas clave del juego, sacadas del tema:
  - Oficina y comodidad (calefacción, aire acondicionado, café) solo quitan el descontento: no suben a nadie por encima de 60 (factores de higiene de Herzberg).
  - El efecto del dinero se va pasando cada mes y las subidas de sueldo dejan un gasto fijo.
  - Cada empleado valora cosas distintas (diversidad); se descubre hablando a solas con cada persona.
  - Ampliar el puesto a secas puede salir mal; enriquecerlo funciona.
  - El bono por objetivos solo es justo si antes se han fijado objetivos con cada persona.
  - Las situaciones del mes tienen `variantes` que leen lo ya hecho (si ya hay aire acondicionado, en julio se rompe en vez de pedir ponerlo). Toda situación nueva debe tener en cuenta las acciones que la contradigan.
  - Si se acaba el tiempo sin decidir, se aplica la última opción de la situación.
- Dificultad: constantes al principio de `juego.js` (`SEGUNDOS_POR_MES`, `FUERZA`, `GASTOS_FIJOS`, `PRODUCE_POR_PERSONA`).

## Tareas en Hive

Las tareas viven en `TODO.md` con el formato de Hive:

- Secciones `## Claude`, `## Ricardo`, `## Shania`, `## Ricardo y Shania`, `## Hecho`, `## Registro`. `###` solo para agrupar.
- Si lo pedido tiene varias partes: una tarea con el objetivo, debajo la descripción con las palabras de quien lo pidió y una subtarea por parte (`  - [ ] …`, un solo nivel). Si es una sola cosa, tarea sola. No inventar subtareas.
- Lo que le toca a una persona (probar, revisar, decidir, unir) va tras `  Para Shania:` o `  Para Ricardo:`, después de las subtareas.
- Decisiones: `- [ ] Decidir: ¿…?` y debajo `  Opciones: A | B`. Fecha límite: `(para 20/11/2026)`.
- Lo hecho se marca en su sitio con `(hecha 12/11/2026, Nombre)`; a «Hecho» va la tarea entera al terminar. Cambiar solo las líneas afectadas, sin reordenar.
