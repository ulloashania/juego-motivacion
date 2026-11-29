// Motor y pantalla del juego. El contenido (textos y números) está en datos.js.

const DINERO_INICIAL = 12000;
const GASTOS_FIJOS = 4500;      // alquiler, sueldos base, etc. cada mes
const PRODUCE_POR_PERSONA = 1500; // lo que aporta al mes una persona al 100 % de felicidad
const PUNTOS_POR_MES = 2;
const SEGUNDOS_POR_MES = 120;  // 2 minutos por mes: 12 meses = 24 minutos de juego
const FUERZA = 0.6;          // cuánto suben las cosas buenas que se hacen para todo el equipo (dificultad)

const QUE_VALORA = {
  confort: "estar a gusto en la oficina",
  dinero: "el dinero",
  flexibilidad: "tener flexibilidad de horario",
  participacion: "participar y sentirse parte del equipo",
  crecimiento: "aprender y crecer en su puesto",
  reconocimiento: "que se reconozca su trabajo",
};

let j; // estado de la partida

const $ = sel => document.querySelector(sel);
const euros = n => (n < 0 ? "-" : "") + Math.abs(Math.round(n)).toLocaleString("es-ES") + " €";
const limitar = (n, a, b) => Math.max(a, Math.min(b, n));

function nuevaPartida() {
  j = {
    mes: 1, dinero: DINERO_INICIAL, costeMensual: 0, prodExtra: 0, puntos: PUNTOS_POR_MES,
    flags: {}, veces: {}, hechas: new Set(), usos: {}, idos: [],
    empleados: EMPLEADOS.map(e => ({ ...e, f: e.felicidad, temp: 0, presente: true })),
    cambios: {}, catsTurno: new Set(),
  };
  Object.keys(CATEGORIAS).forEach(c => (j.usos[c] = 0));

  j.emp = id => j.empleados.find(e => e.id === id);
  j.presentes = () => j.empleados.filter(e => e.presente);
  j.fel = e => limitar(Math.round(e.f + e.temp), 0, 100);
  j.loQueMasValora = e => QUE_VALORA[Object.entries(e.necesidades).sort((a, b) => b[1] - a[1])[0][0]];

  j.efecto = (quien, cat, base) => {
    const lista = quien === "todos" ? j.presentes()
      : (Array.isArray(quien) ? quien : [quien]).map(j.emp).filter(e => e && e.presente);
    if (base > 0) j.catsTurno.add(cat);
    for (const e of lista) {
      let d = base * e.necesidades[cat] * (base > 0 && quien === "todos" ? FUERZA : 1);
      if (cat === "dinero" && d > 0) { e.temp += d; }          // el efecto del dinero se va pasando
      else if (cat === "confort" && d > 0) {                    // la comodidad no sube de "normal"
        d = Math.max(0, Math.min(d, 60 - j.fel(e))); e.f += d;
      } else e.f += d;
      e.f = limitar(e.f, 0, 100);
      j.cambios[e.id] = (j.cambios[e.id] || 0) + d;
    }
  };

  j.despedir = (id, motivo) => {
    const e = j.emp(id);
    if (!e || !e.presente) return;
    e.presente = false; j.idos.push({ nombre: e.nombre, mes: j.mes, motivo });
  };
}

// ---------- Cálculos ----------
function felicidadMedia() {
  const p = j.presentes();
  return p.length ? Math.round(p.reduce((s, e) => s + j.fel(e), 0) / p.length) : 0;
}
function ingresosMes() {
  const base = j.presentes().reduce((s, e) => s + (j.fel(e) / 100) * PRODUCE_POR_PERSONA * (e.id === "marta" ? 1.4 : 1), 0);
  return Math.round(base * (1 + j.prodExtra / 100));
}
function productividad() {
  const maximo = EMPLEADOS.reduce((s, e) => s + PRODUCE_POR_PERSONA * (e.id === "marta" ? 1.4 : 1), 0);
  return limitar(Math.round((ingresosMes() / maximo) * 100), 0, 100);
}

