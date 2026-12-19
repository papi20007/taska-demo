/*
  PANTALLA 6: PANEL DEL ADMINISTRADOR
  -----------------------------------
  OJO: no tiene contraseña. Es solo para el demo (ver README).
  Aquí sí se ven los teléfonos, porque el administrador hace las llamadas.
*/
var Pantallas = window.Pantallas || {};

Pantallas.panel = (function () {
  const esc = UI.esc;
  let pestana = "registros";

  function registros() {
    const todos = Almacen.trabajadores().slice().sort(function (a, b) {
      return b.creado.localeCompare(a.creado);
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
      '<div class="panel__lista">' + resto.map(filaRegistro).join("") + "</div>"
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
      "<dt>Lugar</dt><dd>" + esc([t.distrito, t.municipio, t.departamento].filter(Boolean).join(" · ") || t.zona || "Sin dato") + "</dd>" +
      "<dt>Edad</dt><dd>" + esc(UI.textoDe(CONFIG.edades, t.edad) || "Sin dato") + "</dd>" +
      "<dt>Oficios</dt><dd>" + esc(UI.nombresHabilidades(t).join(", ")) + "</dd>" +
      "<dt>Transporte</dt><dd>" + esc(UI.transporteTexto(t) || "Sin dato") + "</dd>" +
      (r ? "<dt>Referencia</dt><dd>" + esc(r.nombre) + " · " + esc(UI.telefono(r.telefono)) + " · " + esc(r.relacion) + "</dd>" : "") +
      "</dl>" +
      '<div class="fila__accion">' + accion + "</div>" +
      "</article>"
    );
  }

  function solicitudes() {
    const lista = Almacen.solicitudes();
    if (!lista.length) return '<p class="ayuda">Todavía no hay solicitudes.</p>';
    return '<div class="panel__lista">' + lista.map(filaSolicitud).join("") + "</div>";
  }

  function filaSolicitud(s) {
    const t = Almacen.trabajador(s.trabajadorId) || { nombre: "(perfil borrado)", telefono: "" };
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
      "<dt>Tel. trabajador</dt><dd>" + esc(UI.telefono(t.telefono)) + "</dd>" +
      "</dl>" +
      '<fieldset class="segmentos"><legend>Estado</legend>' + estados + "</fieldset>" +
      "</article>"
    );
  }

  /*
    CÓDIGO DEL EQUIPO
    Antes de ver el panel se pide el código de CONFIG.codigoPanel.
    Es solo una puerta para que nadie entre por casualidad: el código está en
    el código de la página, así que NO protege datos reales (ver README).
  */
  function pedirCodigo(app) {
    app.innerHTML =
      '<div class="panel panel--codigo">' +
      "<h1>Panel del equipo</h1>" +
      '<p class="ayuda">Escribe el código del equipo para entrar.</p>' +
      '<form class="formulario" novalidate>' +
      '<div class="campo"><label class="campo__etiqueta" for="f-codigo">Código del equipo</label>' +
      '<input class="campo__control" id="f-codigo" name="codigo" type="password" autocomplete="off" maxlength="30">' +
      '<p class="campo__error" id="error-codigo" hidden></p></div>' +
      '<button class="boton boton--principal boton--ancho" type="submit">Entrar</button>' +
      "</form></div>";

    const form = app.querySelector("form");
    const entrada = form.querySelector("input");
    const error = form.querySelector(".campo__error");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (entrada.value.trim() === CONFIG.codigoPanel) {
        sessionStorage.setItem("panelAbierto", "1");
        mostrar(app);
        return;
      }
      error.textContent = entrada.value.trim()
        ? "Ese código no es correcto. Revisa que esté bien escrito."
        : "Escribe el código del equipo.";
      error.hidden = false;
      entrada.setAttribute("aria-invalid", "true");
      entrada.setAttribute("aria-describedby", "error-codigo");
      entrada.focus();
    });
  }

  function mostrar(app) {
    if (sessionStorage.getItem("panelAbierto") !== "1") {
      pedirCodigo(app);
      return;
    }
    const nuevas = Almacen.solicitudes().filter(function (s) {
      return s.estado === "nueva";
    }).length;
    const pendientes = Almacen.trabajadores().filter(function (t) {
      return t.referencia && !t.referenciaConfirmada;
    }).length;

    app.innerHTML =
      '<div class="panel">' +
      "<h1>Panel del equipo</h1>" +
      '<p class="aviso">' + icono("alerta") + "<span>Este panel tiene solo un código sencillo porque es un demo. No lo uses con datos de personas reales hasta tener un servidor con cuentas para el equipo.</span></p>" +
      '<div class="pestanas" role="tablist">' +
      boton("registros", "Registros", pendientes) +
      boton("solicitudes", "Solicitudes", nuevas) +
      "</div>" +
      '<div class="panel__contenido" role="tabpanel" id="contenido-panel">' +
      (pestana === "registros" ? registros() : solicitudes()) +
      "</div></div>";

    app.querySelectorAll("[data-pestana]").forEach(function (b) {
      b.addEventListener("click", function () {
        pestana = b.dataset.pestana;
        mostrar(app);
        app.querySelector('[data-pestana="' + pestana + '"]').focus();
      });
    });

    const contenido = app.querySelector(".panel__contenido");
    contenido.addEventListener("click", function (e) {
      const confirmar = e.target.closest("[data-confirmar]");
      const quitar = e.target.closest("[data-quitar]");
      if (!confirmar && !quitar) return;
      const id = (confirmar || quitar).dataset.confirmar || (confirmar || quitar).dataset.quitar;
      Almacen.marcarReferencia(id, !!confirmar);
      mostrar(app);
      // Dejar el foco en la misma persona después de redibujar
      const destino = app.querySelector('[data-quitar="' + id + '"], [data-confirmar="' + id + '"]');
      if (destino) destino.focus();
      // La insignia recién puesta aparece con una animación corta
      if (confirmar) {
        const fila = destino && destino.closest(".fila");
        const nueva = fila && fila.querySelector(".insignia");
        if (nueva) nueva.classList.add("insignia--nueva");
      }
    });
    contenido.addEventListener("change", function (e) {
      if (e.target.dataset.solicitud) {
        Almacen.cambiarEstado(e.target.dataset.solicitud, e.target.value);
        e.target.closest(".fila").className = "fila fila--" + e.target.value;
      }
    });
  }

  function boton(id, texto, cuenta) {
    return (
      '<button type="button" role="tab" class="pestana" data-pestana="' + id + '" aria-selected="' + (pestana === id) + '" aria-controls="contenido-panel">' +
      texto + (cuenta ? ' <span class="pestana__cuenta">' + cuenta + "</span>" : "") +
      "</button>"
    );
  }

  return { mostrar: mostrar };
})();
