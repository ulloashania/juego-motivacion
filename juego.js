// Motor y pantalla del juego. El contenido (textos y números) está en datos.js.

const DINERO_INICIAL = 12000;
const GASTOS_FIJOS = 4500;       // alquiler, sueldos base, etc. cada mes
const PRODUCE_POR_PERSONA = 1500; // lo que aporta al mes una persona al 100 % de felicidad
const SEGUNDOS_POR_MES = 120;    // 2 minutos por mes: 12 meses = 24 minutos de juego
const FUERZA = 0.45;             // cuánto suben las cosas buenas que se hacen para todo el equipo (dificultad)
const FUERZA_PERSONAL = 0.8;     // lo mismo, para las que se hacen con una sola persona

const QUE_VALORA = {
  confort: "estar a gusto en la oficina",
  dinero: "el dinero",
  flexibilidad: "tener flexibilidad de horario",
  participacion: "participar y sentirse parte del equipo",
  crecimiento: "aprender y crecer en su puesto",
  reconocimiento: "que se reconozca su trabajo",
};
const AZUL = "#2a78d6", NARANJA = "#eb6834";

let j; // estado de la partida

const $ = sel => document.querySelector(sel);
const euros = n => (n < 0 ? "-" : "") + Math.abs(Math.round(n)).toLocaleString("es-ES") + " €";
const limitar = (n, a, b) => Math.max(a, Math.min(b, n));