// ---------- Dibujos ----------
function personaje(e, fel, { mesa = true } = {}) {
  const T = 'stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"';
  const pelo = e.pelo, piel = e.piel;
  let atras = "", delante = "";
  switch (e.peinado) {
    case "largo":
      atras = `<path d="M24 50 Q20 16 50 17 Q80 16 76 50 L79 84 Q66 80 66 64 L34 64 Q34 80 21 84 Z" fill="${pelo}" ${T}/>`;
      delante = `<path d="M26 44 Q28 22 50 22 Q72 22 74 44 Q62 30 46 34 Q34 36 26 44 Z" fill="${pelo}" ${T}/>`; break;
    case "media":
      atras = `<path d="M24 52 Q20 16 50 17 Q80 16 76 52 L76 70 L24 70 Z" fill="${pelo}" ${T}/>`;
      delante = `<path d="M26 44 Q28 22 50 22 Q72 22 74 44 Q60 28 26 44 Z" fill="${pelo}" ${T}/>`; break;
    case "mono":
      delante = `<circle cx="50" cy="19" r="10" fill="${pelo}" ${T}/><path d="M26 46 Q26 24 50 24 Q74 24 74 46 Q66 34 50 34 Q34 34 26 46 Z" fill="${pelo}" ${T}/>`; break;
    case "coleta":
      atras = `<ellipse cx="78" cy="52" rx="8" ry="16" fill="${pelo}" ${T}/>`;
      delante = `<path d="M26 46 Q26 22 50 22 Q74 22 74 46 Q64 32 50 31 Q36 32 26 46 Z" fill="${pelo}" ${T}/>`; break;
    case "rizado":
      delante = [[30,34],[38,26],[50,23],[62,26],[70,34],[44,30],[56,30]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${pelo}" ${T}/>`).join(""); break;
    case "pincho":
      delante = `<path d="M26 45 L27 27 L35 32 L38 18 L47 28 L52 15 L59 28 L67 19 L68 32 L75 29 L74 45 Q62 33 50 33 Q38 33 26 45 Z" fill="${pelo}" ${T}/>`; break;
    case "gorro":
      delante = `<path d="M25 42 Q25 15 50 15 Q75 15 75 42 Z" fill="#e2574c" ${T}/><rect x="23" y="36" width="54" height="9" rx="4" fill="#f4f1ea" ${T}/>`; break;
    default:
      delante = `<path d="M26 46 Q25 21 50 21 Q75 21 74 46 Q67 31 50 31 Q33 31 26 46 Z" fill="${pelo}" ${T}/>`;
  }
  let ojos, boca, extra = "";
  if (fel >= 75) {
    ojos = `<path d="M37 49 Q41 44 45 49" fill="none" ${T}/><path d="M55 49 Q59 44 63 49" fill="none" ${T}/>`;
  } else {
    ojos = `<circle cx="41" cy="48" r="3.2" fill="#2b2b2b"/><circle cx="59" cy="48" r="3.2" fill="#2b2b2b"/>`;
  }
  if (fel >= 65) boca = `<path d="M40 59 Q50 70 60 59 Z" fill="#fff" ${T}/>`;
  else if (fel >= 45) boca = `<path d="M42 61 Q50 65 58 61" fill="none" ${T}/>`;
  else if (fel >= 25) boca = `<path d="M42 63 L58 63" fill="none" ${T}/>`;
  else boca = `<path d="M41 66 Q50 57 59 66" fill="none" ${T}/>`;
  if (fel >= 65) extra += `<circle cx="34" cy="57" r="4" fill="#ff8a8a" opacity=".55"/><circle cx="66" cy="57" r="4" fill="#ff8a8a" opacity=".55"/>`;
  if (fel < 25) extra += `<path d="M35 41 L45 44 M65 41 L55 44" ${T}/><path d="M74 40 Q78 47 74 50 Q70 47 74 40 Z" fill="#8fd3ff" ${T}/>`;
  const cuerpo = `<path d="M17 112 Q17 79 50 77 Q83 79 83 112 Z" fill="${e.ropa}" ${T}/>
    <rect x="44" y="68" width="12" height="12" fill="${piel}" ${T}/>`;
  const cabeza = `${atras}<circle cx="50" cy="48" r="24" fill="${piel}" ${T}/>${delante}${ojos}${boca}${extra}`;
  const escritorio = mesa ? `<rect x="33" y="85" width="34" height="19" rx="2" fill="#d9dde3" ${T}/><circle cx="50" cy="94" r="2.5" fill="#b8bec7"/>
    <rect x="4" y="102" width="92" height="26" rx="3" fill="#c8935a" ${T}/><path d="M4 110 H96" stroke="#a87443" stroke-width="2"/>` : "";
  return `<svg viewBox="0 0 100 ${mesa ? 130 : 112}" class="pj" aria-hidden="true">${cuerpo}${cabeza}${escritorio}</svg>`;
}

function sillaVacia() {
  return `<svg viewBox="0 0 100 130" class="pj" aria-hidden="true">
    <rect x="30" y="60" width="40" height="40" rx="8" fill="#9aa3ad" stroke="#2b2b2b" stroke-width="2.5"/>
    <rect x="4" y="102" width="92" height="26" rx="3" fill="#c8935a" stroke="#2b2b2b" stroke-width="2.5"/>
    <rect x="58" y="90" width="22" height="12" fill="#f4f1ea" stroke="#2b2b2b" stroke-width="2" transform="rotate(-8 69 96)"/></svg>`;
}

// ---------- Pantalla ----------
function barra(valor, max = 100, clase = "") {
  return `<div class="barra ${clase}"><span style="width:${limitar((valor / max) * 100, 0, 100)}%"></span></div>`;
}
function colorFel(f) { return f >= 65 ? "bien" : f >= 40 ? "regular" : "mal"; }
function emojiFel(f) { return f >= 75 ? "😄" : f >= 60 ? "🙂" : f >= 40 ? "😐" : f >= 20 ? "😟" : "😡"; }

function pintarTodo() { pintarCabecera(); pintarOficina(); pintarAcciones(); }

function pintarCabecera() {
  const media = felicidadMedia();
  const estacion = [12, 1, 2].includes(j.mes) ? "❄️" : [6, 7, 8].includes(j.mes) ? "☀️" : [3, 4, 5].includes(j.mes) ? "🌸" : "🍂";
  $("#cabecera").innerHTML = `
    <div class="mes"><span class="estacion">${estacion}</span><div><b>${MESES[j.mes - 1]}</b><small>Mes ${j.mes} de 12</small></div></div>
    <div class="crono" id="crono"><small>Tiempo del mes</small><b>—</b><button type="button" aria-label="Pausar o seguir">⏸</button></div>
    <div class="indicador"><small>Felicidad del equipo</small><div class="fila">${emojiFel(media)} <b>${media}%</b></div>${barra(media, 100, colorFel(media))}</div>
    <div class="indicador"><small>Productividad</small><div class="fila">⚙️ <b>${productividad()}%</b></div>${barra(productividad())}</div>
    <div class="indicador"><small>Dinero</small><div class="fila">💶 <b class="${j.dinero < 0 ? "rojo" : ""}">${euros(j.dinero)}</b></div>
      <small class="sub">Gastos fijos: ${euros(GASTOS_FIJOS + j.costeMensual)}/mes</small></div>
    <div class="indicador"><small>Equipo</small><div class="fila">👥 <b>${j.presentes().length} de ${EMPLEADOS.length}</b></div>
      <small class="sub">${j.idos.length ? j.idos.length + " se han ido" : "Nadie se ha ido"}</small></div>`;
  $("#crono button").onclick = () => { if (!crono) return; j.pausado = !j.pausado; pintarCrono(); };
  pintarCrono();
}

function pintarOficina() {
  $("#oficina").innerHTML = j.empleados.map(e => {
    if (!e.presente) return `<div class="puesto vacio">${sillaVacia()}<div class="nombre">${e.nombre}</div><small>Se fue de la empresa</small></div>`;
    const f = j.fel(e);
    return `<button class="puesto" data-id="${e.id}" aria-label="Ver la ficha de ${e.nombre}">
      <span class="globo" id="globo-${e.id}"></span>
      ${personaje(e, f)}
      <div class="nombre">${e.nombre} <span>${emojiFel(f)}</span></div>
      <small>${e.puesto}</small>
      ${barra(f, 100, colorFel(f))}
    </button>`;
  }).join("");
  document.querySelectorAll(".puesto[data-id]").forEach(b => (b.onclick = () => abrirFicha(b.dataset.id)));
}

let pestana = "confort";
function pintarAcciones() {
  const pts = Array.from({ length: PUNTOS_POR_MES }, (_, i) => `<span class="punto ${i < j.puntos ? "lleno" : ""}"></span>`).join("");
  $("#puntos").innerHTML = `${pts} <span>${j.puntos ? `Te ${j.puntos === 1 ? "queda 1 acción" : `quedan ${j.puntos} acciones`} este mes` : "No te quedan acciones este mes"}</span>`;
  $("#pestanas").innerHTML = Object.entries(CATEGORIAS).map(([id, c]) =>
    `<button class="pestana ${id === pestana ? "activa" : ""}" data-cat="${id}" style="--c:${c.color}">${c.icono} ${c.nombre}</button>`).join("");
  document.querySelectorAll(".pestana").forEach(b => (b.onclick = () => { pestana = b.dataset.cat; pintarAcciones(); }));

  $("#lista-acciones").innerHTML = ACCIONES.filter(a => a.cat === pestana).map(a => {
    const motivo = porQueNoSePuede(a);
    const precio = a.coste ? euros(a.coste) : a.costeMensual ? `+${euros(a.costeMensual)}/mes` : "Gratis";
    return `<button class="accion" data-id="${a.id}" ${motivo ? "disabled" : ""} style="--c:${CATEGORIAS[a.cat].color}">
      <span class="icono">${a.icono}</span>
      <span class="texto"><b>${a.nombre}</b><small>${motivo || (a.personal ? "Elige a una persona" : "Para todo el equipo")}</small></span>
      <span class="precio">${precio}</span></button>`;
  }).join("");
  document.querySelectorAll(".accion").forEach(b => (b.onclick = () => usarAccion(ACCIONES.find(a => a.id === b.dataset.id))));
}

function porQueNoSePuede(a, e) {
  if (a.unaVez && (j.hechas.has(a.id) || j.flags[a.id])) return "Ya lo has hecho";
  if (a.soloMeses && !a.soloMeses.includes(j.mes)) return "Solo en " + a.soloMeses.map(m => MESES[m - 1].toLowerCase()).join(" o ");
  if (!j.puntos) return "No te quedan acciones este mes";
  if (a.coste > 0 && a.coste > j.dinero) return "No tienes dinero suficiente";
  if (a.minDinero && j.dinero < a.minDinero) return `Necesitas tener al menos ${euros(a.minDinero)}`;
  return "";
}

// ---------- Ventanas ----------
function ventana(html, clase = "") {
  $("#ventana").className = "ventana " + clase;
  $("#ventana-contenido").innerHTML = html;
  $("#capa").hidden = false;
  $("#ventana-contenido").scrollTop = 0;
}
function cerrarVentana() { $("#capa").hidden = true; }

function textoCambios(cambios) {
  const items = Object.entries(cambios).map(([id, d]) => [j.emp(id), Math.round(d)]).filter(([, d]) => d !== 0);
  if (!items.length) return `<p class="cambios nada">Nadie ha notado la diferencia.</p>`;
  return `<div class="cambios">${items.map(([e, d]) => `<span class="${d > 0 ? "sube" : "baja"}">${e.nombre} ${d > 0 ? "+" : ""}${d}</span>`).join("")}</div>`;
}

function mostrarGlobos(cambios) {
  Object.entries(cambios).forEach(([id, d]) => {
    d = Math.round(d); const g = document.getElementById("globo-" + id);
    if (!g || !d) return;
    g.textContent = (d > 0 ? "+" : "") + d; g.className = "globo ver " + (d > 0 ? "sube" : "baja");
    setTimeout(() => (g.className = "globo"), 1800);
  });
}

// Aplica algo (acción u opción) y apunta qué categorías se han usado.
function aplicar(fn) {
  j.cambios = {}; j.catsTurno = new Set();
  const texto = fn();
  j.catsTurno.forEach(c => j.usos[c]++);
  return { texto, cambios: { ...j.cambios } };
}

function usarAccion(a) {
  if (a.personal) return elegirPersona(a);
  ejecutarAccion(a);
}

function elegirPersona(a) {
  ventana(`<h2>${a.icono} ${a.nombre}</h2><p>¿Con quién?</p>
    <div class="elegir">${j.presentes().map(e => `<button class="mini" data-id="${e.id}">${personaje(e, j.fel(e), { mesa: false })}<b>${e.nombre}</b><small>${emojiFel(j.fel(e))} ${j.fel(e)}%</small></button>`).join("")}</div>
    <div class="botones"><button class="boton secundario" id="cancelar">Cancelar</button></div>`);
  document.querySelectorAll(".mini").forEach(b => (b.onclick = () => ejecutarAccion(a, j.emp(b.dataset.id))));
  $("#cancelar").onclick = cerrarVentana;
}

function ejecutarAccion(a, e) {
  j.dinero -= a.coste; j.puntos--; j.hechas.add(a.id);
  const { texto, cambios } = aplicar(() => a.hacer(j, e));
  pintarTodo(); mostrarGlobos(cambios);
  ventana(`<h2>${a.icono} ${a.nombre}</h2><p class="grande">${texto}</p>${textoCambios(cambios)}
    <div class="leccion"><b>💡 Lo que dice la teoría</b>${a.leccion}</div>
    <div class="botones"><button class="boton" id="vale">¡Vale!</button></div>`);
  $("#vale").onclick = cerrarVentana;
}

function abrirFicha(id) {
  const e = j.emp(id), f = j.fel(e);
  const motiva = e.conocido ? `<b>${j.loQueMasValora(e)}</b>` : `<i>No lo sabes todavía. Habla a solas con ${e.nombre} para descubrirlo.</i>`;
  const personales = ACCIONES.filter(a => a.personal);
  ventana(`<div class="ficha">${personaje(e, f, { mesa: false })}
      <div><h2>${e.nombre}, ${e.edad} años</h2><p class="puesto-txt">${e.puesto}</p><p>${e.historia}</p>
      <p>Felicidad: ${emojiFel(f)} <b>${f}%</b></p>${barra(f, 100, colorFel(f))}
      <p class="motiva">Lo que más le motiva: ${motiva}</p></div></div>
    <h3>¿Qué haces con ${e.nombre}?</h3>
    <div class="acciones-ficha">${personales.map(a => { const m = porQueNoSePuede(a);
      return `<button class="accion" data-id="${a.id}" ${m ? "disabled" : ""} style="--c:${CATEGORIAS[a.cat].color}"><span class="icono">${a.icono}</span>
      <span class="texto"><b>${a.nombre}</b><small>${m || CATEGORIAS[a.cat].nombre}</small></span><span class="precio">${a.coste ? euros(a.coste) : "Gratis"}</span></button>`; }).join("")}</div>
    <div class="botones"><button class="boton secundario" id="cerrar">Cerrar</button></div>`);
  document.querySelectorAll(".acciones-ficha .accion").forEach(b => (b.onclick = () => ejecutarAccion(ACCIONES.find(a => a.id === b.dataset.id), e)));
  $("#cerrar").onclick = cerrarVentana;
}

// ---------- Meses ----------
// Elige la situación del mes teniendo en cuenta lo que ya se ha hecho antes.
function situacionDelMes() {
  const s = SITUACIONES.find(x => x.mes === j.mes);
  if (!s) return null;
  const v = (s.variantes || []).find(v => v.si(j));
  const elegida = v || s;
  return { ...elegida, antes: v ? v.antes : s.antes, opciones: elegida.opciones.filter(o => !o.si || o.si(j)) };
}

function empezarMes() {
  j.puntos = PUNTOS_POR_MES;
  j.avisoTiempo = "";
  j.inicioMes = Object.fromEntries(j.empleados.map(e => [e.id, j.fel(e)]));
  arrancarCrono();
  pintarTodo();
  const s = situacionDelMes();
  if (!s || !j.emp(s.quien)?.presente) return ventana(`<h2>${MESES[j.mes - 1]}: un mes tranquilo</h2><p>No pasa nada especial. Aprovechad vuestras acciones.</p>
    <div class="botones"><button class="boton" id="vale">A trabajar</button></div>`), ($("#vale").onclick = cerrarVentana);

  if (s.antes) aplicar(() => s.antes(j));
  j.pendiente = s;
  pintarTodo();
  const e = j.emp(s.quien);
  ventana(`<div class="etiqueta">${MESES[j.mes - 1]} · Situación del mes</div>
    <div class="escena">${personaje(e, j.fel(e), { mesa: false })}<div class="bocadillo"><h2>${s.titulo}</h2><p>${s.texto}</p></div></div>
    ${s.nota ? `<div class="nota">✅ ${s.nota}</div>` : ""}
    <h3>¿Qué hacéis?</h3>
    <div class="opciones">${s.opciones.map((o, i) => `<button class="opcion" data-i="${i}" ${o.coste > 0 && o.coste > j.dinero ? "disabled" : ""}>
      <span>${o.texto}</span><span class="precio">${o.coste ? euros(o.coste) : "Gratis"}</span></button>`).join("")}</div>
    <p class="pista">Si se acaba el tiempo sin decidir, pasará lo de la última opción.</p>`, "situacion");
  document.querySelectorAll(".opcion").forEach(b => (b.onclick = () => elegirOpcion(s, s.opciones[b.dataset.i])));
}

function elegirOpcion(s, o, { sinVentana = false } = {}) {
  j.pendiente = null;
  j.dinero -= o.coste;
  const { cambios } = aplicar(() => o.hacer(j));
  pintarTodo(); mostrarGlobos(cambios);
  if (sinVentana) return;
  ventana(`<h2>${s.titulo}</h2><p class="elegido">Habéis elegido: <b>${o.texto}</b></p><p class="grande">${o.resultado}</p>${textoCambios(cambios)}
    <div class="leccion"><b>💡 Lo que dice la teoría</b>${o.leccion}</div>
    <div class="botones"><button class="boton" id="vale">Seguir</button></div>`);
  $("#vale").onclick = cerrarVentana;
}

// ---------- Temporizador ----------
let crono = null;
function arrancarCrono() {
  pararCrono();
  j.tiempo = SEGUNDOS_POR_MES; j.pausado = false;
  crono = setInterval(() => {
    if (j.pausado) return;
    j.tiempo--;
    pintarCrono();
    if (j.tiempo <= 0) tiempoAgotado();
  }, 1000);
}
function pararCrono() { if (crono) clearInterval(crono); crono = null; }
function pintarCrono() {
  const c = document.getElementById("crono");
  if (!c) return;
  const t = Math.max(0, j.tiempo || 0), m = Math.floor(t / 60), sg = String(t % 60).padStart(2, "0");
  c.className = "crono" + (t <= 20 && crono ? " poco" : "") + (j.pausado ? " pausado" : "");
  c.querySelector("b").textContent = crono ? `${m}:${sg}` : "—";
  c.querySelector("button").textContent = j.pausado ? "▶" : "⏸";
}
function tiempoAgotado() {
  pararCrono();
  if (j.pendiente) {
    const s = j.pendiente, o = s.opciones[s.opciones.length - 1];
    elegirOpcion(s, o, { sinVentana: true });
    j.avisoTiempo = `⏰ Se acabó el tiempo sin decidir «${s.titulo}». Pasó esto: ${o.resultado}`;
  } else j.avisoTiempo = "⏰ ¡Se acabó el tiempo del mes!";
  terminarMes();
}

function terminarMes() {
  pararCrono(); pintarCrono();
  const avisos = j.avisoTiempo ? [j.avisoTiempo] : [];
  // Condiciones de la oficina según la estación
  j.cambios = {};
  if ([12, 1, 2].includes(j.mes) && !j.flags.calefaccion) { j.efecto("todos", "confort", -3); avisos.push("❄️ Sin calefacción, el frío pasa factura."); }
  if ([6, 7, 8].includes(j.mes) && !j.flags.aire) { j.efecto("todos", "confort", -4); avisos.push("☀️ Sin aire acondicionado, el calor agota a todos."); }
  // La rutina desgasta y el efecto del dinero se va pasando
  j.presentes().forEach(e => {
    e.f -= 2;
    if (e.f > 50) e.f -= (e.f - 50) * 0.2; // uno se acostumbra a lo bueno
    if (e.id === "pedro" && !e.enriquecido) e.f -= 2;
    if (e.temp > 0.5) e.temp *= 0.55; else e.temp = 0;
  });
  if (j.empleados.some(e => e.temp > 1)) avisos.push("💶 La alegría por el dinero se va pasando poco a poco.");
  avisos.push("🔁 La rutina desgasta un poco a todo el mundo cada mes, y uno se acostumbra a lo bueno.");

  const ingresos = ingresosMes(), gastos = GASTOS_FIJOS + j.costeMensual;
  j.dinero += ingresos - gastos;

  // ¿Se va alguien?
  const seVan = j.presentes().filter(e => j.fel(e) < 15);
  seVan.forEach(e => j.despedir(e.id, `${e.nombre} estaba muy descontento y ha encontrado otro trabajo.`));

  const cambiosMes = {};
  j.empleados.forEach(e => { if (e.presente || seVan.includes(e)) cambiosMes[e.id] = j.fel(e) - j.inicioMes[e.id]; });
  pintarTodo();

  const quiebra = j.dinero < -5000;
  ventana(`<h2>Resumen de ${MESES[j.mes - 1].toLowerCase()}</h2>
    <div class="cuentas"><div>Ingresos<b class="sube">${euros(ingresos)}</b></div><div>Gastos<b class="baja">${euros(gastos)}</b></div>
      <div>Resultado<b class="${ingresos - gastos >= 0 ? "sube" : "baja"}">${euros(ingresos - gastos)}</b></div></div>
    <p class="pista">Un equipo más feliz produce más: los ingresos dependen de la felicidad de cada persona.</p>
    <h3>Cómo ha cambiado el ánimo este mes</h3>${textoCambios(cambiosMes)}
    <ul class="avisos">${avisos.map(a => `<li>${a}</li>`).join("")}</ul>
    ${seVan.map(e => `<div class="alerta">🚪 ${e.nombre} se ha ido de la empresa. Estaba muy descontento.</div>`).join("")}
    ${quiebra ? `<div class="alerta">💸 La empresa se ha quedado sin dinero.</div>` : ""}
    <div class="botones"><button class="boton" id="seguir">${j.mes === 12 || quiebra ? "Ver cómo lo has hecho" : "Empezar " + MESES[j.mes].toLowerCase()}</button></div>`);
  $("#seguir").onclick = () => {
    if (j.mes === 12 || quiebra) return informeFinal(quiebra);
    j.mes++; cerrarVentana(); empezarMes();
  };
}

// ---------- Final ----------
function informeFinal(quiebra) {
  const media = felicidadMedia(), quedan = j.presentes().length;
  let medalla, titulo;
  if (quiebra) { medalla = "💸"; titulo = "La empresa ha quebrado"; }
  else if (media >= 72 && quedan === EMPLEADOS.length) { medalla = "🏆"; titulo = "¡Líder de 10!"; }
  else if (media >= 60) { medalla = "🥈"; titulo = "Buen líder"; }
  else if (media >= 45) { medalla = "🥉"; titulo = "Vas por buen camino"; }
  else { medalla = "😓"; titulo = "Equipo quemado"; }

  const total = Object.values(j.usos).reduce((a, b) => a + b, 0) || 1;
  const conocidos = j.empleados.filter(e => e.conocido).length;
  const notas = [];
  if (j.usos.confort / total > 0.3) notas.push("Te has centrado mucho en la oficina. La comodidad evita quejas, pero no motiva: son factores de higiene.");
  if (j.usos.dinero / total > 0.3) notas.push("Has tirado mucho de dinero. Funciona al principio, pero su efecto se va pasando y el gasto se queda.");
  if (!j.usos.participacion) notas.push("No has hecho participar al equipo. Cuando la gente participa, siente que la empresa también es suya.");
  if (!j.usos.crecimiento) notas.push("Nadie ha podido crecer en su puesto. Enriquecer el trabajo y dar formación motiva mucho.");
  if (conocidos < 4) notas.push(`Solo has hablado a solas con ${conocidos} de ${EMPLEADOS.length} personas. Cada una necesita algo distinto: conocerlas es el primer paso.`);
  if (j.idos.length) notas.push(`Se ${j.idos.length === 1 ? "ha ido 1 persona" : `han ido ${j.idos.length} personas`}. Retener el talento es parte del trabajo del líder.`);
  if (!notas.length) notas.push("Has combinado muy bien las distintas técnicas. ¡Así se hace!");
  notas.push("No hay una receta que funcione siempre: depende de cada persona y de cada situación.");

  const max = Math.max(...Object.values(j.usos), 1);
  ventana(`<div class="final"><div class="medalla">${medalla}</div><h2>${titulo}</h2>
    <div class="cuentas"><div>Felicidad media<b>${media}%</b></div><div>Siguen contigo<b>${quedan} de ${EMPLEADOS.length}</b></div><div>Dinero<b>${euros(j.dinero)}</b></div></div>
    <div class="equipo-final">${j.empleados.map(e => `<div class="${e.presente ? "" : "ido"}">${personaje(e, e.presente ? j.fel(e) : 10, { mesa: false })}<small>${e.nombre}<br>${e.presente ? j.fel(e) + "%" : "Se fue"}</small></div>`).join("")}</div>
    <h3>Qué tipo de acciones has usado</h3>
    <div class="usos">${Object.entries(CATEGORIAS).map(([id, c]) => `<div class="uso"><span>${c.icono} ${c.nombre}</span><div class="barra"><span style="width:${(j.usos[id] / max) * 100}%;background:${c.color}"></span></div><b>${j.usos[id]}</b></div>`).join("")}</div>
    <h3>Lo que te enseña tu partida</h3><ul class="notas">${notas.map(n => `<li>${n}</li>`).join("")}</ul>
    <h3>Para comentar en clase</h3><ol class="debate">${PREGUNTAS_DEBATE.map(p => `<li>${p}</li>`).join("")}</ol>
    <div class="botones"><button class="boton" id="otra">Jugar otra vez</button></div></div>`, "grande-v");
  $("#otra").onclick = () => { cerrarVentana(); inicio(); };
  pararCrono(); pintarCrono();
}

// ---------- Inicio ----------
function inicio() {
  nuevaPartida(); pintarTodo();
  ventana(`<div class="portada"><div class="logo">👔</div><h1>¡Jefe por un año!</h1>
    <p class="grande">Acabáis de montar una startup con ${EMPLEADOS.length} personas. Vuestra misión: que estén motivadas durante los próximos 12 meses. Decidís entre toda la clase.</p>
    <div class="reglas">
      <div>⏱️ <b>Cada mes dura ${SEGUNDOS_POR_MES / 60} minutos</b>. En total, ${(SEGUNDOS_POR_MES / 60) * 12} minutos de juego.</div>
      <div>📅 <b>Cada mes</b> pasa algo y hay que decidir. Lo que hagáis cuenta para los meses siguientes.</div>
      <div>✋ Además, tenéis <b>${PUNTOS_POR_MES} acciones</b> al mes para lo que queráis.</div>
      <div>👆 <b>Tocad a cada persona</b> para conocerla. No a todos les motiva lo mismo.</div>
      <div>💶 Cuidado con el <b>dinero</b>: un equipo feliz produce más.</div>
      <div>🚪 Si alguien está muy descontento, <b>se irá</b>.</div>
    </div>
    <div class="botones"><button class="boton" id="empezar">¡Empezar!</button></div></div>`, "grande-v");
  $("#empezar").onclick = () => { cerrarVentana(); empezarMes(); };
}

$("#terminar").onclick = () => {
  if (j.puntos && !confirm(`Aún te ${j.puntos === 1 ? "queda 1 acción" : `quedan ${j.puntos} acciones`}. ¿Terminar el mes igualmente?`)) return;
  terminarMes();
};
inicio();
