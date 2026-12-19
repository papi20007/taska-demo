/*
  PANTALLA 5: SOLICITUD DE CONTACTO
  ---------------------------------
  La empresa o el hogar deja sus datos y la oferta. El administrador ve la
  solicitud en el panel y hace el contacto.
*/
var Pantallas = window.Pantallas || {};

Pantallas.solicitud = (function () {
  const esc = UI.esc;

  function hoy() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  function mostrar(app, id) {
    const t = Almacen.perfil(id);
    if (!t) {
      location.replace("#buscar");
      return;
    }
    const primerNombre = UI.primerNombre(t.nombre);

    app.innerHTML =
      '<div class="solicitud">' +
      '<a class="boton-volver" href="#perfil/' + t.id + '">' + icono("atras") + "Volver al perfil</a>" +
      '<div class="solicitud__para">' + UI.avatar(t, "chico") + "<span>Para <strong>" + esc(t.nombre) + "</strong></span></div>" +
      "<h1>Detalles de la oferta</h1>" +
      '<p class="ayuda">Con estos datos le presentaremos tu oferta a ' + esc(primerNombre) + ".</p>" +
      '<form class="formulario" novalidate>' +
      campo("empresa", "Tu nombre o el de tu empresa", '<input class="campo__control" type="text" name="empresa" autocomplete="name" maxlength="60">') +
      campo("telefonoEmpresa", "Teléfono de contacto",
        '<span class="campo__prefijo"><span aria-hidden="true">+503</span><input class="campo__control" type="tel" name="telefonoEmpresa" inputmode="numeric" autocomplete="tel-national" placeholder="2200-0000" maxlength="9"></span>') +
      campo("puesto", "Puesto o trabajo", '<input class="campo__control" type="text" name="puesto" maxlength="60" placeholder="Ejemplo: ayudante de cocina">') +
      '<div class="campo" id="campo-salario"><span class="campo__etiqueta" id="etiqueta-salario">Salario ofrecido</span>' +
      '<div class="campo__fila">' +
      '<span class="campo__prefijo"><span aria-hidden="true">$</span><input class="campo__control" type="text" name="salario" inputmode="decimal" aria-labelledby="etiqueta-salario" maxlength="8"></span>' +
      '<select class="campo__control" name="periodo" aria-label="Cada cuánto se paga"><option>al mes</option><option>a la quincena</option><option>por día</option></select>' +
      "</div>" + '<p class="campo__error" hidden></p></div>' +
      campo("fecha", "Fecha de inicio", '<input class="campo__control" type="date" name="fecha" min="' + hoy() + '">') +
      '<div class="barra-accion"><button class="boton boton--principal boton--ancho" type="submit">Enviar solicitud</button>' +
      '<p class="nota">Tus datos solo los ve el equipo de ' + esc(CONFIG.nombre) + ", para coordinar el contacto.</p></div>" +
      "</form></div>";

    const form = app.querySelector("form");

    form.addEventListener("input", function (e) {
      if (e.target.type === "tel") {
        const n = e.target.value.replace(/\D/g, "").slice(0, 8);
        e.target.value = n.length > 4 ? n.slice(0, 4) + "-" + n.slice(4) : n;
      }
      const caja = e.target.closest(".campo");
      if (caja) ponerError(caja, "");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const datos = {
        empresa: form.empresa.value.trim(),
        telefonoEmpresa: form.telefonoEmpresa.value.replace(/\D/g, ""),
        puesto: form.puesto.value.trim(),
        salario: form.salario.value.replace(",", ".").replace(/[^\d.]/g, ""),
        periodo: form.periodo.value,
        fecha: form.fecha.value,
      };

      const errores = {
        empresa: datos.empresa ? "" : "Escribe tu nombre o el de tu empresa.",
        telefonoEmpresa: !datos.telefonoEmpresa
          ? "Escribe un número de contacto."
          : !/^[267]\d{7}$/.test(datos.telefonoEmpresa)
          ? "El número debe tener 8 dígitos y empezar con 2, 6 o 7."
          : "",
        puesto: datos.puesto ? "" : "Describe el trabajo. Por ejemplo: ayudante de cocina.",
        salario: !datos.salario || !(Number(datos.salario) > 0)
          ? "Escribe el monto, solo el número. Por ejemplo: 400."
          : "",
        fecha: !datos.fecha ? "Elige la fecha de inicio." : datos.fecha < hoy() ? "Esa fecha ya pasó. Elige hoy o una fecha posterior." : "",
      };

      let primero = null;
      Object.keys(errores).forEach(function (nombre) {
        const caja = nombre === "salario" ? form.querySelector("#campo-salario") : form[nombre].closest(".campo");
        ponerError(caja, errores[nombre]);
        if (errores[nombre] && !primero) primero = form[nombre];
      });
      if (primero) {
        primero.focus();
        return;
      }

      datos.trabajadorId = t.id;
      const boton = form.querySelector('button[type="submit"]');
      if (boton.disabled) return; // ya se está enviando
      boton.disabled = true;
      boton.textContent = "Enviando…";
      ponerError(form.querySelector(".barra-accion"), "");
      Almacen.agregarSolicitud(datos)
        .then(function (s) {
          confirmar(app, t, s);
        })
        .catch(function () {
          boton.disabled = false;
          boton.textContent = "Enviar solicitud";
          ponerError(
            form.querySelector(".barra-accion"),
            Almacen.modo === "nube"
              ? "No pudimos enviar la solicitud. Revisa tu conexión a internet e intenta de nuevo con «Enviar solicitud»."
              : "No pudimos guardar la solicitud. Intenta de nuevo con «Enviar solicitud»."
          );
        });
    });
  }

  // La etiqueta va unida al campo con "for" e "id"; el error queda fuera de la etiqueta.
  function campo(nombre, etiqueta, control) {
    const id = "f-" + nombre;
    return (
      '<div class="campo"><label class="campo__etiqueta" for="' + id + '">' + etiqueta + "</label>" +
      control.replace('name="' + nombre + '"', 'id="' + id + '" name="' + nombre + '"') +
      '<p class="campo__error" hidden></p></div>'
    );
  }

  function ponerError(caja, mensaje) {
    let error = caja.querySelector(".campo__error");
    if (!error) {
      error = document.createElement("p");
      error.className = "campo__error";
      caja.appendChild(error);
    }
    const id = "error-" + Math.random().toString(36).slice(2, 8);
    error.id = error.id || id;
    error.innerHTML = mensaje ? icono("alerta") + "<span>" + esc(mensaje) + "</span>" : "";
    error.hidden = !mensaje;
    caja.querySelectorAll(".campo__control").forEach(function (c) {
      if (mensaje) {
        c.setAttribute("aria-invalid", "true");
        c.setAttribute("aria-describedby", error.id);
      } else {
        c.removeAttribute("aria-invalid");
        c.removeAttribute("aria-describedby");
      }
    });
  }

  function confirmar(app, t, s) {
    const primerNombre = UI.primerNombre(t.nombre);
    app.innerHTML =
      '<div class="solicitud solicitud--lista">' +
      '<p class="listo__marca"><svg class="listo__check" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>Solicitud enviada</p>' +
      "<h1>Recibimos tu solicitud para " + esc(primerNombre) + "</h1>" +
      '<div class="resumen">' +
      "<dl>" +
      "<dt>Quién contrata</dt><dd>" + esc(s.empresa) + "</dd>" +
      "<dt>Puesto</dt><dd>" + esc(s.puesto) + "</dd>" +
      "<dt>Salario</dt><dd>$" + esc(s.salario) + " " + esc(s.periodo) + "</dd>" +
      "<dt>Desde</dt><dd>" + esc(UI.fecha(s.fecha)) + "</dd>" +
      "</dl></div>" +
      '<div class="siguiente"><h2>Próximos pasos</h2><ul>' +
      "<li>Presentaremos tu oferta a " + esc(primerNombre) + ".</li>" +
      "<li>Si acepta, te llamaremos al " + esc(UI.telefono(s.telefonoEmpresa)) + " para coordinar el contacto.</li>" +
      "</ul></div>" +
      '<div class="barra-accion"><a class="boton boton--principal boton--ancho" href="#buscar">Ver más perfiles</a></div>' +
      "</div>";
    window.scrollTo(0, 0);
    const h1 = app.querySelector("h1");
    h1.tabIndex = -1;
    h1.focus();
  }

  return { mostrar: mostrar };
})();