function nuevaPartida() {
  j = {
    mes: 1, dinero: DINERO_INICIAL, costeMensual: 0, prodExtra: 0,
    flags: {}, veces: {}, hechas: new Set(), usadasMes: new Set(), usos: {}, gastoCat: {}, idos: [],
    empleados: EMPLEADOS.map(e => ({ ...e, f: e.felicidad, temp: 0, presente: true })),
    cambios: {}, catsTurno: new Set(), historial: [], gastoMes: 0, ingresoExtraMes: 0,
  };
  Object.keys(CATEGORIAS).forEach(c => { j.usos[c] = 0; j.gastoCat[c] = 0; });

  j.emp = id => j.empleados.find(e => e.id === id);
  j.presentes = () => j.empleados.filter(e => e.presente);
  j.fel = e => limitar(Math.round(e.f + e.temp), 0, 100);
  j.media = () => felicidadMedia();
  j.loQueMasValora = e => QUE_VALORA[Object.entries(e.necesidades).sort((a, b) => b[1] - a[1])[0][0]];
  j.ingresar = n => { j.dinero += n; j.ingresoExtraMes += n; };

  j.efecto = (quien, cat, base) => {
    const lista = quien === "todos" ? j.presentes()
      : (Array.isArray(quien) ? quien : [quien]).map(j.emp).filter(e => e && e.presente);
    if (base > 0) j.catsTurno.add(cat);
    for (const e of lista) {
      let d = base * e.necesidades[cat] * (base > 0 ? (quien === "todos" ? FUERZA : FUERZA_PERSONAL) : 1);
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
const peso = e => (e.id === "marta" ? 1.4 : 1); // Marta vende más que nadie
function ingresosMes() {
  const base = j.presentes().reduce((s, e) => s + (j.fel(e) / 100) * PRODUCE_POR_PERSONA * peso(e), 0);
  return Math.round(base * (1 + j.prodExtra / 100));
}
function productividad() {
  const maximo = EMPLEADOS.reduce((s, e) => s + PRODUCE_POR_PERSONA * peso(e), 0);
  return limitar(Math.round((ingresosMes() / maximo) * 100), 0, 100);
}
function gastar(n, cat) {
  if (!n) return;
  j.dinero -= n; j.gastoMes += n;
  if (cat) j.gastoCat[cat] += n;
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

// ---------- Gráficos (SVG sencillo, sin librerías) ----------
const MES_CORTO = MESES.map(m => m.slice(0, 3));

function escalaY(valores, { min0 = true, max100 = false } = {}) {
  let lo = Math.min(...valores, min0 ? 0 : Infinity), hi = Math.max(...valores, max100 ? 100 : -Infinity);
  if (max100) { lo = 0; hi = 100; }
  if (hi === lo) hi = lo + 1;
  const paso = Math.pow(10, Math.floor(Math.log10((hi - lo) / 4)));
  const bonito = [1, 2, 2.5, 5, 10].map(m => m * paso).find(p => (hi - lo) / p <= 4) || paso * 10;
  lo = Math.floor(lo / bonito) * bonito; hi = Math.ceil(hi / bonito) * bonito;
  const ticks = []; for (let v = lo; v <= hi + 1e-9; v += bonito) ticks.push(v);
  return { lo, hi, ticks };
}

function marcoGrafico(W, H, pad, esc, fmt) {
  const y = v => pad.t + (H - pad.t - pad.b) * (1 - (v - esc.lo) / (esc.hi - esc.lo));
  const x = m => pad.l + ((W - pad.l - pad.r) / 12) * (m - 0.5);
  let svg = esc.ticks.map(t => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(t)}" y2="${y(t)}" stroke="${t === 0 ? "#8a8070" : "#ece3d2"}" stroke-width="1"/>
    <text x="${pad.l - 8}" y="${y(t) + 4}" text-anchor="end" class="eje">${fmt(t)}</text>`).join("");
  svg += MES_CORTO.map((m, i) => `<text x="${x(i + 1)}" y="${H - 8}" text-anchor="middle" class="eje">${m}</text>`).join("");
  return { x, y, svg };
}

// Línea de una sola serie. datos: [{mes, valor}]
function grafLinea(datos, { fmt = v => v, max100 = false, alto = 200, tip }) {
  const W = 560, H = alto, pad = { l: 62, r: 14, t: 14, b: 28 };
  if (!datos.length) return `<p class="pista">Aún no hay datos.</p>`;
  const esc = escalaY(datos.map(d => d.valor), { max100 });
  const g = marcoGrafico(W, H, pad, esc, fmt);
  const camino = datos.map((d, i) => `${i ? "L" : "M"}${g.x(d.mes)},${g.y(d.valor)}`).join(" ");
  const puntos = datos.map(d => `<circle cx="${g.x(d.mes)}" cy="${g.y(d.valor)}" r="4.5" fill="${AZUL}" stroke="#fff" stroke-width="2"/>
    <circle cx="${g.x(d.mes)}" cy="${g.y(d.valor)}" r="14" fill="transparent" data-tip="${tip(d)}"/>`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="grafico-svg" role="img">${g.svg}
    <path d="${camino}" fill="none" stroke="${AZUL}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${puntos}</svg>`;
}

// Barras agrupadas por mes. series: [{nombre, color, valores: [{mes, valor}]}]
function grafBarras(series, { fmt = v => v, alto = 210 }) {
  const W = 560, H = alto, pad = { l: 62, r: 14, t: 14, b: 28 };
  const todos = series.flatMap(s => s.valores.map(v => v.valor));
  if (!todos.length) return `<p class="pista">Aún no hay datos.</p>`;
  const esc = escalaY(todos);
  const g = marcoGrafico(W, H, pad, esc, fmt);
  const ancho = ((W - pad.l - pad.r) / 12) * 0.36;
  let barras = "";
  series.forEach((s, k) => s.valores.forEach(v => {
    const x0 = g.x(v.mes) - ancho - 1 + k * (ancho + 2), y0 = g.y(Math.max(0, v.valor)), y1 = g.y(Math.min(0, v.valor));
    barras += `<rect x="${x0}" y="${y0}" width="${ancho}" height="${Math.max(1, y1 - y0)}" rx="3" fill="${s.color}" data-tip="${MESES[v.mes - 1]} · ${s.nombre}: ${euros(v.valor)}"/>`;
  }));
  const leyenda = series.map(s => `<span><i style="background:${s.color}"></i>${s.nombre}</span>`).join("");
  return `<div class="leyenda">${leyenda}</div><svg viewBox="0 0 ${W} ${H}" class="grafico-svg" role="img">${g.svg}${barras}</svg>`;
}

function minilinea(valores) {
  const W = 130, H = 40, n = valores.length;
  if (n < 2) return "";
  const x = i => 4 + (W - 8) * (i / (n - 1)), y = v => 4 + (H - 8) * (1 - v / 100);
  const d = valores.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  return `<svg viewBox="0 0 ${W} ${H}" class="minilinea"><line x1="4" x2="${W - 4}" y1="${y(50)}" y2="${y(50)}" stroke="#ece3d2"/>
    <path d="${d}" fill="none" stroke="${AZUL}" stroke-width="2" stroke-linecap="round"/><circle cx="${x(n - 1)}" cy="${y(valores[n - 1])}" r="3.5" fill="${AZUL}"/></svg>`;
}

// Tooltip para todo lo que tenga data-tip
const tip = document.createElement("div");
tip.className = "tip"; tip.hidden = true; document.body.appendChild(tip);
document.addEventListener("mouseover", ev => {
  const t = ev.target.closest && ev.target.closest("[data-tip]");
  if (!t) return (tip.hidden = true);
  tip.textContent = t.dataset.tip; tip.hidden = false;
});
document.addEventListener("mousemove", ev => { if (!tip.hidden) { tip.style.left = ev.clientX + 14 + "px"; tip.style.top = ev.clientY + 14 + "px"; } });

// ---------- Pantalla ----------
function barra(valor, max = 100, clase = "") {
  return `<div class="barra ${clase}"><span style="width:${limitar((valor / max) * 100, 0, 100)}%"></span></div>`;
}
function colorFel(f) { return f >= 65 ? "bien" : f >= 40 ? "regular" : "mal"; }
function emojiFel(f) { return f >= 75 ? "😄" : f >= 60 ? "🙂" : f >= 40 ? "😐" : f >= 20 ? "😟" : "😡"; }

function pintarTodo() { pintarCabecera(); pintarOficina(); pintarCuentas(); pintarAcciones(); }

function pintarCabecera() {
  const media = felicidadMedia();
  const estacion = [12, 1, 2].includes(j.mes) ? "❄️" : [6, 7, 8].includes(j.mes) ? "☀️" : [3, 4, 5].includes(j.mes) ? "🌸" : "🍂";
  $("#cabecera").innerHTML = `
    <div class="marca">${logo()}<div><b>${EMPRESA.nombre}</b><small>${EMPRESA.lema}</small></div></div>
    <div class="mes"><span class="estacion">${estacion}</span><div><b>${MESES[j.mes - 1]}</b><small>Mes ${j.mes} de 12</small></div></div>
    <div class="crono" id="crono"><small>Tiempo del mes</small><b>—</b><button type="button" aria-label="Pausar o seguir">⏸</button></div>
    <div class="indicador"><small>Felicidad del equipo</small><div class="fila">${emojiFel(media)} <b>${media}%</b></div>${barra(media, 100, colorFel(media))}</div>
    <div class="indicador"><small>Productividad</small><div class="fila">⚙️ <b>${productividad()}%</b></div>${barra(productividad())}</div>
    <div class="indicador"><small>Caja</small><div class="fila">💶 <b class="${j.dinero < 0 ? "rojo" : ""}">${euros(j.dinero)}</b></div>
      <small class="sub">${j.presentes().length} de ${EMPLEADOS.length} en el equipo</small></div>`;
  $("#crono button").onclick = () => { if (!crono) return; j.pausado = !j.pausado; pintarCrono(); };
  pintarCrono();
}

function logo() {
  return `<svg viewBox="0 0 60 40" class="logo-svg" aria-hidden="true"><ellipse cx="30" cy="22" rx="24" ry="13" fill="#d98b3a" stroke="#2b2b2b" stroke-width="3"/>
    <ellipse cx="24" cy="18" rx="8" ry="3" fill="#f2b36b"/><circle cx="18" cy="26" r="1.6" fill="#8a4f1c"/><circle cx="34" cy="28" r="1.6" fill="#8a4f1c"/><circle cx="40" cy="20" r="1.6" fill="#8a4f1c"/></svg>`;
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

// Las cuentas del mes, en directo
function filasCuentas(ventas, extra, gastado) {
  const resultado = ventas + extra - GASTOS_FIJOS - j.costeMensual - gastado;
  return { resultado, html: `<table class="tabla-cuentas">
    <tr><td>Ventas de croquetas <small>dependen de la felicidad del equipo</small></td><td class="sube">+${euros(ventas)}</td></tr>
    ${extra ? `<tr><td>Ingresos extra <small>pedidos especiales</small></td><td class="sube">+${euros(extra)}</td></tr>` : ""}
    <tr><td>Gastos fijos <small>alquiler y sueldos base</small></td><td class="baja">−${euros(GASTOS_FIJOS)}</td></tr>
    <tr><td>Gastos mensuales añadidos <small>subidas de sueldo, ascensos, fruta…</small></td><td class="baja">${j.costeMensual ? "−" + euros(j.costeMensual) : "0 €"}</td></tr>
    <tr><td>Gastado en acciones este mes</td><td class="baja">${gastado ? "−" + euros(gastado) : "0 €"}</td></tr>
    <tr class="total"><td>Resultado del mes</td><td class="${resultado >= 0 ? "sube" : "baja"}">${resultado >= 0 ? "+" : ""}${euros(resultado)}</td></tr>
  </table>` };
}

function pintarCuentas() {
  const { resultado, html } = filasCuentas(ingresosMes(), j.ingresoExtraMes, j.gastoMes);
  const cajaPrevista = j.dinero + ingresosMes() - GASTOS_FIJOS - j.costeMensual;
  const datos = j.historial.map(h => ({ mes: h.mes, valor: h.caja }));
  $("#cuentas").innerHTML = `<h2>💶 Las cuentas</h2>
    <div class="caja-grande"><small>Caja ahora</small><b class="${j.dinero < 0 ? "rojo" : ""}">${euros(j.dinero)}</b>
      <small>Al cerrar ${MESES[j.mes - 1].toLowerCase()} tendréis unos <b>${euros(cajaPrevista)}</b></small></div>
    <h3>Este mes (previsto)</h3>${html}
    ${datos.length ? `<h3>Caja al final de cada mes</h3>${grafLinea(datos, { fmt: v => (v / 1000).toLocaleString("es-ES") + " k", alto: 150, tip: d => `${MESES[d.mes - 1]}: ${euros(d.valor)}` })}` : ""}`;
}

let pestana = "confort";
function pintarAcciones() {
  $("#pestanas").innerHTML = Object.entries(CATEGORIAS).map(([id, c]) =>
    `<button class="pestana ${id === pestana ? "activa" : ""}" data-cat="${id}" style="--c:${c.color}">${c.icono} ${c.nombre}</button>`).join("");
  document.querySelectorAll(".pestana").forEach(b => (b.onclick = () => { pestana = b.dataset.cat; pintarAcciones(); }));

  const boton = a => {
    const motivo = porQueNoSePuede(a);
    const precio = [a.coste ? euros(a.coste) : "", a.costeMensual ? `+${euros(a.costeMensual)}/mes` : ""].filter(Boolean).join(" ") || "Gratis";
    return `<button class="accion" data-id="${a.id}" ${motivo ? "disabled" : ""} style="--c:${CATEGORIAS[a.cat].color}">
      <span class="icono">${a.icono}</span>
      <span class="texto"><b>${a.nombre}</b>${motivo ? `<small>${motivo}</small>` : ""}</span>
      <span class="precio">${precio}</span></button>`;
  };
  const deLaCat = ACCIONES.filter(a => a.cat === pestana);
  const equipo = deLaCat.filter(a => !a.personal), persona = deLaCat.filter(a => a.personal);
  $("#lista-acciones").innerHTML = `
    ${equipo.length ? `<h3 class="grupo">👥 Para todo el equipo</h3><div class="rejilla">${equipo.map(boton).join("")}</div>` : ""}
    ${persona.length ? `<h3 class="grupo">👤 Para una persona</h3><div class="rejilla">${persona.map(boton).join("")}</div>` : ""}`;
  document.querySelectorAll("#lista-acciones .accion").forEach(b => (b.onclick = () => usarAccion(ACCIONES.find(a => a.id === b.dataset.id))));
}

function porQueNoSePuede(a, e) {
  if (a.soloMeses && !a.soloMeses.includes(j.mes)) return "Solo en " + a.soloMeses.map(m => MESES[m - 1].toLowerCase()).join(" o ");
  if (a.personal) {
    if (e) {
      if (a.unaVez && e.hechas?.has(a.id)) return "Ya se lo habéis hecho";
      if (j.usadasMes.has(a.id + ":" + e.id)) return "Ya este mes";
    } else if (!j.presentes().some(p => !porQueNoSePuede(a, p))) return "Ya lo habéis hecho con todos";
  } else {
    if (a.unaVez && (j.hechas.has(a.id) || j.flags[a.id])) return "Ya lo habéis hecho";
    if (j.usadasMes.has(a.id)) return "Ya lo habéis hecho este mes";
  }
  if (a.coste > 0 && a.coste > j.dinero) return "No hay dinero suficiente";
  if (a.minDinero && j.dinero < a.minDinero) return `Hace falta tener al menos ${euros(a.minDinero)}`;
  return "";
}

// ---------- Ventanas ----------
function ventana(html, clase = "") {
  $("#ventana").className = "ventana " + clase;
  $("#ventana-contenido").innerHTML = html;
  $("#capa").hidden = false;
  $("#ventana-contenido").scrollTop = 0;
}
function cerrarVentana() { $("#capa").hidden = true; tip.hidden = true; }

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
  return { texto, cambios: { ...j.cambios }, cats: [...j.catsTurno] };
}

function usarAccion(a) {
  if (a.personal) return elegirPersona(a);
  ejecutarAccion(a);
}

function elegirPersona(a) {
  ventana(`<h2>${a.icono} ${a.nombre}</h2><p>¿Con quién?</p>
    <div class="elegir">${j.presentes().map(e => { const m = porQueNoSePuede(a, e);
      return `<button class="mini" data-id="${e.id}" ${m ? "disabled" : ""}>${personaje(e, j.fel(e), { mesa: false })}<b>${e.nombre}</b><small>${m || `${emojiFel(j.fel(e))} ${j.fel(e)}%`}</small></button>`; }).join("")}</div>
    <div class="botones"><button class="boton secundario" id="cancelar">Cancelar</button></div>`);
  document.querySelectorAll(".mini").forEach(b => (b.onclick = () => ejecutarAccion(a, j.emp(b.dataset.id))));
  $("#cancelar").onclick = cerrarVentana;
}

function ejecutarAccion(a, e) {
  gastar(a.coste, a.cat);
  if (e) { (e.hechas ||= new Set()).add(a.id); j.usadasMes.add(a.id + ":" + e.id); }
  else { j.hechas.add(a.id); j.usadasMes.add(a.id); }
  const { texto, cambios } = aplicar(() => a.hacer(j, e));
  pintarTodo(); mostrarGlobos(cambios);
  ventana(`<h2>${a.icono} ${a.nombre}${e ? ` · ${e.nombre}` : ""}</h2><p class="grande">${texto}</p>${textoCambios(cambios)}
    <div class="leccion"><b>💡 Lo que dice la teoría</b>${a.leccion}</div>
    <div class="botones"><button class="boton" id="vale">¡Vale!</button></div>`);
  $("#vale").onclick = cerrarVentana;
}

function abrirFicha(id) {
  const e = j.emp(id), f = j.fel(e);
  const motiva = e.conocido ? `<b>${j.loQueMasValora(e)}</b>` : `<i>No lo sabéis todavía. Hablad a solas con ${e.nombre} para descubrirlo.</i>`;
  const porCat = Object.keys(CATEGORIAS).map(c => [c, ACCIONES.filter(a => a.personal && a.cat === c)]).filter(([, l]) => l.length);
  ventana(`<div class="ficha">${personaje(e, f, { mesa: false })}
      <div><h2>${e.nombre}, ${e.edad} años</h2><p class="puesto-txt">${e.puesto}</p><p>${e.historia}</p>
      <p>Felicidad: ${emojiFel(f)} <b>${f}%</b></p>${barra(f, 100, colorFel(f))}
      <p class="motiva">Lo que más le motiva: ${motiva}</p></div></div>
    <h3>¿Qué hacéis con ${e.nombre}?</h3>
    ${porCat.map(([c, lista]) => `<h4 class="grupo-ficha">${CATEGORIAS[c].icono} ${CATEGORIAS[c].nombre}</h4><div class="acciones-ficha">${lista.map(a => { const m = porQueNoSePuede(a, e);
      const precio = [a.coste ? euros(a.coste) : "", a.costeMensual ? `+${euros(a.costeMensual)}/mes` : ""].filter(Boolean).join(" ") || "Gratis";
      return `<button class="accion" data-id="${a.id}" ${m ? "disabled" : ""} style="--c:${CATEGORIAS[a.cat].color}"><span class="icono">${a.icono}</span>
      <span class="texto"><b>${a.nombre}</b>${m ? `<small>${m}</small>` : ""}</span><span class="precio">${precio}</span></button>`; }).join("")}</div>`).join("")}
    <div class="botones"><button class="boton secundario" id="cerrar">Cerrar</button></div>`, "grande-v");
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
  j.avisoTiempo = ""; j.gastoMes = 0; j.ingresoExtraMes = 0; j.usadasMes = new Set();
  j.cajaInicio = j.dinero;
  j.inicioMes = Object.fromEntries(j.empleados.map(e => [e.id, j.fel(e)]));
  arrancarCrono();
  pintarTodo();
  const s = situacionDelMes();
  if (!s || !j.emp(s.quien)?.presente) return ventana(`<h2>${MESES[j.mes - 1]}: un mes tranquilo</h2><p>No pasa nada especial. Aprovechad para hacer acciones.</p>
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
  const { cambios, cats } = aplicar(() => o.hacer(j));
  gastar(o.coste, cats[0]);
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

  // Las ventas se calculan con la felicidad de este mes, antes del desgaste
  const ventas = ingresosMes(), extra = j.ingresoExtraMes, gastado = j.gastoMes;
  const { resultado, html } = filasCuentas(ventas, extra, gastado);
  j.dinero += ventas - GASTOS_FIJOS - j.costeMensual;

  // La rutina desgasta y el efecto del dinero se va pasando
  j.presentes().forEach(e => {
    e.f -= 2;
    if (e.f > 50) e.f -= (e.f - 50) * 0.25; // uno se acostumbra a lo bueno
    if (e.id === "pedro" && !e.enriquecido) e.f -= 2;
    if (e.temp > 0.5) e.temp *= 0.55; else e.temp = 0;
  });
  if (j.empleados.some(e => e.temp > 1)) avisos.push("💶 La alegría por el dinero se va pasando poco a poco.");
  avisos.push("🔁 La rutina desgasta un poco a todo el mundo cada mes, y uno se acostumbra a lo bueno.");

  // ¿Se va alguien?
  const seVan = j.presentes().filter(e => j.fel(e) < 15);
  seVan.forEach(e => j.despedir(e.id, `${e.nombre} estaba muy descontento y ha encontrado otro trabajo.`));

  j.historial.push({
    mes: j.mes, ventas, extra, fijos: GASTOS_FIJOS, mensuales: j.costeMensual, acciones: gastado,
    ingresos: ventas + extra, gastos: GASTOS_FIJOS + j.costeMensual + gastado, resultado, caja: j.dinero,
    felicidad: felicidadMedia(), productividad: productividad(),
    personas: Object.fromEntries(j.empleados.map(e => [e.id, e.presente ? j.fel(e) : null])),
  });

  const cambiosMes = {};
  j.empleados.forEach(e => { if (e.presente || seVan.includes(e)) cambiosMes[e.id] = j.fel(e) - j.inicioMes[e.id]; });
  pintarTodo();

  const quiebra = j.dinero < -5000;
  ventana(`<h2>Resumen de ${MESES[j.mes - 1].toLowerCase()}</h2>
    <div class="cuentas-mes"><div>${html}</div>
      <div class="caja-grande"><small>Caja al empezar el mes</small><b>${euros(j.cajaInicio)}</b><small>Caja al cerrar el mes</small><b class="${j.dinero < 0 ? "rojo" : ""}">${euros(j.dinero)}</b></div></div>
    <p class="pista">Un equipo más feliz produce más: las ventas dependen de la felicidad de cada persona.</p>
    <h3>Cómo ha cambiado el ánimo este mes</h3>${textoCambios(cambiosMes)}
    <ul class="avisos">${avisos.map(a => `<li>${a}</li>`).join("")}</ul>
    ${seVan.map(e => `<div class="alerta">🚪 ${e.nombre} se ha ido de la empresa. Estaba muy descontento.</div>`).join("")}
    ${quiebra ? `<div class="alerta">💸 La empresa se ha quedado sin dinero.</div>` : ""}
    <div class="botones"><button class="boton" id="seguir">${j.mes === 12 || quiebra ? "Ver el informe del año" : "Empezar " + MESES[j.mes].toLowerCase()}</button></div>`, "grande-v");
  $("#seguir").onclick = () => {
    if (j.mes === 12 || quiebra) return informeFinal(quiebra);
    j.mes++; cerrarVentana(); empezarMes();
  };
}

// ---------- Informe final ----------
function informeFinal(quiebra) {
  pararCrono(); pintarCrono();
  const H = j.historial, media = felicidadMedia(), quedan = j.presentes().length;
  let medalla, titulo;
  if (quiebra) { medalla = "💸"; titulo = "La empresa ha quebrado"; }
  else if (media >= 72 && quedan === EMPLEADOS.length) { medalla = "🏆"; titulo = "¡Líderes de 10!"; }
  else if (media >= 60) { medalla = "🥈"; titulo = "Buenos líderes"; }
  else if (media >= 45) { medalla = "🥉"; titulo = "Vais por buen camino"; }
  else { medalla = "😓"; titulo = "Equipo quemado"; }

  const suma = k => H.reduce((s, h) => s + h[k], 0);
  const ingresos = suma("ingresos"), gastos = suma("gastos"), beneficio = j.dinero - DINERO_INICIAL;
  const invertidoAcciones = suma("acciones"), invertidoMensual = suma("mensuales");
  const invertido = invertidoAcciones + invertidoMensual;

  // Análisis
  const analisis = [];
  const altos = H.filter(h => h.felicidad >= 60), bajos = H.filter(h => h.felicidad < 60);
  const mediaVentas = l => Math.round(l.reduce((s, h) => s + h.ventas, 0) / l.length);
  if (altos.length && bajos.length) analisis.push(`En los meses con el equipo al 60 % o más, vendisteis de media <b>${euros(mediaVentas(altos))}</b> al mes. Con el equipo por debajo, <b>${euros(mediaVentas(bajos))}</b>.`);
  else if (altos.length) analisis.push(`El equipo estuvo al 60 % o más todo el año: vendisteis de media <b>${euros(mediaVentas(altos))}</b> al mes.`);
  else analisis.push(`El equipo no llegó nunca al 60 % de felicidad: vendisteis de media <b>${euros(mediaVentas(bajos))}</b> al mes.`);
  analisis.push(`Invertisteis <b>${euros(invertido)}</b> en motivar al equipo: ${euros(invertidoAcciones)} en acciones y ${euros(invertidoMensual)} en gastos mensuales (subidas, ascensos…). Es el ${Math.round((invertido / Math.max(gastos, 1)) * 100)} % de todos los gastos.`);
  const cats = Object.entries(j.gastoCat).sort((a, b) => b[1] - a[1]);
  if (cats[0][1] > 0) analisis.push(`Donde más dinero pusisteis fue en <b>${CATEGORIAS[cats[0][0]].nombre.toLowerCase()}</b> (${euros(cats[0][1])}).`);
  const mejor = H.reduce((a, b) => (b.resultado > a.resultado ? b : a), H[0]), peor = H.reduce((a, b) => (b.resultado < a.resultado ? b : a), H[0]);
  analisis.push(`Mejor mes: <b>${MESES[mejor.mes - 1].toLowerCase()}</b> (${euros(mejor.resultado)}). Peor mes: <b>${MESES[peor.mes - 1].toLowerCase()}</b> (${euros(peor.resultado)}).`);
  if (j.idos.length) analisis.push(`Rotación: se ${j.idos.length === 1 ? "fue 1 persona" : `fueron ${j.idos.length} personas`} (${Math.round((j.idos.length / EMPLEADOS.length) * 100)} % de la plantilla). Cada persona que se va deja de producir.`);

  const total = Object.values(j.usos).reduce((a, b) => a + b, 0) || 1;
  const conocidos = j.empleados.filter(e => e.conocido).length;
  const notas = [];
  if (j.usos.confort / total > 0.3) notas.push("Os habéis centrado mucho en la oficina. La comodidad evita quejas, pero no motiva: son factores de higiene.");
  if (j.usos.dinero / total > 0.3) notas.push("Habéis tirado mucho de dinero. Funciona al principio, pero su efecto se va pasando y el gasto se queda.");
  if (!j.usos.participacion) notas.push("No habéis hecho participar al equipo. Cuando la gente participa, siente que la empresa también es suya.");
  if (!j.usos.crecimiento) notas.push("Nadie ha podido crecer en su puesto. Enriquecer el trabajo y dar formación motiva mucho.");
  if (conocidos < 4) notas.push(`Solo habéis hablado a solas con ${conocidos} de ${EMPLEADOS.length} personas. Cada una necesita algo distinto: conocerlas es el primer paso.`);
  if (!notas.length) notas.push("Habéis combinado muy bien las distintas técnicas. ¡Así se hace!");
  notas.push("No hay una receta que funcione siempre: depende de cada persona y de cada situación.");

  const k = v => (v / 1000).toLocaleString("es-ES") + " k";
  const maxGasto = Math.max(...Object.values(j.gastoCat), 1), maxUsos = Math.max(...Object.values(j.usos), 1);
  ventana(`<div class="final"><div class="medalla">${medalla}</div><h2>${titulo}</h2><p>El año de ${EMPRESA.nombre} en números.</p>
    <div class="kpis">
      <div><small>Beneficio del año</small><b class="${beneficio >= 0 ? "sube" : "baja"}">${beneficio >= 0 ? "+" : ""}${euros(beneficio)}</b></div>
      <div><small>Ingresos totales</small><b>${euros(ingresos)}</b></div>
      <div><small>Gastos totales</small><b>${euros(gastos)}</b></div>
      <div><small>Invertido en motivación</small><b>${euros(invertido)}</b></div>
      <div><small>Felicidad final</small><b>${media}%</b></div>
      <div><small>Siguen en el equipo</small><b>${quedan} de ${EMPLEADOS.length}</b></div>
    </div>

    <h3>Análisis</h3><ul class="notas">${analisis.map(a => `<li>${a}</li>`).join("")}</ul>

    <div class="graficos">
      <div class="grafico"><h4>Ingresos y gastos por mes</h4>${grafBarras([
        { nombre: "Ingresos", color: AZUL, valores: H.map(h => ({ mes: h.mes, valor: h.ingresos })) },
        { nombre: "Gastos", color: NARANJA, valores: H.map(h => ({ mes: h.mes, valor: h.gastos })) }], { fmt: k })}</div>
      <div class="grafico"><h4>Caja al final de cada mes</h4>${grafLinea(H.map(h => ({ mes: h.mes, valor: h.caja })), { fmt: k, tip: d => `${MESES[d.mes - 1]}: ${euros(d.valor)}` })}</div>
      <div class="grafico"><h4>Felicidad media del equipo</h4>${grafLinea(H.map(h => ({ mes: h.mes, valor: h.felicidad })), { fmt: v => v + " %", max100: true, tip: d => `${MESES[d.mes - 1]}: ${d.valor} %` })}</div>
      <div class="grafico"><h4>Productividad</h4>${grafLinea(H.map(h => ({ mes: h.mes, valor: h.productividad })), { fmt: v => v + " %", max100: true, tip: d => `${MESES[d.mes - 1]}: ${d.valor} %` })}</div>
    </div>

    <h3>Cada persona a lo largo del año</h3>
    <div class="personas-año">${j.empleados.map(e => {
      const serie = H.map(h => h.personas[e.id]).filter(v => v !== null);
      return `<div class="${e.presente ? "" : "ido"}">${personaje(e, e.presente ? j.fel(e) : 10, { mesa: false })}<div><b>${e.nombre}</b><small>${e.presente ? j.fel(e) + " % al final" : "Se fue"}</small>${minilinea(serie)}</div></div>`; }).join("")}</div>

    <div class="graficos">
      <div class="grafico"><h4>Dinero invertido en cada tipo de acción</h4><div class="usos">${Object.entries(CATEGORIAS).map(([id, c]) =>
        `<div class="uso"><span>${c.icono} ${c.nombre}</span><div class="barra"><span style="width:${(j.gastoCat[id] / maxGasto) * 100}%;background:${AZUL}"></span></div><b>${euros(j.gastoCat[id])}</b></div>`).join("")}</div></div>
      <div class="grafico"><h4>Número de acciones de cada tipo</h4><div class="usos">${Object.entries(CATEGORIAS).map(([id, c]) =>
        `<div class="uso"><span>${c.icono} ${c.nombre}</span><div class="barra"><span style="width:${(j.usos[id] / maxUsos) * 100}%;background:${AZUL}"></span></div><b>${j.usos[id]}</b></div>`).join("")}</div></div>
    </div>

    <details class="tabla-datos"><summary>Ver los datos mes a mes</summary>
      <table><tr><th>Mes</th><th>Ingresos</th><th>Gastos</th><th>Resultado</th><th>Caja</th><th>Felicidad</th></tr>
      ${H.map(h => `<tr><td>${MESES[h.mes - 1]}</td><td>${euros(h.ingresos)}</td><td>${euros(h.gastos)}</td><td>${euros(h.resultado)}</td><td>${euros(h.caja)}</td><td>${h.felicidad} %</td></tr>`).join("")}</table></details>

    <h3>Lo que os enseña vuestra partida</h3><ul class="notas">${notas.map(n => `<li>${n}</li>`).join("")}</ul>
    <h3>Para comentar en clase</h3><ol class="debate">${PREGUNTAS_DEBATE.map(p => `<li>${p}</li>`).join("")}</ol>
    <div class="botones"><button class="boton" id="otra">Jugar otra vez</button></div></div>`, "informe");
  $("#otra").onclick = () => { cerrarVentana(); inicio(); };
}

// ---------- Inicio ----------
function inicio() {
  pararCrono();
  nuevaPartida(); pintarTodo();
  ventana(`<div class="portada"><div class="logo">${logo()}</div><h1>${EMPRESA.nombre}</h1><p class="lema">«${EMPRESA.lema}»</p>
    <p class="grande">Acabáis de montar ${EMPRESA.descripcion}. Sois el equipo directivo y tenéis ${EMPLEADOS.length} empleados. Vuestra misión: que estén motivados durante los próximos 12 meses sin arruinar la empresa. Decidís entre toda la clase.</p>
    <div class="reglas">
      <div>⏱️ <b>Cada mes dura ${SEGUNDOS_POR_MES / 60} minutos</b>. En total, ${(SEGUNDOS_POR_MES / 60) * 12} minutos de juego.</div>
      <div>📅 <b>Cada mes</b> pasa algo y hay que decidir. Lo que hagáis cuenta para los meses siguientes.</div>
      <div>✋ Además, podéis hacer <b>todas las acciones que queráis</b> mientras quede tiempo y dinero. Hay acciones para todo el equipo y para una sola persona.</div>
      <div>👆 <b>Tocad a cada persona</b> para conocerla. No a todos les motiva lo mismo.</div>
      <div>💶 Mirad <b>las cuentas</b>: un equipo feliz vende más croquetas.</div>
      <div>🚪 Si alguien está muy descontento, <b>se irá</b>.</div>
    </div>
    <div class="botones"><button class="boton" id="empezar">¡Empezar!</button></div></div>`, "grande-v");
  $("#empezar").onclick = () => { cerrarVentana(); empezarMes(); };
}

$("#terminar").onclick = () => { if (confirm("¿Cerrar ya este mes?")) terminarMes(); };
inicio();
