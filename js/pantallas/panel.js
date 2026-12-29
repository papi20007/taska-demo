/*
  PANTALLA 6: PANEL DEL EQUIPO
  ----------------------------
  Aquí sí se ven los teléfonos y documentos. Desde aquí se confirman las
  referencias y se editan o eliminan los perfiles.

  - Con Supabase (modo nube): se entra con correo y contraseña de una cuenta
    del equipo. Se ven los registros y solicitudes de TODAS las personas.
  - Sin Supabase (modo demo): se entra con el código de js/config.js y se
    ve solo lo que está guardado en este navegador.
*/
var Pantallas = window.Pantallas || {};

Pantallas.panel = (function () {
  const esc = UI.esc;
  const NUBE = Almacen.modo === "nube";
  let pestana = "registros";
  let datos = null; // { trabajadores, solicitudes } tal como llegaron
  let turno = 0;
  let mensaje = ""; // se muestra una vez arriba del panel: "Se guardaron los cambios..."

  function avisar(texto) {
    mensaje = texto;
  }

  // Trae los registros solo si todavía no están. Lo usa la pantalla de editar.
  function cargar() {
    if (datos) return Promise.resolve(datos);
    return Almacen.datosPanel().then(function (d) {
      datos = d;
      return d;
    });
  }

  // Pregunta antes de borrar. También lo usa la pantalla de editar.
  // "boton" se bloquea mientras el servidor responde.
  function eliminar(t, boton, alTerminar, alFallar) {
    const pedidos = datos.solicitudes.filter(function (s) {
      return s.trabajadorId === t.id;
    }).length;
    UI.confirmar(
      {
        titulo: "¿Eliminar el perfil de " + t.nombre + "?",
        texto:
          "Se borrarán sus datos" +
          (pedidos ? " y " + (pedidos === 1 ? "la solicitud de contacto que recibió" : "las " + pedidos + " solicitudes de contacto que recibió") : "") +
          ". No se puede deshacer.",
        boton: "Eliminar perfil",
      },
      function () {
        const antes = boton.innerHTML;
        boton.disabled = true;
        boton.textContent = "Eliminando…";
        Almacen.eliminarTrabajador(t.id)
          .catch(function (err) {
            if (err.tipo !== "noExiste") throw err; // si ya no existe, es lo que se quería
          })
          .then(function () {
            datos.trabajadores = datos.trabajadores.filter(function (x) {
              return x.id !== t.id;
            });
            datos.solicitudes = datos.solicitudes.filter(function (s) {
              return s.trabajadorId !== t.id;
            });
            avisar("Se eliminó el perfil de " + t.nombre + ".");
            alTerminar();
          })
          .catch(function (err) {
            boton.disabled = false;
            boton.innerHTML = antes;
            alFallar(err);
          });
      }
    );
  }

  function trabajador(id) {
    return (
      datos.trabajadores.find(function (t) {
        return t.id === Number(id);
      }) || null
    );
  }

  /* ---------- Pestaña: registros ---------- */
  function registros() {
    const todos = datos.trabajadores.slice().sort(function (a, b) {
      return String(b.creado).localeCompare(String(a.creado));
    });
    const porConfirmar = todos.filter(function (t) {
      return t.referencia && !t.referenciaConfirmada;
    });
    const resto = todos.filter(function (t) {
      return !(t.referencia && !t.referenciaConfirmada);
    });

    return (
      "<h2>Referencias por confirmar (" + porConfirmar.length + ")</h2>" +
      (porConfirmar.length
        ? '<div class="panel__lista">' + porConfirmar.map(filaRegistro).join("") + "</div>"
        : '<p class="ayuda">No hay referencias pendientes.</p>') +
      "<h2>Todos los demás (" + resto.length + ")</h2>" +
      (resto.length
        ? '<div class="panel__lista">' + resto.map(filaRegistro).join("") + "</div>"
        : '<p class="ayuda">Todavía no hay más registros.</p>')
    );
  }

  function filaRegistro(t) {
    const r = t.referencia;
    let accion;
    if (!r) {
      accion = '<p class="nota">Sin referencia. Se puede pedir durante la llamada.</p>';
    } else if (t.referenciaConfirmada) {
      accion = UI.insignia(t) +
        '<button type="button" class="boton-texto" data-quitar="' + t.id + '" aria-label="Quitar confirmación de ' + esc(t.nombre) + '">Quitar confirmación</button>';
    } else {
      // El aria-label dice de quién es el botón, para lectores de pantalla.
      accion = '<button type="button" class="boton boton--principal" data-confirmar="' + t.id + '" aria-label="Marcar la referencia de ' + esc(t.nombre) + ' como confirmada">' + icono("check") + "Marcar como confirmada</button>";
    }

    return (
      '<article class="fila">' +
      '<div class="fila__cabeza">' + UI.avatar(t, "chico") +
      "<div><h3>" + esc(t.nombre) + (t.ejemplo ? "" : ' <span class="etiqueta-nuevo">Nuevo</span>') + "</h3>" +
      '<p class="nota">Se registró el ' + esc(UI.fecha(t.creado)) + " · " + esc(Territorio.lugar(t)) + "</p></div></div>" +
      '<dl class="fila__datos">' +
      "<dt>Teléfono</dt><dd>" + esc(UI.telefono(t.telefono)) + "</dd>" +
      "<dt>Documento</dt><dd>" + esc(Documento.texto(t.documento) || "Sin dato") + "</dd>" +
      "<dt>Lugar</dt><dd>" + esc([t.distrito, t.municipio, t.departamento].filter(Boolean).join(" · ") || t.zona || "Sin dato") + "</dd>" +
      "<dt>Edad</dt><dd>" + esc(UI.textoDe(CONFIG.edades, t.edad) || "Sin dato") + "</dd>" +
      "<dt>Oficios</dt><dd>" + esc(UI.nombresHabilidades(t).join(", ")) + "</dd>" +
      "<dt>Transporte</dt><dd>" + esc(UI.transporteTexto(t) || "Sin dato") + "</dd>" +
      (r ? "<dt>Referencia</dt><dd>" + esc(r.nombre) + " · " + esc(UI.telefono(r.telefono)) + " · " + esc(r.relacion) + "</dd>" : "") +
      "</dl>" +
      '<div class="fila__accion">' + accion + "</div>" +
      '<div class="fila__gestion">' +
      '<a class="boton boton--secundario" href="#editar/' + t.id + '" aria-label="Editar el perfil de ' + esc(t.nombre) + '">' + icono("editar") + "Editar</a>" +
      '<button type="button" class="boton boton--peligro" data-eliminar="' + t.id + '" aria-label="Eliminar el perfil de ' + esc(t.nombre) + '">' + icono("borrar") + "Eliminar</button>" +
      "</div>" +
      "</article>"
    );
  }

  /* ---------- Pestaña: solicitudes ---------- */
  function solicitudes() {
    if (!datos.solicitudes.length) return '<p class="ayuda">Todavía no hay solicitudes.</p>';
    return '<div class="panel__lista">' + datos.solicitudes.map(filaSolicitud).join("") + "</div>";
  }

  function filaSolicitud(s) {
    const t = trabajador(s.trabajadorId) || { nombre: "un perfil eliminado", telefono: "" };
    const estados = CONFIG.estadosSolicitud
      .map(function (e) {
        return (
          '<label class="segmento"><input type="radio" name="estado-' + s.id + '" value="' + e.id + '" data-solicitud="' + s.id + '"' +
          (s.estado === e.id ? " checked" : "") + "><span>" + e.texto + "</span></label>"
        );
      })
      .join("");

    return (
      '<article class="fila fila--' + esc(s.estado) + '">' +
      '<div class="fila__cabeza"><div>' +
      "<h3>" + esc(s.empresa) + " busca a " + esc(t.nombre) + "</h3>" +
      '<p class="nota">Recibida el ' + esc(UI.fecha(s.creado)) + "</p></div></div>" +
      '<dl class="fila__datos">' +
      "<dt>Puesto</dt><dd>" + esc(s.puesto) + "</dd>" +
      "<dt>Salario</dt><dd>$" + esc(s.salario) + " " + esc(s.periodo) + "</dd>" +
      "<dt>Desde</dt><dd>" + esc(UI.fecha(s.fecha)) + "</dd>" +
      "<dt>Tel. de quien contrata</dt><dd>" + esc(UI.telefono(s.telefonoEmpresa)) + "</dd>" +
      (t.telefono ? "<dt>Tel. trabajador</dt><dd>" + esc(UI.telefono(t.telefono)) + "</dd>" : "") +
      "</dl>" +
      '<fieldset class="segmentos"><legend>Estado</legend>' + estados + "</fieldset>" +
      "</article>"
    );
  }

  /* ---------- Entrada ---------- */
  function pedirEntrada(app, aviso) {
    const campos = NUBE
      ? campo("correo", "Correo", '<input class="campo__control" id="f-correo" name="correo" type="email" autocomplete="username" inputmode="email" maxlength="120">') +
        campo("clave", "Contraseña", '<input class="campo__control" id="f-clave" name="clave" type="password" autocomplete="current-password" maxlength="100">')
      : campo("codigo", "Código del equipo", '<input class="campo__control" id="f-codigo" name="codigo" type="password" autocomplete="off" maxlength="30">');

    app.innerHTML =
      '<div class="panel panel--codigo">' +
      "<h1>Panel del equipo</h1>" +
      '<p class="ayuda">' + (NUBE ? "Entra con el correo y la contraseña de tu cuenta del equipo." : "Escribe el código del equipo para entrar.") + "</p>" +
      (aviso ? '<p class="aviso" role="alert">' + icono("alerta") + "<span>" + esc(aviso) + "</span></p>" : "") +
      '<form class="formulario" novalidate>' + campos +
      '<p class="campo__error" id="error-entrar" role="alert" hidden></p>' +
      '<button class="boton boton--principal boton--ancho" type="submit">Entrar</button>' +
      "</form></div>";

    const form = app.querySelector("form");
    const boton = form.querySelector('button[type="submit"]');
    const error = form.querySelector("#error-entrar");

    function mostrarError(texto) {
      error.innerHTML = icono("alerta") + "<span>" + esc(texto) + "</span>";
      error.hidden = false;
      const primero = form.querySelector(".campo__control");
      form.querySelectorAll(".campo__control").forEach(function (c) {
        c.setAttribute("aria-invalid", "true");
        c.setAttribute("aria-describedby", "error-entrar");
      });
      primero.focus();
    }

    form.addEventListener("input", function () {
      error.hidden = true;
      form.querySelectorAll("[aria-invalid]").forEach(function (c) {
        c.removeAttribute("aria-invalid");
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (boton.disabled) return;
      const entrada = NUBE
        ? { correo: form.correo.value, clave: form.clave.value }
        : { codigo: form.codigo.value };
      if (NUBE ? !entrada.correo.trim() || !entrada.clave : !entrada.codigo.trim()) {
        return mostrarError(NUBE ? "Escribe tu correo y tu contraseña." : "Escribe el código del equipo.");
      }
      boton.disabled = true;
      boton.textContent = "Entrando…";
      Almacen.equipo
        .entrar(entrada)
        .then(function () {
          mostrar(app);
        })
        .catch(function (err) {
          boton.disabled = false;
          boton.textContent = "Entrar";
          if (err.tipo === "datos") {
            mostrarError(NUBE ? "El correo o la contraseña no son correctos." : "Ese código no es correcto. Revisa que esté bien escrito.");
          } else if (err.tipo === "ajeno") {
            mostrarError("Esta cuenta no es del equipo. Pide que la agreguen (ver SUPABASE.md).");
          } else {
            mostrarError("No pudimos conectarnos. Revisa tu conexión a internet e intenta de nuevo.");
          }
        });
    });
  }

  function campo(nombre, etiqueta, control) {
    return '<div class="campo"><label class="campo__etiqueta" for="f-' + nombre + '">' + etiqueta + "</label>" + control + "</div>";
  }

  /* ---------- Panel ---------- */
  function mostrar(app) {
    if (!Almacen.equipo.dentro()) return pedirEntrada(app);

    const mio = ++turno;
    app.innerHTML = '<p class="cargando" role="status">Cargando el panel…</p>';
    Almacen.datosPanel()
      .then(function (d) {
        if (mio !== turno || document.body.dataset.pantalla !== "panel") return;
        datos = d;
        pintar(app);
      })
      .catch(function (err) {
        if (mio !== turno || document.body.dataset.pantalla !== "panel") return;
        if (err.tipo === "sesion") return pedirEntrada(app, "Tu sesión terminó. Entra de nuevo.");
        app.innerHTML =
          '<div class="vacio vacio--pagina" role="alert"><h1>No pudimos cargar el panel</h1>' +
          "<p>Revisa tu conexión a internet e intenta de nuevo.</p>" +
          '<button type="button" class="boton boton--principal">Intentar de nuevo</button></div>';
        app.querySelector("button").addEventListener("click", function () {
          mostrar(app);
        });
      });
  }

  function pintar(app, foco) {
    const nuevas = datos.solicitudes.filter(function (s) {
      return s.estado === "nueva";
    }).length;
    const pendientes = datos.trabajadores.filter(function (t) {
      return t.referencia && !t.referenciaConfirmada;
    }).length;

    const aviso = NUBE
      ? '<p class="panel__sesion">' + (Almacen.equipo.correo() ? "<span>Entraste como <strong>" + esc(Almacen.equipo.correo()) + "</strong></span>" : "") +
        '<button type="button" class="boton-texto" data-accion="actualizar">Actualizar</button>' +
        '<button type="button" class="boton-texto" data-accion="salir">Salir</button></p>'
      : '<p class="aviso">' + icono("alerta") + "<span>Modo demo: este panel solo muestra lo guardado en este navegador y tiene un código sencillo. Para ver los datos de todas las personas, conecta Supabase (ver SUPABASE.md).</span></p>";

    app.innerHTML =
      '<div class="panel">' +
      "<h1>Panel del equipo</h1>" +
      aviso +
      '<p class="error" id="error-panel" role="alert" hidden></p>' +
      (mensaje ? '<p class="aviso aviso--listo" role="status" tabindex="-1">' + icono("check") + "<span>" + esc(mensaje) + "</span></p>" : "") +
      '<div class="pestanas" role="tablist">' +
      boton("registros", "Registros", pendientes) +
      boton("solicitudes", "Solicitudes", nuevas) +
      "</div>" +
      '<div class="panel__contenido" role="tabpanel" id="contenido-panel">' +
      (pestana === "registros" ? registros() : solicitudes()) +
      "</div></div>";
    mensaje = "";

    if (foco) {
      const destino = app.querySelector(foco);
      if (destino) destino.focus();
    }

    app.querySelectorAll("[data-pestana]").forEach(function (b) {
      b.addEventListener("click", function () {
        pestana = b.dataset.pestana;
        pintar(app, '[data-pestana="' + pestana + '"]');
      });
    });

    const actualizar = app.querySelector('[data-accion="actualizar"]');
    if (actualizar) actualizar.addEventListener("click", function () {
      mostrar(app);
    });
    const salir = app.querySelector('[data-accion="salir"]');
    if (salir) salir.addEventListener("click", function () {
      Almacen.equipo.salir().then(function () {
        datos = null;
        pedirEntrada(app);
      });
    });

    const error = app.querySelector("#error-panel");
    function fallo(texto) {
      error.innerHTML = icono("alerta") + "<span>" + esc(texto) + "</span>";
      error.hidden = false;
    }

    // Confirmar o quitar una referencia. Se ve el cambio al instante y, si
    // el servidor no lo guarda, se regresa como estaba y se avisa.
    const contenido = app.querySelector(".panel__contenido");
    contenido.addEventListener("click", function (e) {
      const borrar = e.target.closest("[data-eliminar]");
      if (borrar) {
        const persona = trabajador(borrar.dataset.eliminar);
        if (!persona) return;
        const mio = turno;
        // Si mientras tanto se cambió de pantalla, no se dibuja el panel encima.
        const sigueAqui = function () {
          return mio === turno && document.body.dataset.pantalla === "panel";
        };
        eliminar(
          persona,
          borrar,
          function () {
            if (sigueAqui()) pintar(app, ".aviso--listo");
          },
          function (err) {
            if (!sigueAqui()) return;
            if (err.tipo === "sesion") return pedirEntrada(app, "Tu sesión terminó. Entra de nuevo; el perfil no se eliminó.");
            fallo("No se eliminó el perfil de " + persona.nombre + ". Revisa tu conexión e intenta de nuevo.");
            error.scrollIntoView({ block: "center" });
          }
        );
        return;
      }
      const confirmar = e.target.closest("[data-confirmar]");
      const quitar = e.target.closest("[data-quitar]");
      if (!confirmar && !quitar) return;
      const id = (confirmar || quitar).dataset.confirmar || (confirmar || quitar).dataset.quitar;
      const t = trabajador(id);
      if (!t) return;
      const antes = t.referenciaConfirmada;
      t.referenciaConfirmada = !!confirmar;
      const enfocar = '[data-quitar="' + id + '"], [data-confirmar="' + id + '"]';
      pintar(app, enfocar);
      // La insignia recién puesta aparece con una animación corta
      if (confirmar) {
        const destino = app.querySelector(enfocar);
        const fila = destino && destino.closest(".fila");
        const nueva = fila && fila.querySelector(".insignia");
        if (nueva) nueva.classList.add("insignia--nueva");
      }
      Almacen.marcarReferencia(id, !!confirmar).catch(function (err) {
        t.referenciaConfirmada = antes;
        if (err.tipo === "sesion") return pedirEntrada(app, "Tu sesión terminó. Entra de nuevo; el cambio no se guardó.");
        pintar(app, enfocar);
        app.querySelector("#error-panel").hidden = false;
        app.querySelector("#error-panel").innerHTML = icono("alerta") + "<span>No se guardó el cambio de " + esc(t.nombre) + ". Revisa tu conexión e intenta de nuevo.</span>";
      });
    });

    contenido.addEventListener("change", function (e) {
      const sid = e.target.dataset.solicitud;
      if (!sid) return;
      const s = datos.solicitudes.find(function (x) {
        return x.id === Number(sid);
      });
      if (!s) return;
      const antes = s.estado;
      s.estado = e.target.value;
      const fila = e.target.closest(".fila");
      fila.className = "fila fila--" + s.estado;
      Almacen.cambiarEstado(sid, s.estado).catch(function (err) {
        s.estado = antes;
        if (err.tipo === "sesion") return pedirEntrada(app, "Tu sesión terminó. Entra de nuevo; el cambio no se guardó.");
        fila.className = "fila fila--" + antes;
        const anterior = fila.querySelector('input[value="' + antes + '"]');
        if (anterior) anterior.checked = true;
        fallo("No se guardó el cambio de estado. Revisa tu conexión e intenta de nuevo.");
      });
    });
  }

  function boton(id, texto, cuenta) {
    return (
      '<button type="button" role="tab" class="pestana" data-pestana="' + id + '" aria-selected="' + (pestana === id) + '" aria-controls="contenido-panel">' +
      texto + (cuenta ? ' <span class="pestana__cuenta">' + cuenta + "</span>" : "") +
      "</button>"
    );
  }

  return { mostrar: mostrar, avisar: avisar, cargar: cargar, trabajador: trabajador, eliminar: eliminar };
})();
