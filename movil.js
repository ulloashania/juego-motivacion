// Pantalla del móvil de cada alumno: entrar en la sala, votar y ver cómo va la empresa.
const $ = s => document.querySelector(s);
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const euros = n => (n < 0 ? "-" : "") + Math.abs(Math.round(n || 0)).toLocaleString("es-ES") + " €";
const colorFel = f => (f >= 65 ? "bien" : f >= 40 ? "regular" : "mal");
const NOMBRE_MEDALLA = { trofeo: "¡Líderes de 10!", plata: "Buenos líderes", bronce: "Vais por buen camino", quemado: "Equipo quemado", quiebra: "La empresa ha quebrado" };

const params = new URLSearchParams(location.search);
let sala = (params.get("sala") || "").toUpperCase();
let uid, nombre, estado = {}, votacion = null, personal = null, votos = {};

function pantallaEntrar(error = "") {
  $("#app").innerHTML = `<form class="tarjeta entrar" id="f">
    <h1>¡Hola! 👋</h1><p>Vas a dirigir Croqueta Labs con tu clase. Desde aquí votarás cada decisión.</p>
    ${sala ? `<p class="sala">Sala <b>${esc(sala)}</b></p>` : `<label>Código de la sala<input id="sala" maxlength="4" autocapitalize="characters" autocomplete="off" required placeholder="ABCD"></label>`}
    <label>Tu nombre<input id="nombre" maxlength="20" autocomplete="given-name" required placeholder="Cómo te llamas" value="${esc(localStorage.getItem("croqueta-nombre") || "")}"></label>
    ${error ? `<p class="error">${error}</p>` : ""}
    <button class="boton">Entrar</button></form>`;
  $("#f").onsubmit = ev => { ev.preventDefault(); if (!sala) sala = $("#sala").value.trim().toUpperCase(); entrar($("#nombre").value.trim()); };
}

async function entrar(n) {
  if (!n) return;
  const existe = await Red.leer(`salas/${sala}/creada`);
  if (!existe) { const s = sala; sala = params.get("sala") ? sala : ""; return pantallaEntrar(`No hay ninguna partida con el código ${esc(s)}. Míralo en la pantalla grande.`); }
  nombre = n; localStorage.setItem("croqueta-nombre", n);
  uid = localStorage.getItem("croqueta-uid-" + sala) || Math.random().toString(36).slice(2, 10);
  localStorage.setItem("croqueta-uid-" + sala, uid);
  localStorage.setItem("croqueta-sala-" + sala, n);
  await Red.actualizar(`salas/${sala}/jugadores/${uid}`, { nombre: n, conectado: true });
  Red.presencia(`salas/${sala}/jugadores/${uid}/conectado`);
  $("#sub").textContent = `${n} · sala ${sala}`;
  Red.escuchar(`salas/${sala}/estado`, v => { estado = v || {}; pintar(); });
  Red.escuchar(`salas/${sala}/votacion`, v => {
    if (v && votacion && v.id !== votacion.id) votos = {}; // nueva votación
    votacion = v; pintar();
  });
  Red.escuchar(`salas/${sala}/personal/${uid}`, v => { personal = v; pintar(); });
  pintar();
}

function votar(i) {
  if (!votacion?.abierta) return;
  votos[votacion.id] = i;
  Red.poner(`salas/${sala}/votos/${votacion.id}/${uid}`, i);
  pintar();
}

const caraEmp = e => `assets/empleados/${e.id}-${e.cara}.png`;

let animada = null;
function htmlVotacion() {
  if (!votacion) return "";
  const mio = votos[votacion.id];
  if (!votacion.abierta) return votacion.resultado ? `<section class="tarjeta resultado"><small>Última votación</small><b>${esc(votacion.resultado)}</b></section>` : "";
  const nueva = votacion.id !== animada; animada = votacion.id; // la tarjeta entra con animación solo la primera vez
  return `<section class="tarjeta votacion ${nueva ? "nueva" : ""}">
    <div class="cabeza">${votacion.icono ? `<img src="${esc(votacion.icono)}" alt="">` : ""}<div><small>${votacion.tipo === "situacion" ? "Situación del mes" : "Propuesta"}</small><h2>${esc(votacion.titulo)}</h2></div>
      <div class="reloj ${votacion.restante <= 5 ? "poco" : ""}">${Math.max(0, votacion.restante)}</div></div>
    <p>${esc(votacion.texto)}</p>
    <div class="opciones">${(votacion.opciones || []).map((o, i) => `<button class="opcion ${mio === i ? "elegida" : ""}" data-i="${i}" ${o.desactivada ? "disabled" : ""}>
      <span>${esc(o.texto)}</span>${o.precio ? `<small>${o.desactivada ? "No hay dinero" : esc(o.precio)}</small>` : ""}</button>`).join("")}</div>
    <p class="pista">${mio === undefined ? "Toca tu opción. Puedes cambiarla hasta que se cierre." : "✅ Voto enviado. Puedes cambiarlo hasta que se cierre."}</p></section>`;
}

