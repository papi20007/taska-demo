/*
  PANTALLA 8: EDITAR UN PERFIL (SOLO EL EQUIPO)
  ---------------------------------------------
  Se abre desde el panel: #editar/7. Hay que haber entrado al panel.
  Todos los datos están en una sola página para corregirlos rápido.
*/
var Pantallas = window.Pantallas || {};

Pantallas.editar = (function () {
  const esc = UI.esc;
  const SIN_SESION = "Tu sesión terminó y no se guardó nada. Abre el panel en otra pestaña, entra de nuevo y vuelve aquí a intentarlo.";

  function seccion(titulo, contenido) {
    return '<section class="editar__seccion"><h2>' + titulo + "</h2>" + contenido + "</section>";
  }

  function grupo(nombre, etiqueta, contenido) {
    return (
      '<fieldset class="campo grupo" data-campo="' + nombre + '"><legend class="campo__etiqueta">' + etiqueta + "</legend>" +
      contenido + "</fieldset>"
    );
  }

  function lista(nombre, opciones, valor) {
    return (
      '<select class="campo__control" name="' + nombre + '"><option value="">Elige una opción</option>' +
      opciones
        .map(function (o) {
          const id = typeof o === "string" ? o : o.id;
          const texto = typeof o === "string" ? o : o.texto;
          return '<option value="' + esc(id) + '"' + (valor === id ? " selected" : "") + ">" + esc(texto) + "</option>";
        })
        .join("") +
      "</select>"
    );
  }

  function nombresDepartamentos() {
    return CONFIG.departamentos.map(function (d) {
      return d.nombre;
    });
  }

  function celular(nombre, valor) {
    return (
      '<span class="campo__prefijo"><span aria-hidden="true">+503</span>' +
      '<input class="campo__control" type="tel" name="' + nombre + '" inputmode="numeric" autocomplete="off" placeholder="7000-0000" maxlength="9" value="' + esc(UI.telefono(valor)) + '"></span>'
    );
  }

  function mostrar(app, id) {
    if (!Almacen.equipo.dentro()) {
      location.replace("#panel");
      return;
    }
    const direccion = location.hash;
    app.innerHTML = '<p class="cargando" role="status">Cargando el perfil…</p>';
    Pantallas.panel
      .cargar()
      .then(function () {
        if (location.hash === direccion) pintar(app, id);
      })
      .catch(function (err) {
        if (location.hash !== direccion) return;
        // El panel explica qué pasó: sesión terminada o sin conexión.
        if (err.tipo === "sesion") return location.replace("#panel");
        app.innerHTML =
          '<div class="vacio vacio--pagina" role="alert"><h1>No pudimos cargar el perfil</h1>' +
          "<p>Revisa tu conexión a internet e intenta de nuevo.</p>" +
          '<button type="button" class="boton boton--principal">Intentar de nuevo</button></div>';
        app.querySelector("button").addEventListener("click", function () {
          mostrar(app, id);
        });
      });
  }

  function pintar(app, id) {
    const direccion = location.hash;
    const t = Pantallas.panel.trabajador(id);
    if (!t) {
      app.innerHTML =
        '<div class="vacio vacio--pagina"><h1>Este perfil ya no existe</h1>' +
        "<p>Puede que alguien del equipo lo haya eliminado.</p>" +
        '<a class="boton boton--principal" href="#panel">Volver al panel</a></div>';
      return;
    }
    const r = t.referencia || {};
    let foto = t.foto || null;

    app.innerHTML =
      '<div class="editar">' +
      '<a class="boton-volver" href="#panel">' + icono("atras") + "Volver al panel</a>" +
      "<h1>Editar perfil</h1>" +
      '<p class="ayuda">' + esc(t.nombre) + " · se registró el " + esc(UI.fecha(t.creado)) + "</p>" +
      '<form class="formulario" novalidate>' +

      seccion("Datos personales",
        '<div class="editar__foto"><span data-foto></span><div>' +
        '<label class="boton boton--secundario foto__boton">' + icono("camara") + "Cambiar foto" +
        '<input class="oculto" type="file" name="foto" accept="image/*"></label>' +
        '<button type="button" class="boton-texto" data-accion="quitar-foto">Quitar foto</button></div></div>' +
        UI.campo("nombre", "Nombre y apellido", '<input class="campo__control" type="text" name="nombre" autocomplete="off" maxlength="60" value="' + esc(t.nombre) + '">') +
        UI.campo("telefono", "Número de celular", celular("telefono", t.telefono)) +
        Documento.campos(t.documento) +
        UI.campo("edad", "Edad", lista("edad", CONFIG.edades, t.edad)) +
        UI.campo("departamento", "Departamento", lista("departamento", nombresDepartamentos(), t.departamento)) +
        UI.campo("distrito", "Distrito", lista("distrito", Territorio.distritos(t.departamento), t.distrito))) +

      seccion("Trabajo",
        grupo("habilidades", "Oficios", Oficios.selector(t.habilidades || [], t.otraHabilidad, "¿Qué otro oficio sabe hacer?")) +
        UI.campo("experiencia", "Experiencia", lista("experiencia", CONFIG.experiencia, t.experiencia)) +
        grupo("disponibilidad", "Cuándo puede trabajar", UI.opciones("checkbox", "disponibilidad", CONFIG.disponibilidad, t.disponibilidad || [])) +
        grupo("transporte", "Transporte", UI.opciones("checkbox", "transporte", CONFIG.transporte, t.transporte || []))) +

      seccion("Referencia",
        '<p class="ayuda">Es opcional. Si cambias el nombre o el número, habrá que confirmarla de nuevo.</p>' +
        UI.campo("refNombre", "Nombre de la persona", '<input class="campo__control" type="text" name="refNombre" autocomplete="off" maxlength="60" value="' + esc(r.nombre) + '">') +
        UI.campo("refTelefono", "Número de celular", celular("refTelefono", r.telefono)) +
        UI.campo("refRelacion", "Relación con la persona trabajadora", lista("refRelacion", CONFIG.relacionReferencia, r.relacion))) +

      '<p class="error" data-error-guardar role="alert" hidden></p>' +
      '<div class="barra-accion"><button class="boton boton--principal boton--ancho" type="submit">Guardar cambios</button></div>' +
      "</form>" +
      '<button class="boton boton--peligro boton--ancho editar__eliminar" type="button" data-accion="eliminar">' + icono("borrar") + "Eliminar perfil</button>" +
      "</div>";

    const form = app.querySelector("form");
    const errorGuardar = form.querySelector("[data-error-guardar]");
    const quitarFoto = form.querySelector('[data-accion="quitar-foto"]');

    function verFoto() {
      form.querySelector("[data-foto]").innerHTML = UI.avatar({ id: t.id, nombre: t.nombre, foto: foto }, "grande");
      quitarFoto.hidden = !foto;
    }
    function avisar(mensaje) {
      errorGuardar.innerHTML = mensaje ? icono("alerta") + "<span>" + esc(mensaje) + "</span>" : "";
      errorGuardar.hidden = !mensaje;
    }

    verFoto();
    Documento.activar(form);
    Oficios.activar(form.querySelector("[data-oficios]"));

    form.addEventListener("input", function (e) {
      if (e.target.type === "tel") e.target.value = UI.telefonoAlEscribir(e.target.value);
      if (e.target.name === "habilidades") {
        form.querySelector(".campo--otra").hidden = !form.querySelector('input[name="habilidades"][value="otra"]').checked;
      }
      if (e.target.name === "docTipo") UI.ponerError(form.querySelector('[data-campo="documento"]'), "");
      const caja = e.target.closest("[data-campo]") || e.target.closest(".campo");
      if (caja) UI.ponerError(caja, "");
      avisar("");
    });

    // Los distritos dependen del departamento.
    form.departamento.addEventListener("change", function () {
      form.distrito.outerHTML = lista("distrito", Territorio.distritos(form.departamento.value), "").replace("<select", '<select id="f-distrito"');
    });

    form.foto.addEventListener("change", function () {
      const archivo = form.foto.files[0];
      form.foto.value = ""; // para poder elegir la misma foto otra vez
      if (!archivo) return;
      UI.achicarFoto(archivo, function (dataUrl) {
        if (!dataUrl) return avisar("No pudimos abrir esa foto. Prueba con otra imagen.");
        foto = dataUrl;
        verFoto();
      });
    });
    quitarFoto.addEventListener("click", function () {
      foto = null;
      verFoto();
    });

    app.querySelector('[data-accion="eliminar"]').addEventListener("click", function () {
      Pantallas.panel.eliminar(
        t,
        this,
        function () {
          if (location.hash === direccion) location.replace("#panel");
        },
        function (err) {
          avisar(err.tipo === "sesion" ? SIN_SESION : "No se eliminó el perfil. Revisa tu conexión e intenta de nuevo.");
          errorGuardar.scrollIntoView({ block: "center" });
        }
      );
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const datos = leer(form);
      datos.foto = foto;
      const errores = validar(datos, t);

      let primera = null;
      Object.keys(errores).forEach(function (nombre) {
        const caja = form.querySelector('[data-campo="' + nombre + '"]');
        UI.ponerError(caja, errores[nombre]);
        if (errores[nombre] && !primera) primera = caja;
      });
      if (primera) {
        // Primero se mueve la página y luego el foco, para que se vea el mensaje.
        primera.scrollIntoView({ block: "start" });
        primera.querySelector("input, select").focus({ preventScroll: true });
        return;
      }

      if (!datos.documento.numero) datos.documento = null;

      // Una referencia distinta ya no está confirmada: hay que llamar otra vez.
      const antes = t.referencia || {};
      const ahora = datos.referencia || {};
      const seQuitoConfirmacion = t.referenciaConfirmada && (antes.nombre !== ahora.nombre || antes.telefono !== ahora.telefono);
      if (seQuitoConfirmacion) datos.referenciaConfirmada = false;

      const boton = form.querySelector('button[type="submit"]');
      if (boton.disabled) return; // ya se está guardando
      boton.disabled = true;
      boton.textContent = "Guardando…";
      Almacen.actualizarTrabajador(t.id, datos)
        .then(function () {
          Pantallas.panel.avisar(
            "Se guardaron los cambios de " + datos.nombre + "." + (seQuitoConfirmacion ? " Su referencia quedó sin confirmar porque cambió." : "")
          );
          if (location.hash === direccion) location.hash = "#panel";
        })
        .catch(function (err) {
          boton.disabled = false;
          boton.textContent = "Guardar cambios";
          avisar(
            err.tipo === "sesion"
              ? SIN_SESION
              : err.tipo === "noExiste"
              ? "Este perfil ya no existe. Puede que alguien del equipo lo haya eliminado."
              : Almacen.modo === "nube"
              ? "No se guardaron los cambios. Revisa tu conexión a internet e intenta de nuevo."
              : "No se guardaron los cambios porque la memoria del navegador está llena. Quita la foto e intenta de nuevo."
          );
          errorGuardar.scrollIntoView({ block: "center" });
        });
    });
  }

  function leer(form) {
    const marcados = function (nombre) {
      return UI.marcados(form, nombre);
    };
    const digitos = function (texto) {
      return texto.replace(/\D/g, "");
    };
    const habilidades = marcados("habilidades");
    const ref = {
      nombre: form.refNombre.value.trim(),
      telefono: digitos(form.refTelefono.value),
      relacion: form.refRelacion.value,
    };
    return {
      nombre: form.nombre.value.trim().replace(/\s+/g, " "),
      telefono: digitos(form.telefono.value),
      documento: Documento.leer(form),
      edad: form.edad.value,
      departamento: form.departamento.value,
      distrito: form.distrito.value,
      municipio: Territorio.municipioDe(form.departamento.value, form.distrito.value),
      habilidades: habilidades,
      otraHabilidad: habilidades.indexOf("otra") !== -1 ? form.otraHabilidad.value.trim() : "",
      experiencia: form.experiencia.value,
      disponibilidad: marcados("disponibilidad"),
      transporte: marcados("transporte"),
      referencia: ref.nombre || ref.telefono || ref.relacion ? ref : null,
    };
  }

  function validar(d, t) {
    const r = d.referencia;
    const numero = "El número debe tener 8 dígitos y empezar con 2, 6 o 7.";
    return {
      nombre: d.nombre.indexOf(" ") === -1 ? "Escribe el nombre y el apellido." : "",
      telefono: UI.telefonoValido(d.telefono) ? "" : numero,
      // Los perfiles de antes no tienen documento: se pueden corregir sin él.
      documento: !d.documento.numero && !t.documento ? "" : Documento.validar(d.documento),
      edad: d.edad ? "" : "Elige el rango de edad.",
      departamento: d.departamento ? "" : "Elige el departamento.",
      distrito: !d.departamento || d.municipio ? "" : "Elige el distrito.",
      habilidades: !d.habilidades.length
        ? "Elige al menos un oficio."
        : d.habilidades.length > CONFIG.maximoOficios
        ? "Elige hasta " + CONFIG.maximoOficios + " oficios."
        : d.habilidades.indexOf("otra") !== -1 && !d.otraHabilidad
        ? "Escribe cuál es el otro oficio, o quita «Otro oficio»."
        : "",
      experiencia: d.experiencia ? "" : "Elige la experiencia.",
      disponibilidad: d.disponibilidad.length ? "" : "Elige al menos un horario.",
      transporte: d.transporte.length ? "" : "Elige al menos un medio de transporte.",
      refNombre: r && !r.nombre ? "Falta el nombre de la referencia." : "",
      refTelefono: !r || UI.telefonoValido(r.telefono)
        ? r && r.telefono === d.telefono ? "La referencia debe tener otro número." : ""
        : numero,
      refRelacion: r && !r.relacion ? "Elige la relación." : "",
    };
  }

  return { mostrar: mostrar };
})();
