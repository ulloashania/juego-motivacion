// Conexión entre la pantalla grande y los móviles (modo grupo).
// Usa Firebase Realtime Database (configurado en config-firebase.js).
// Para probar sin internet en un mismo navegador, añade ?local a la dirección: todo va por localStorage entre pestañas.
const Red = (() => {
  const local = new URLSearchParams(location.search).has("local");
  const cfg = window.FIREBASE_CONFIG;
  const disponible = local || !!(cfg && cfg.databaseURL && window.firebase);

  if (!disponible) return { disponible: false };

  if (!local) {
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    const db = firebase.database();
    return {
      disponible: true,
      poner: (ruta, valor) => db.ref(ruta).set(valor),
      actualizar: (ruta, obj) => db.ref(ruta).update(obj),
      leer: ruta => db.ref(ruta).get().then(s => s.val()),
      escuchar(ruta, cb) {
        const ref = db.ref(ruta), f = s => cb(s.val());
        ref.on("value", f);
        return () => ref.off("value", f);
      },
      // Marca a un jugador como conectado y lo desmarca solo si cierra o pierde la conexión.
      presencia(ruta) {
        db.ref(".info/connected").on("value", s => {
          if (!s.val()) return;
          db.ref(ruta).onDisconnect().set(false);
          db.ref(ruta).set(true);
        });
      },
    };
  }

  // ----- Versión local para pruebas -----
  const CLAVE = "croqueta-red-local";
  const todo = () => JSON.parse(localStorage.getItem(CLAVE) || "{}");
  const partes = ruta => ruta.split("/").filter(Boolean);
  const valorEn = (obj, ruta) => partes(ruta).reduce((o, k) => (o == null ? null : o[k] ?? null), obj);
  const oyentes = [];
  const avisar = () => { const t = todo(); oyentes.forEach(o => o.cb(valorEn(t, o.ruta))); };
  function escribir(ruta, valor) {
    const t = todo(), ks = partes(ruta);
    let o = t;
    ks.slice(0, -1).forEach(k => { if (typeof o[k] !== "object" || o[k] === null) o[k] = {}; o = o[k]; });
    if (valor === null) delete o[ks.at(-1)]; else o[ks.at(-1)] = valor;
    localStorage.setItem(CLAVE, JSON.stringify(t));
    setTimeout(avisar, 0);
  }
  window.addEventListener("storage", e => { if (e.key === CLAVE) avisar(); });
  return {
    disponible: true, local: true,
    poner: async (ruta, valor) => escribir(ruta, JSON.parse(JSON.stringify(valor))),
    actualizar: async (ruta, obj) => Object.entries(obj).forEach(([k, v]) => escribir(ruta + "/" + k, JSON.parse(JSON.stringify(v)))),
    leer: async ruta => valorEn(todo(), ruta),
    escuchar(ruta, cb) {
      const o = { ruta, cb }; oyentes.push(o);
      setTimeout(() => cb(valorEn(todo(), ruta)), 0);
      return () => oyentes.splice(oyentes.indexOf(o), 1);
    },
    presencia: ruta => escribir(ruta, true),
  };
})();
