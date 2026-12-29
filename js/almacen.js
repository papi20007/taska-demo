/*
  ALMACÉN
  -------
  Guarda y lee los datos. Tiene dos modos:

  - "nube": si en js/config.js están la dirección y la clave pública de
    Supabase. Los registros y las solicitudes de todas las personas llegan
    a la misma base de datos, y el equipo los ve en el panel.
  - "local": si no hay claves. Todo se guarda en la memoria del navegador
    (localStorage), como un demo: cada teléfono ve solo sus propios datos.

  Todas las funciones que leen o guardan devuelven una promesa (Promise),
  porque en modo nube hay que esperar la respuesta del servidor.
*/
const Almacen = (function () {
  const DIA = 24 * 60 * 60 * 1000;
  const CLAVE_BORRADOR = "demo-plataforma-borrador-v4";
  const NUBE = !!(CONFIG.supabase && CONFIG.supabase.url && CONFIG.supabase.clave);

  /* =========================================================
     BORRADOR DEL REGISTRO (en los dos modos queda en el teléfono)
     ========================================================= */
  const borrador = {
    borrador: function () {
      try {
        return JSON.parse(localStorage.getItem(CLAVE_BORRADOR)) || {};
      } catch (e) {
        return {};
      }
    },
    guardarBorrador: function (b) {
      try {
        localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(b));
        return true;
      } catch (e) {
        return false;
      }
    },
    borrarBorrador: function () {
      localStorage.removeItem(CLAVE_BORRADOR);
    },
  };

  /* =========================================================
     PERFILES PÚBLICOS EN MEMORIA
     La búsqueda, el perfil y la portada leen de aquí sin esperar.
     cargarPerfiles() los trae de nuevo si pasaron más de 2 minutos.
     ========================================================= */
  let perfiles = [];
  let cargadoEn = 0;
  let cargando = null;

  function perfilesFrescos() {
    return cargadoEn && Date.now() - cargadoEn < 2 * 60 * 1000;
  }

  function cargarPerfiles(forzar) {
    if (!forzar && perfilesFrescos()) return Promise.resolve(perfiles);
    if (cargando) return cargando;
    cargando = traerPerfiles()
      .then(function (lista) {
        perfiles = lista;
        cargadoEn = Date.now();
        return perfiles;
      })
      .finally(function () {
        cargando = null;
      });
    return cargando;
  }

  function perfil(id) {
    return perfiles.find(function (t) {
      return t.id === Number(id);
    });
  }

  // El perfil ya no está: alguien más del equipo lo eliminó.
  function noExiste() {
    return Object.assign(new Error("no existe"), { tipo: "noExiste" });
  }

  // Lo que se guarda para la pantalla "Perfil guardado", en los dos modos.
  // (sin el documento, que ya no hace falta en el navegador).
  function recordarUltimo(t) {
    t = Object.assign({}, t, { documento: null });
    try {
      sessionStorage.setItem("ultimoRegistro", JSON.stringify(t));
    } catch (e) {
      /* si no cabe la foto, la pantalla final se muestra sin ella */
      const sinFoto = Object.assign({}, t, { foto: null });
      sessionStorage.setItem("ultimoRegistro", JSON.stringify(sinFoto));
    }
  }

  /* =========================================================
     MODO LOCAL (demo sin servidor)
     ========================================================= */
  const CLAVE_LOCAL = "demo-plataforma-datos-v4"; // si cambian los datos de ejemplo, sube el número

  function datosIniciales() {
    const ahora = Date.now();
    const enUnaSemana = new Date(ahora + 7 * DIA).toISOString().slice(0, 10);
    return {
      version: 5,
      siguienteId: 100,
      trabajadores: DATOS_EJEMPLO.trabajadores.map(function (t) {
        const copia = Object.assign({ foto: null, ejemplo: true }, t);
        copia.municipio = Territorio.municipioDe(t.departamento, t.distrito);
        copia.creado = new Date(ahora - t.diasAtras * DIA).toISOString();
        delete copia.diasAtras;
        return copia;
      }),
      solicitudes: DATOS_EJEMPLO.solicitudes.map(function (s) {
        const copia = Object.assign({}, s);
        copia.creado = new Date(ahora - s.diasAtras * DIA).toISOString();
        copia.fecha = copia.fecha || enUnaSemana;
        delete copia.diasAtras;
        return copia;
      }),
    };
  }

  function cargarLocal() {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE_LOCAL));
      if (guardado && Array.isArray(guardado.trabajadores)) return ponerAlDia(guardado);
    } catch (e) {
      /* si algo falla, empezamos de nuevo */
    }
    return datosIniciales();
  }

  let local = NUBE ? null : cargarLocal();

  function guardarLocal() {
    try {
      localStorage.setItem(CLAVE_LOCAL, JSON.stringify(local));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Datos del demo guardados antes de pedir documento: se conservan los
  // registros y a las personas de ejemplo se les agrega lo nuevo.
  function ponerAlDia(guardado) {
    if (guardado.version >= 5) return guardado;
    guardado.trabajadores.forEach(function (t) {
      const ejemplo = t.ejemplo && DATOS_EJEMPLO.trabajadores.find(function (x) {
        return x.id === t.id;
      });
      if (!ejemplo) return;
      t.documento = ejemplo.documento;
      t.disponibilidad = ejemplo.disponibilidad;
    });
    guardado.version = 5;
    return guardado;
  }

  function trabajadorLocal(id) {
    return local.trabajadores.find(function (t) {
      return t.id === Number(id);
    });
  }

  const modoLocal = {
    traerPerfiles: function () {
      return Promise.resolve(local.trabajadores.slice());
    },

    agregarTrabajador: function (t) {
      t.id = local.siguienteId++;
      t.creado = new Date().toISOString();
      t.referenciaConfirmada = false;
      local.trabajadores.unshift(t);
      if (!guardarLocal()) {
        local.trabajadores.shift();
        return Promise.reject(new Error("sin espacio"));
      }
      cargadoEn = 0;
      return Promise.resolve(t);
    },

    agregarSolicitud: function (s) {
      s.id = local.siguienteId++;
      s.creado = new Date().toISOString();
      s.estado = "nueva";
      local.solicitudes.unshift(s);
      if (!guardarLocal()) {
        local.solicitudes.shift();
        return Promise.reject(new Error("sin espacio"));
      }
      return Promise.resolve(s);
    },

    // El "equipo" del demo es solo un código escrito en js/config.js.
    equipo: {
      dentro: function () {
        return sessionStorage.getItem("panelAbierto") === "1";
      },
      entrar: function (datos) {
        if ((datos.codigo || "").trim() !== CONFIG.codigoPanel) {
          return Promise.reject(Object.assign(new Error("codigo"), { tipo: "datos" }));
        }
        sessionStorage.setItem("panelAbierto", "1");
        return Promise.resolve();
      },
      salir: function () {
        sessionStorage.removeItem("panelAbierto");
        return Promise.resolve();
      },
    },

    datosPanel: function () {
      local = cargarLocal();
      return Promise.resolve({
        trabajadores: local.trabajadores.slice(),
        solicitudes: local.solicitudes.slice(),
      });
    },

    // Cambia los datos de un perfil. Si no caben, lo deja como estaba.
    actualizarTrabajador: function (id, cambios) {
      const t = trabajadorLocal(id);
      if (!t) return Promise.reject(noExiste());
      const antes = Object.assign({}, t);
      Object.assign(t, cambios);
      if (!guardarLocal()) {
        Object.assign(t, antes);
        return Promise.reject(new Error("sin espacio"));
      }
      cargadoEn = 0;
      return Promise.resolve();
    },

    // Borra el perfil y sus solicitudes, igual que la base de datos.
    eliminarTrabajador: function (id) {
      local.trabajadores = local.trabajadores.filter(function (t) {
        return t.id !== Number(id);
      });
      local.solicitudes = local.solicitudes.filter(function (s) {
        return s.trabajadorId !== Number(id);
      });
      cargadoEn = 0;
      return guardarLocal() ? Promise.resolve() : Promise.reject(new Error("sin espacio"));
    },

    marcarReferencia: function (id, confirmada) {
      const t = trabajadorLocal(id);
      if (t) t.referenciaConfirmada = confirmada;
      cargadoEn = 0;
      return guardarLocal() ? Promise.resolve() : Promise.reject(new Error("sin espacio"));
    },

    cambiarEstado: function (id, estado) {
      const s = local.solicitudes.find(function (x) {
        return x.id === Number(id);
      });
      if (s) s.estado = estado;
      return guardarLocal() ? Promise.resolve() : Promise.reject(new Error("sin espacio"));
    },

    reiniciar: function () {
      localStorage.removeItem(CLAVE_LOCAL);
      borrador.borrarBorrador();
      sessionStorage.clear();
      local = datosIniciales();
      guardarLocal();
      cargadoEn = 0;
    },
  };

  /* =========================================================
     MODO NUBE (Supabase)
     Se habla directo con la API de Supabase con fetch, sin librerías,
     para que la página siga siendo liviana en celulares económicos.
     ========================================================= */
  const BASE = NUBE ? CONFIG.supabase.url.replace(/\/+$/, "") : "";
  const CLAVE_PUBLICA = NUBE ? CONFIG.supabase.clave : "";
  const CLAVE_SESION = "taska-sesion-equipo";

  // Una petición al servidor. Si falla, la promesa se rechaza con un error
  // que dice el código (error.estado) para decidir qué mensaje mostrar.
  function pedir(ruta, opciones) {
    opciones = opciones || {};
    const cabeceras = { apikey: CLAVE_PUBLICA, "Content-Type": "application/json" };
    if (opciones.token) cabeceras.Authorization = "Bearer " + opciones.token;
    if (opciones.prefer) cabeceras.Prefer = opciones.prefer;

    const control = "AbortController" in window ? new AbortController() : null;
    const reloj = control ? setTimeout(function () { control.abort(); }, 20000) : 0;

    return fetch(BASE + ruta, {
      method: opciones.metodo || "GET",
      headers: cabeceras,
      body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined,
      signal: control ? control.signal : undefined,
    })
      .then(function (r) {
        return r.text().then(function (texto) {
          let datos = null;
          try {
            datos = texto ? JSON.parse(texto) : null;
          } catch (e) {
            datos = texto;
          }
          if (!r.ok) {
            const error = new Error((datos && (datos.message || datos.msg || datos.error_description)) || "Error " + r.status);
            error.estado = r.status;
            error.detalle = datos;
            throw error;
          }
          return datos;
        });
      })
      .finally(function () {
        clearTimeout(reloj);
      });
  }

  // De la base de datos (nombres_con_guion) a la página (nombresEnCamello).
  function desdeFila(f) {
    const t = {
      id: f.id,
      creado: f.creado,
      nombre: f.nombre,
      foto: f.foto || null,
      departamento: f.departamento,
      municipio: f.municipio,
      distrito: f.distrito,
      edad: f.edad,
      habilidades: f.habilidades || [],
      otraHabilidad: f.otra_habilidad || "",
      experiencia: f.experiencia,
      disponibilidad: f.disponibilidad || [],
      transporte: f.transporte || [],
      referenciaConfirmada: !!f.referencia_confirmada,
      ejemplo: !!f.ejemplo,
    };
    if ("telefono" in f) {
      // Datos completos: solo los recibe el equipo.
      t.telefono = f.telefono;
      t.documento = f.documento_numero ? { tipo: f.documento_tipo, numero: f.documento_numero } : null;
      t.referencia = f.ref_nombre ? { nombre: f.ref_nombre, telefono: f.ref_telefono, relacion: f.ref_relacion } : null;
    } else {
      // Datos públicos: se sabe si tiene referencia y la relación, nada más.
      t.referencia = f.tiene_referencia ? { relacion: f.ref_relacion || "" } : null;
    }
    return t;
  }

  // De la página a la base de datos: las columnas que se llenan al registrarse o al editar.
  function haciaFila(t) {
    const r = t.referencia;
    const d = t.documento;
    return {
      nombre: t.nombre,
      foto: t.foto || null,
      departamento: t.departamento,
      municipio: t.municipio,
      distrito: t.distrito,
      edad: t.edad,
      habilidades: t.habilidades,
      otra_habilidad: t.otraHabilidad || null,
      experiencia: t.experiencia,
      disponibilidad: t.disponibilidad,
      transporte: t.transporte,
      telefono: t.telefono,
      documento_tipo: d ? d.tipo : null,
      documento_numero: d ? d.numero : null,
      ref_nombre: r ? r.nombre : null,
      ref_telefono: r ? r.telefono : null,
      ref_relacion: r ? r.relacion : null,
    };
  }

  function solicitudDesdeFila(f) {
    return {
      id: f.id,
      creado: f.creado,
      trabajadorId: f.trabajador_id,
      empresa: f.empresa,
      telefonoEmpresa: f.telefono_empresa,
      puesto: f.puesto,
      salario: String(Number(f.salario)),
      periodo: f.periodo,
      fecha: f.fecha,
      estado: f.estado,
    };
  }

  // ----- Sesión del equipo -----
  function sesionGuardada() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE_SESION));
    } catch (e) {
      return null;
    }
  }

  function guardarSesion(r) {
    const s = {
      token: r.access_token,
      renovar: r.refresh_token,
      vence: r.expires_at || Math.floor(Date.now() / 1000) + (r.expires_in || 3600),
      correo: r.user && r.user.email,
    };
    localStorage.setItem(CLAVE_SESION, JSON.stringify(s));
    return s;
  }

  function errorSesion() {
    localStorage.removeItem(CLAVE_SESION);
    return Object.assign(new Error("sesion"), { tipo: "sesion" });
  }

  // Devuelve un token vigente; si está por vencer, lo renueva.
  function token() {
    const s = sesionGuardada();
    if (!s || !s.token) return Promise.reject(errorSesion());
    if (s.vence - 60 > Date.now() / 1000) return Promise.resolve(s.token);
    return pedir("/auth/v1/token?grant_type=refresh_token", { metodo: "POST", cuerpo: { refresh_token: s.renovar } })
      .then(function (r) {
        return guardarSesion(r).token;
      })
      .catch(function (e) {
        if (e.estado) throw errorSesion();
        throw e; // sin conexión: no se cierra la sesión
      });
  }

  // Una petición con la sesión del equipo. Si el servidor dice que el token
  // ya no sirve (401), se renueva una vez y se intenta de nuevo.
  function pedirEquipo(ruta, opciones) {
    return token().then(function (t) {
      return pedir(ruta, Object.assign({}, opciones, { token: t })).catch(function (e) {
        if (e.estado !== 401) throw e;
        const s = sesionGuardada();
        if (s) {
          s.vence = 0;
          localStorage.setItem(CLAVE_SESION, JSON.stringify(s));
        }
        return token().then(function (t2) {
          return pedir(ruta, Object.assign({}, opciones, { token: t2 }));
        });
      });
    });
  }

  const modoNube = {
    traerPerfiles: function () {
      return pedir("/rest/v1/rpc/perfiles_publicos").then(function (filas) {
        return (filas || []).map(desdeFila);
      });
    },

    agregarTrabajador: function (t) {
      return pedir("/rest/v1/trabajadores", {
        metodo: "POST",
        prefer: "return=minimal",
        cuerpo: Object.assign(haciaFila(t), { autoriza: !!t.autoriza, condiciones: t.condiciones || null }),
      }).then(function () {
        cargadoEn = 0; // la próxima búsqueda ya lo incluye
        t.creado = new Date().toISOString();
        t.referenciaConfirmada = false;
        return t;
      });
    },

    agregarSolicitud: function (s) {
      return pedir("/rest/v1/solicitudes", {
        metodo: "POST",
        prefer: "return=minimal",
        cuerpo: {
          trabajador_id: s.trabajadorId,
          empresa: s.empresa,
          telefono_empresa: s.telefonoEmpresa,
          puesto: s.puesto,
          salario: Number(s.salario),
          periodo: s.periodo,
          fecha: s.fecha,
          condiciones: s.condiciones || null,
        },
      }).then(function () {
        s.creado = new Date().toISOString();
        s.estado = "nueva";
        return s;
      });
    },

    equipo: {
      dentro: function () {
        const s = sesionGuardada();
        return !!(s && s.token);
      },
      correo: function () {
        const s = sesionGuardada();
        return (s && s.correo) || "";
      },
      // Entra con correo y contraseña, y revisa que la cuenta sea del equipo.
      entrar: function (datos) {
        return pedir("/auth/v1/token?grant_type=password", {
          metodo: "POST",
          cuerpo: { email: (datos.correo || "").trim(), password: datos.clave || "" },
        })
          .catch(function (e) {
            if (e.estado === 400 || e.estado === 401) e.tipo = "datos";
            throw e;
          })
          .then(function (r) {
            const s = guardarSesion(r);
            return pedir("/rest/v1/rpc/es_equipo", { metodo: "POST", cuerpo: {}, token: s.token });
          })
          .then(function (esEquipo) {
            if (esEquipo !== true) {
              localStorage.removeItem(CLAVE_SESION);
              throw Object.assign(new Error("no es del equipo"), { tipo: "ajeno" });
            }
          });
      },
      salir: function () {
        const s = sesionGuardada();
        localStorage.removeItem(CLAVE_SESION);
        if (!s || !s.token) return Promise.resolve();
        return pedir("/auth/v1/logout", { metodo: "POST", token: s.token }).catch(function () {});
      },
    },

    datosPanel: function () {
      return Promise.all([
        pedirEquipo("/rest/v1/trabajadores?select=*&order=creado.desc"),
        pedirEquipo("/rest/v1/solicitudes?select=*&order=creado.desc"),
      ]).then(function (r) {
        return {
          trabajadores: (r[0] || []).map(desdeFila),
          solicitudes: (r[1] || []).map(solicitudDesdeFila),
        };
      });
    },

    // Se pide de vuelta el id: si llega vacío, el perfil ya no existe.
    actualizarTrabajador: function (id, cambios) {
      const cuerpo = haciaFila(cambios);
      if ("referenciaConfirmada" in cambios) cuerpo.referencia_confirmada = cambios.referenciaConfirmada;
      return pedirEquipo("/rest/v1/trabajadores?select=id&id=eq." + Number(id), {
        metodo: "PATCH",
        prefer: "return=representation",
        cuerpo: cuerpo,
      }).then(function (filas) {
        if (!filas || !filas.length) throw noExiste();
        cargadoEn = 0;
      });
    },

    // La base de datos borra también sus solicitudes ("on delete cascade").
    eliminarTrabajador: function (id) {
      return pedirEquipo("/rest/v1/trabajadores?select=id&id=eq." + Number(id), {
        metodo: "DELETE",
        prefer: "return=representation",
      }).then(function (filas) {
        if (!filas || !filas.length) throw noExiste();
        cargadoEn = 0;
      });
    },

    marcarReferencia: function (id, confirmada) {
      return pedirEquipo("/rest/v1/trabajadores?id=eq." + Number(id), {
        metodo: "PATCH",
        prefer: "return=minimal",
        cuerpo: { referencia_confirmada: !!confirmada },
      }).then(function () {
        cargadoEn = 0;
      });
    },

    cambiarEstado: function (id, estado) {
      return pedirEquipo("/rest/v1/solicitudes?id=eq." + Number(id), {
        metodo: "PATCH",
        prefer: "return=minimal",
        cuerpo: { estado: estado },
      });
    },

    // En la nube no hay nada que reiniciar desde la página.
    reiniciar: function () {
      borrador.borrarBorrador();
    },
  };

  const modo = NUBE ? modoNube : modoLocal;
  function traerPerfiles() {
    return modo.traerPerfiles();
  }

  return Object.assign(
    {
      modo: NUBE ? "nube" : "local",
      perfiles: function () {
        return perfiles;
      },
      perfil: perfil,
      perfilesFrescos: perfilesFrescos,
      cargarPerfiles: cargarPerfiles,
      recordarUltimo: recordarUltimo,
      ultimoRegistro: function () {
        try {
          return JSON.parse(sessionStorage.getItem("ultimoRegistro"));
        } catch (e) {
          return null;
        }
      },
      agregarTrabajador: modo.agregarTrabajador,
      agregarSolicitud: modo.agregarSolicitud,
      equipo: modo.equipo,
      datosPanel: modo.datosPanel,
      actualizarTrabajador: modo.actualizarTrabajador,
      eliminarTrabajador: modo.eliminarTrabajador,
      marcarReferencia: modo.marcarReferencia,
      cambiarEstado: modo.cambiarEstado,
      reiniciar: modo.reiniciar,
    },
    borrador
  );
})();
