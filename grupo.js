// Modo grupo: la pantalla grande (Isabella) propone y los alumnos votan desde el móvil.
// Cada alumno lleva además su propia partida "en la sombra", en la que se hace siempre lo que él votó,
// para enseñarle al final qué habría pasado si hubiera decidido solo.
const SEGUNDOS_VOTO_ACCION = 15;    // tiempo para votar una acción
const SEGUNDOS_VOTO_SITUACION = 30; // tiempo para votar la situación del mes

const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const limpio = v => JSON.parse(JSON.stringify(v)); // Firebase no acepta undefined
const RANGO_MEDALLA = ["quiebra", "quemado", "bronce", "plata", "trofeo"];

const Grupo = {
  activo: false, sala: null, jugadores: {}, sombras: {}, registro: [], votacion: null, quitar: [],

  // ---------- Sala y QR ----------
  urlMovil() {
    const u = new URL("movil.html", location.href);
    u.search = ""; u.searchParams.set("sala", this.sala);
    if (Red.local) u.searchParams.set("local", "");
    return u.href;
  },

  abrirSala() {
    if (!Red.disponible) {
      ventana(`<h2>El modo grupo no está disponible</h2><p class="grande">No se ha podido conectar con el servicio que recoge los votos. Comprobad que hay internet y recargad la página.</p>
        <p>Mientras tanto se puede jugar con una sola pantalla.</p><div class="botones"><button class="boton" id="vale">Volver</button></div>`);
      return ($("#vale").onclick = inicio);
    }
    const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    this.sala = Array.from({ length: 4 }, () => letras[Math.floor(Math.random() * letras.length)]).join("");
    this.jugadores = {}; this.sombras = {}; this.registro = []; this.votacion = null;
    Red.poner(`salas/${this.sala}`, { creada: Date.now(), estado: { fase: "espera" } });
    this.quitar.push(Red.escuchar(`salas/${this.sala}/jugadores`, v => this.alCambiarJugadores(v || {})));
    this.pintarSala();
  },

  qr(tam = 260) {
    if (typeof qrcode === "undefined") return "";
    const q = qrcode(0, "M"); q.addData(this.urlMovil()); q.make();
    return q.createSvgTag({ cellSize: Math.max(2, Math.floor(tam / q.getModuleCount())), margin: 2, scalable: true });
  },

  pintarSala(enPartida = false) {
    const lista = Object.values(this.jugadores);
    ventana(`<div class="sala-grupo">
      <div class="qr">${this.qr()}</div>
      <div><h2>📱 Entrad con el móvil</h2>
        <p class="grande">Escanead el código QR o entrad en<br><b class="url">${esc(this.urlMovil().replace(/^https?:\/\//, "").split("?")[0])}</b><br>con el código de sala</p>
        <div class="codigo-sala">${this.sala}</div>
        <h3>Ya han entrado <span id="num-jugadores">${lista.length}</span></h3>
        <div class="nombres" id="nombres">${this.htmlNombres()}</div></div></div>
      <div class="botones">${enPartida ? `<button class="boton" id="seguir">Seguir jugando</button>`
        : `<button class="boton secundario" id="volver">Volver</button><button class="boton" id="empezar-grupo">¡Empezar!</button>`}</div>`, "grande-v");
    if (enPartida) $("#seguir").onclick = cerrarVentana;
    else { $("#volver").onclick = inicio; $("#empezar-grupo").onclick = () => this.empezar(); }
  },

  htmlNombres() {
    const l = Object.values(this.jugadores);
    return l.length ? l.map(p => `<span class="${p.conectado === false ? "fuera" : ""}">${esc(p.nombre)}</span>`).join("") : `<i>Todavía nadie…</i>`;
  },

  alCambiarJugadores(v) {
    this.jugadores = v;
    if (this.activo) Object.keys(v).forEach(uid => { if (!this.sombras[uid]) this.crearSombra(uid); });
    const n = document.getElementById("nombres");
    if (n) { n.innerHTML = this.htmlNombres(); $("#num-jugadores").textContent = Object.keys(v).length; }
    this.pintarInsignia();
    if (this.votacion) this.pintarRecuento();
  },

  conectados() { return Object.entries(this.jugadores).filter(([, p]) => p.conectado !== false).map(([uid]) => uid); },

  pintarInsignia() {
    let b = document.getElementById("insignia-grupo");
    if (!this.activo) return b && b.remove();
    if (!b) { b = document.createElement("button"); b.id = "insignia-grupo"; b.className = "insignia-grupo"; document.body.append(b); b.onclick = () => this.pintarSala(true); }
    b.innerHTML = `📱 <b>${this.conectados().length}</b> conectados · sala <b>${this.sala}</b>`;
  },

  empezar() {
    this.activo = true;
    Object.keys(this.jugadores).forEach(uid => this.crearSombra(uid));
    this.pintarInsignia();
    cerrarVentana(); empezarMes();
  },

  salir() {
    this.cerrarCrono();
    this.quitar.forEach(f => f()); this.quitar = [];
    this.activo = false; this.terminado = false; this.votacion = null;
    this.pintarInsignia();
  },

  // ---------- Partidas en la sombra ----------
  enSombra(estado, fn) { const g = j; j = estado; try { return fn(); } finally { j = g; } },

  // Un alumno que entra tarde empieza con todo lo que la clase ya ha decidido.
  crearSombra(uid) {
    const g = j; nuevaPartida(); const estado = j; j = g;
    const sombra = this.sombras[uid] = { estado, quebrada: false };
    this.registro.forEach(p => this.pasoSombra(sombra, p));
  },

  pasoSombra(sombra, p) {
    if (sombra.quebrada) return;
    this.enSombra(sombra.estado, () => {
      if (p.t === "mes") prepararMes();
      else if (p.t === "accion") {
        const a = ACCIONES.find(x => x.id === p.a), e = p.e ? j.emp(p.e) : undefined;
        if ((p.e && !e?.presente) || porQueNoSePuede(a, e)) return;
        hacerAccion(a, e);
      } else if (p.t === "opcion") {
        if (!j.pendiente) return; // en su partida no ha pasado esta situación
        const ops = j.pendiente.opciones.filter(o => !(o.coste > 0 && o.coste > j.dinero));
        hacerOpcion(ops.find(o => o.texto === p.texto) || j.pendiente.opciones.at(-1));
      } else if (p.t === "cierre") {
        if (j.pendiente) hacerOpcion(j.pendiente.opciones.at(-1)); // como si se acabara el tiempo
        if (cerrarMes().quiebra) sombra.quebrada = true;
      }
    });
  },

  // Lo que la clase hace de verdad queda apuntado (para los que entren tarde).
  empiezaMes() {
    this.registro.push({ t: "mes" });
    Object.values(this.sombras).forEach(s => this.pasoSombra(s, { t: "mes" }));
    this.publicar();
  },
  anotarAccion(a, e) { this.registro.push({ t: "accion", a: a.id, e: e?.id || null }); },
  anotarOpcion(s, o) { this.registro.push({ t: "opcion", texto: o.texto }); },

  cierraMes() {
    this.registro.push({ t: "cierre" });
    Object.entries(this.sombras).forEach(([uid, s]) => {
      this.pasoSombra(s, { t: "cierre" });
      this.enSombra(s.estado, () => Red.poner(`salas/${this.sala}/personal/${uid}`, limpio({
        mes: j.mes, caja: Math.round(j.dinero), felicidad: felicidadMedia(), quedan: j.presentes().length, quebrada: s.quebrada })));
    });
    this.publicar();
  },

  // Lo que ve la clase en el móvil: la partida de verdad.
  publicar() {
    if (!this.activo || this.terminado) return;
    clearTimeout(this._pub);
    this._pub = setTimeout(() => Red.actualizar(`salas/${this.sala}/estado`, limpio({
      fase: "jugando", mes: j.mes, mesNombre: MESES[j.mes - 1], caja: Math.round(j.dinero), felicidad: felicidadMedia(), productividad: productividad(),
      equipo: j.empleados.map(e => ({ id: e.id, nombre: e.nombre, fel: j.fel(e), cara: CARAS[cara(j.fel(e))], presente: e.presente })),
    })), 300);
  },

  // ---------- Votaciones ----------
  abrirVotacion(datos, segundos, alCerrar) {
    const id = "v" + Date.now();
    this.votacion = { ...datos, id, restante: segundos, votos: {}, alCerrar };
    Red.poner(`salas/${this.sala}/votacion`, limpio({ ...datos, id, restante: segundos, abierta: true }));
    this.quitarVotos = Red.escuchar(`salas/${this.sala}/votos/${id}`, v => {
      if (!this.votacion || this.votacion.id !== id) return;
      this.votacion.votos = v || {};
      this.pintarRecuento();
      const c = this.conectados();
      if (c.length && c.every(uid => uid in this.votacion.votos)) this.cerrarVotacion(); // ya ha votado todo el mundo
    });
    this.crono = setInterval(() => {
      const v = this.votacion; if (!v) return this.cerrarCrono();
      if (j.pausado) return;
      v.restante--;
      Red.actualizar(`salas/${this.sala}/votacion`, { restante: v.restante });
      this.pintarRecuento();
      if (v.restante <= 0) this.cerrarVotacion();
    }, 1000);
  },

  cerrarCrono() { if (this.crono) clearInterval(this.crono); this.crono = null; if (this.quitarVotos) this.quitarVotos(); this.quitarVotos = null; },

  cuenta(v = this.votacion) {
    const n = v.opciones.map(() => 0);
    Object.values(v.votos).forEach(i => { if (n[i] !== undefined && !v.opciones[i].desactivada) n[i]++; });
    return n;
  },

  pintarRecuento() {
    const v = this.votacion, caja = document.getElementById("recuento");
    if (!v || !caja) return;
    const n = this.cuenta(), total = Math.max(1, n.reduce((a, b) => a + b, 0));
    caja.innerHTML = v.opciones.map((o, i) => `<div class="voto-fila ${o.desactivada ? "desactivada" : ""}"><span class="voto-texto">${o.texto}${o.precio ? ` <small>${o.precio}</small>` : ""}</span>
      <div class="barra"><span style="width:${(n[i] / total) * 100}%"></span></div><b>${n[i]}</b></div>`).join("");
    const r = document.getElementById("voto-reloj");
    if (r) { r.textContent = Math.max(0, v.restante); r.classList.toggle("poco", v.restante <= 5); }
    const q = document.getElementById("voto-quien");
    if (q) q.textContent = `Han votado ${Object.keys(v.votos).length} de ${this.conectados().length}`;
  },

  ventanaVoto(cabeza) {
    ventana(`${cabeza}
      <div class="votando"><div class="voto-reloj" id="voto-reloj">${this.votacion.restante}</div><div><b>¡A votar con el móvil!</b><small id="voto-quien"></small></div></div>
      <div class="recuento" id="recuento"></div>
      <div class="botones"><button class="boton" id="cerrar-voto">Cerrar la votación ya</button></div>`, "situacion");
    $("#cerrar-voto").onclick = () => this.cerrarVotacion();
    this.pintarRecuento();
  },


  cerrarVotacion(silencio = false) {
    const v = this.votacion; if (!v) return;
    this.cerrarCrono();
    this.votacion = null;
    const n = this.cuenta(v);
    v.alCerrar(n, v.votos, silencio);
  },

  seAcabaElTiempo() { this.cerrarVotacion(true); },

  avisarResultado(texto) {
    Red.actualizar(`salas/${this.sala}/votacion`, { abierta: false, restante: 0, resultado: texto });
  },

  proponerAccion(a, e) {
    if (this.votacion) return;
    if (!crono) return; // el mes ya se ha cerrado
    const precio = [a.coste ? euros(a.coste) : "", a.costeMensual ? `+${euros(a.costeMensual)}/mes` : ""].filter(Boolean).join(" ") || "Gratis";
    const titulo = a.nombre + (e ? ` · ${e.nombre}` : "");
    this.abrirVotacion({
      tipo: "accion", titulo, texto: `Cuesta ${precio}. ¿Lo hacemos?`, icono: `assets/acciones/${a.id}.png`,
      opciones: [{ texto: "Sí, hagámoslo", corto: "sí" }, { texto: "No", corto: "no" }],
    }, SEGUNDOS_VOTO_ACCION, (n, votos, silencio) => {
      const si = n[0] > n[1];
      // Cada alumno: en su partida se hace si votó que sí (o, si no votó, lo que decida la clase)
      Object.entries(this.sombras).forEach(([uid, s]) => {
        const suyo = uid in votos ? votos[uid] === 0 : si;
        if (suyo) this.pasoSombra(s, { t: "accion", a: a.id, e: e?.id || null });
      });
      this.avisarResultado(si ? `Se hace: ${titulo}` : `No se hace: ${titulo}`);
      const cabeza = `<div class="etiqueta">La clase ha votado: ${n[0]} sí · ${n[1]} no</div>`;
      if (si) {
        if (silencio) { hacerAccion(a, e); this.anotarAccion(a, e); pintarTodo(); }
        else ejecutarAccion(a, e, { votado: true, antes: cabeza });
      } else if (!silencio) {
        ventana(`${cabeza}<h2>${iconoAccion(a)} ${titulo}</h2><p class="grande">La clase ha decidido que no. ¡No pasa nada, otra vez será!</p>
          <div class="botones"><button class="boton" id="vale">Vale</button></div>`);
        $("#vale").onclick = cerrarVentana;
      }
      this.publicar();
    });
    this.ventanaVoto(`<div class="etiqueta">Propuesta</div><h2>${iconoAccion(a)} ${titulo}</h2><p class="grande">Cuesta <b>${precio}</b>. ¿Lo hacemos?</p>`);
  },

  votarSituacion(s) {
    const e = j.emp(s.quien);
    const opciones = s.opciones.map(o => ({ texto: o.texto, precio: o.coste ? euros(o.coste) : "Gratis", desactivada: o.coste > 0 && o.coste > j.dinero }));
    this.abrirVotacion({
      tipo: "situacion", titulo: s.titulo, texto: s.texto, icono: dibujo(e, cara(j.fel(e))), opciones,
    }, SEGUNDOS_VOTO_SITUACION, (n, votos, silencio) => {
      const max = Math.max(...n), ganadoras = n.map((x, i) => (x === max ? i : -1)).filter(i => i >= 0);
      const aplicar = i => {
        const o = s.opciones[i];
        Object.entries(this.sombras).forEach(([uid, sm]) =>
          this.pasoSombra(sm, { t: "opcion", texto: uid in votos ? s.opciones[votos[uid]]?.texto : o.texto }));
        this.avisarResultado(`La clase ha elegido: ${o.texto}`);
        elegirOpcion(s, o, { sinVentana: silencio, antes: silencio ? "" : `<div class="etiqueta">La clase ha votado: ${n.map((x, k) => `${x} a la ${k + 1}ª`).join(" · ")}</div>` });
        this.publicar();
      };
      // Nadie vota → pasa lo de la última opción. Empate → decide Isabella.
      if (max === 0) return aplicar(s.opciones.length - 1);
      if (ganadoras.length === 1 || silencio) return aplicar(ganadoras.at(-1));
      this.avisarResultado("¡Empate! Decide la profe.");
      ventana(`<div class="etiqueta">¡Empate!</div><h2>${s.titulo}</h2><p class="grande">Hay empate entre estas opciones. Decide tú:</p>
        <div class="opciones">${ganadoras.map(i => `<button class="opcion" data-i="${i}"><span>${s.opciones[i].texto}</span><span class="precio">${n[i]} votos</span></button>`).join("")}</div>`, "situacion");
      document.querySelectorAll(".opcion").forEach(b => (b.onclick = () => aplicar(+b.dataset.i)));
    });
    this.ventanaVoto(`<div class="etiqueta">${MESES[j.mes - 1]} · Situación del mes</div>
      <div class="escena">${personaje(e, j.fel(e), { mesa: false })}<div class="bocadillo"><h2>${s.titulo}</h2><p>${s.texto}</p></div></div>
      ${s.nota ? `<div class="nota">✅ ${s.nota}</div>` : ""}
      <p class="pista">Si nadie vota, pasará lo de la última opción.</p>`);
  },

  // ---------- Final ----------
  final(quiebra) {
    const clase = resultadoFinal(quiebra);
    const nota = r => RANGO_MEDALLA.indexOf(r.medalla) * 1000 + r.media;
    const alumnos = Object.entries(this.sombras).map(([uid, s]) => {
      const r = this.enSombra(s.estado, () => resultadoFinal(s.quebrada));
      Red.actualizar(`salas/${this.sala}/personal/${uid}`, { final: limpio(r) });
      return { nombre: this.jugadores[uid]?.nombre || "?", ...r };
    });
    this.cerrarVotacion(true);
    this.terminado = true; clearTimeout(this._pub);
    Red.actualizar(`salas/${this.sala}/estado`, { fase: "fin", final: limpio(clase) });
    if (!alumnos.length) return "";
    const mejor = alumnos.filter(r => nota(r) > nota(clase)), peor = alumnos.filter(r => nota(r) < nota(clase));
    const top = alumnos.filter(r => nota(r) >= nota(clase)).sort((a, b) => nota(b) - nota(a) || b.beneficio - a.beneficio).slice(0, 3); // solo los que igualaron o superaron a la clase
    return `<h3>📱 ¿Y si cada uno hubiera decidido solo?</h3>
      <p>Cada alumno tiene en el móvil cómo le habría ido a Croqueta Labs haciendo solo lo que votó.</p>
      <div class="kpis"><div><small>Lo habrían hecho mejor que la clase</small><b class="sube">${mejor.length}</b></div>
        <div><small>Igual que la clase</small><b>${alumnos.length - mejor.length - peor.length}</b></div>
        <div><small>Peor que la clase</small><b class="baja">${peor.length}</b></div></div>
      ${top.length ? `<p>Los que mejor lo habrían hecho:</p>` : ""}<div class="podio">${top.map((r, i) => `<div><img src="assets/medallas/${r.medalla}.png" alt=""><b>${["🥇", "🥈", "🥉"][i]} ${esc(r.nombre)}</b><small>${r.media} % de felicidad · ${euros(r.caja)} en caja</small></div>`).join("")}</div>`;
  },
};

// Lo que ven los móviles se actualiza cada vez que cambia la pantalla.
const _pintarTodo = pintarTodo;
pintarTodo = function () { _pintarTodo(); if (Grupo.activo) Grupo.publicar(); };