function htmlClase() {
  if (estado.fase !== "jugando") return "";
  return `<section class="tarjeta"><h3>La empresa de la clase · ${esc(estado.mesNombre)}</h3>
    <div class="cifras"><div><small>Caja</small><b class="${estado.caja < 0 ? "rojo" : ""}">${euros(estado.caja)}</b></div>
      <div><small>Felicidad</small><b>${estado.felicidad}%</b></div><div><small>Productividad</small><b>${estado.productividad}%</b></div></div>
    <div class="equipo">${(estado.equipo || []).map(e => `<div class="${e.presente ? "" : "ido"}">${e.presente ? `<img src="${caraEmp(e)}" alt="">` : `<img src="assets/oficina/silla-vacia.png" alt="">`}
      <b>${esc(e.nombre)}</b><span class="fel ${colorFel(e.fel)}">${e.presente ? e.fel + "%" : "Se fue"}</span></div>`).join("")}</div></section>`;
}

function htmlTuya() {
  if (!personal || estado.fase !== "jugando") return "";
  return `<section class="tarjeta tuya"><h3>Tu Croqueta Labs</h3><p class="pista">Así iría la empresa si se hubiera hecho siempre lo que tú votaste.</p>
    ${personal.quebrada ? `<p class="error">💸 En tu versión, la empresa se ha quedado sin dinero.</p>` : `<div class="cifras"><div><small>Caja</small><b class="${personal.caja < 0 ? "rojo" : ""}">${euros(personal.caja)}</b></div>
      <div><small>Felicidad</small><b>${personal.felicidad}%</b></div><div><small>En el equipo</small><b>${personal.quedan} de 6</b></div></div>`}</section>`;
}

function htmlFinal() {
  const c = estado.final, t = personal?.final;
  if (!c) return "";
  const caja = (r, quien) => `<div class="final-caja"><small>${quien}</small><img src="assets/medallas/${r.medalla}.png" alt=""><b>${NOMBRE_MEDALLA[r.medalla]}</b>
    <div class="cifras"><div><small>Beneficio</small><b class="${r.beneficio >= 0 ? "verde" : "rojo"}">${r.beneficio >= 0 ? "+" : ""}${euros(r.beneficio)}</b></div>
    <div><small>Felicidad</small><b>${r.media}%</b></div><div><small>Siguen</small><b>${r.quedan} de 6</b></div></div></div>`;
  let frase = "";
  if (t) {
    const rango = ["quiebra", "quemado", "bronce", "plata", "trofeo"];
    const d = (rango.indexOf(t.medalla) - rango.indexOf(c.medalla)) * 1000 + (t.media - c.media);
    frase = d > 0 ? "🎉 ¡Tú solo lo habrías hecho mejor que la clase!" : d < 0 ? "🤝 Esta vez el grupo decidió mejor que tú solo. ¡Pensar en equipo ayuda!" : "🙌 Habrías llegado al mismo sitio que la clase.";
  }
  return `<section class="tarjeta"><h2>¡Fin del año!</h2>${frase ? `<p class="frase">${frase}</p>` : ""}
    <div class="comparar">${caja(c, "Lo que decidió la clase")}${t ? caja(t, "Si se hubiera hecho lo que tú votaste") : ""}</div>
    <p class="pista">Mira la pantalla grande para ver el informe completo.</p></section>`;
}

let ultimaClave = "";
function pintar() {
  if (!uid) return;
  // Si solo ha cambiado la cuenta atrás, se cambia el número y nada más (si no, la tarjeta parpadea cada segundo)
  const clave = JSON.stringify([estado, personal, { ...votacion, restante: 0 }, votacion && votos[votacion.id]]);
  const reloj = document.querySelector(".votacion .reloj");
  if (clave === ultimaClave && reloj && votacion?.abierta) {
    reloj.textContent = Math.max(0, votacion.restante);
    reloj.classList.toggle("poco", votacion.restante <= 5);
    return;
  }
  ultimaClave = clave;
  if (estado.fase === "fin") return ($("#app").innerHTML = htmlFinal());
  const espera = estado.fase !== "jugando" ? `<section class="tarjeta"><h2>¡Ya estás dentro, ${esc(nombre)}! 🎉</h2><p>Espera a que empiece la partida en la pantalla grande.</p></section>` : "";
  const nada = estado.fase === "jugando" && !votacion?.abierta ? `<p class="pista centro">Cuando haya que decidir algo, aparecerá aquí.</p>` : "";
  $("#app").innerHTML = espera + htmlVotacion() + nada + htmlClase() + htmlTuya();
  document.querySelectorAll(".opcion").forEach(b => (b.onclick = () => votar(+b.dataset.i)));
}

if (!Red.disponible) $("#app").innerHTML = `<section class="tarjeta"><h2>No hay conexión</h2><p>Comprueba que tienes internet y vuelve a abrir el enlace.</p></section>`;
else {
  const guardado = sala && localStorage.getItem("croqueta-sala-" + sala);
  if (guardado) entrar(guardado); else pantallaEntrar();
}
