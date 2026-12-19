/*
  PANTALLA 2: REGISTRO DE LA PERSONA TRABAJADORA
  ----------------------------------------------
  Una pregunta por pantalla. Cada paso tiene su propia dirección
  (#registro/1, #registro/2...) para que el botón "atrás" del celular funcione.
  Lo que la persona va escribiendo se guarda en un borrador.
*/
var Pantallas = window.Pantallas || {};

Pantallas.registro = (function () {
  const esc = UI.esc;

  // Una opción tocable (radio = una sola, checkbox = varias).
  function opcion(tipo, nombre, id, texto, marcada, iconoNombre) {
    return (
      '<label class="opcion-toque">' +
      '<input type="' + tipo + '" name="' + nombre + '" value="' + esc(id) + '"' + (marcada ? " checked" : "") + ">" +
      '<span class="opcion-toque__caja">' +
      (iconoNombre ? icono(iconoNombre, "opcion-toque__icono") : "") +
      '<span class="opcion-toque__texto">' + esc(texto) + "</span>" +
      '<span class="opcion-toque__marca">' + icono("check") + "</span>" +
      "</span></label>"
    );
  }

  function opciones(tipo, nombre, lista, elegidas, modo) {
    return (
      '<div class="opciones' + (modo ? " opciones--" + modo : "") + '">' +
      lista
        .map(function (item) {
          const id = typeof item === "string" ? item : item.id;
          const texto = typeof item === "string" ? item : item.texto;
          return opcion(tipo, nombre, id, texto, elegidas.indexOf(id) !== -1, modo === "iconos" || modo === "oficios" ? item.icono : null);
        })
        .join("") +
      "</div>"
    );
  }

  function marcados(form, nombre) {
    return Array.prototype.map.call(form.querySelectorAll('input[name="' + nombre + '"]:checked'), function (i) {
      return i.value;
    });
  }

  function soloNumeros(texto) {
    return String(texto || "").replace(/\D/g, "");
  }

  function telefonoValido(numero) {
    return /^[267]\d{7}$/.test(numero);
  }

  /*
    Cada paso tiene:
    - titulo y ayuda: lo que ve la persona
    - campos(b): el HTML de los campos, usando el borrador "b"
    - leer(form, b): copia lo escrito al borrador
    - validar(b): devuelve un mensaje de error, o "" si todo está bien
    - boton(b): el texto del botón principal (opcional)
  */
  const pasos = [
    {
      titulo: "¿Cómo te llamas?",
      ayuda: "Escribe tu nombre y apellido, como quieres que lo vean las empresas y hogares.",
      campos: function (b) {
        return (
          '<label class="campo"><span class="campo__etiqueta">Nombre y apellido</span>' +
          '<input class="campo__control" type="text" name="nombre" autocomplete="name" autocapitalize="words" enterkeyhint="next" value="' + esc(b.nombre) + '" maxlength="60"></label>'
        );
      },
      leer: function (form, b) {
        b.nombre = form.nombre.value.trim().replace(/\s+/g, " ");
      },
      validar: function (b) {
        if (!b.nombre) return "Escribe tu nombre para continuar.";
        if (b.nombre.length < 3) return "El nombre parece muy corto. Escríbelo completo, por ejemplo: Ana López.";
        if (b.nombre.indexOf(" ") === -1) return "Agrega también tu apellido, por ejemplo: Ana López.";
        return "";
      },
    },
    {
      titulo: "¿Quieres agregar una foto?",
      ayuda: "Es opcional. Una foto de tu cara, con buena luz, da más confianza.",
      opcional: true,
      campos: function (b) {
        return (
          '<div class="foto">' +
          '<div class="foto__vista">' +
          (b.foto ? '<img src="' + esc(b.foto) + '" alt="Tu foto">' : icono("persona", "foto__vacia")) +
          "</div>" +
          '<label class="boton boton--secundario foto__boton">' + icono("camara") +
          (b.foto ? "Cambiar foto" : "Tomar o elegir foto") +
          '<input class="oculto" type="file" name="foto" accept="image/*"></label>' +
          (b.foto ? '<button type="button" class="boton-texto" data-accion="quitar-foto">Quitar foto</button>' : "") +
          "</div>"
        );
      },
      leer: function () {},
      validar: function () {
        return "";
      },
      boton: function (b) {
        return b.foto ? "Continuar" : "Continuar sin foto";
      },
    },
    {
      titulo: "¿En qué departamento vives?",
      ayuda: "Así te encuentran las empresas y hogares cercanos. En el siguiente paso eliges tu distrito.",
      campos: function (b) {
        const nombres = CONFIG.departamentos.map(function (d) {
          return d.nombre;
        });
        return opciones("radio", "departamento", nombres, b.departamento ? [b.departamento] : []);
      },
      leer: function (form, b) {
        const elegido = marcados(form, "departamento")[0] || "";
        // Si cambia el departamento, el distrito elegido antes ya no sirve.
        if (elegido !== b.departamento) {
          b.distrito = "";
          b.municipio = "";
        }
        b.departamento = elegido;
      },
      validar: function (b) {
        return Territorio.departamento(b.departamento) ? "" : "Elige el departamento donde vives.";
      },
    },
    {
      titulo: "¿En qué distrito vives?",
      ayuda: function (b) {
        return "Los distritos de " + b.departamento + ", ordenados por municipio. Tu distrito tiene el nombre que antes tenía tu municipio.";
      },
      campos: function (b) {
        const d = Territorio.departamento(b.departamento);
        if (!d) return "";
        const elegidos = b.distrito ? [b.distrito] : [];
        return d.municipios
          .map(function (m) {
            return (
              '<fieldset class="grupo-lugar">' +
              '<legend class="grupo-lugar__titulo">Municipio ' + esc(m.nombre) + "</legend>" +
              opciones("radio", "distrito", m.distritos, elegidos) +
              "</fieldset>"
            );
          })
          .join("");
      },
      leer: function (form, b) {
        b.distrito = marcados(form, "distrito")[0] || "";
        b.municipio = Territorio.municipioDe(b.departamento, b.distrito);
      },
      validar: function (b) {
        return b.distrito && Territorio.municipioDe(b.departamento, b.distrito) ? "" : "Elige el distrito donde vives. Si no lo ves, regresa y revisa el departamento.";
      },
    },
    {
      titulo: "¿Qué edad tienes?",
      ayuda: "Elige tu rango de edad. Para registrarte necesitas tener 18 años o más.",
      campos: function (b) {
        return opciones("radio", "edad", CONFIG.edades, b.edad ? [b.edad] : [], "lista");
      },
      leer: function (form, b) {
        b.edad = marcados(form, "edad")[0] || "";
      },
      validar: function (b) {
        return UI.textoDe(CONFIG.edades, b.edad) ? "" : "Elige tu rango de edad para continuar.";
      },
    },
    {
      titulo: "¿Qué oficios sabes hacer?",
      ayuda: "Elige todos los que ya hayas hecho. Están en orden alfabético.",
      campos: function (b) {
        const elegidas = b.habilidades || [];
        return (
          opciones("checkbox", "habilidades", UI.oficiosOrdenados(), elegidas, "oficios") +
          '<label class="campo campo--otra"' + (elegidas.indexOf("otra") === -1 ? " hidden" : "") + '>' +
          '<span class="campo__etiqueta">¿Qué otro oficio sabes hacer?</span>' +
          '<input class="campo__control" type="text" name="otraHabilidad" maxlength="40" value="' + esc(b.otraHabilidad) + '"></label>'
        );
      },
      leer: function (form, b) {
        b.habilidades = marcados(form, "habilidades");
        b.otraHabilidad = b.habilidades.indexOf("otra") !== -1 ? form.otraHabilidad.value.trim() : "";
      },
      validar: function (b) {
        if (!b.habilidades || !b.habilidades.length) return "Elige al menos un oficio para continuar.";
        if (b.habilidades.indexOf("otra") !== -1 && !b.otraHabilidad) return "Escribe qué otro oficio sabes hacer, o quita «Otro oficio».";
        return "";
      },
    },
    {
      titulo: "¿Cuánta experiencia tienes?",
      ayuda: "Cuenta trabajos formales, por tu cuenta o en casas particulares.",
      campos: function (b) {
        return opciones("radio", "experiencia", CONFIG.experiencia, b.experiencia ? [b.experiencia] : [], "lista");
      },
      leer: function (form, b) {
        b.experiencia = marcados(form, "experiencia")[0] || "";
      },
      validar: function (b) {
        return b.experiencia ? "" : "Elige la opción que mejor describe tu experiencia.";
      },
    },
    {
      titulo: "¿Cuándo puedes trabajar?",
      ayuda: "Puedes elegir más de una opción.",
      campos: function (b) {
        return opciones("checkbox", "disponibilidad", CONFIG.disponibilidad, b.disponibilidad || [], "lista");
      },
      leer: function (form, b) {
        b.disponibilidad = marcados(form, "disponibilidad");
      },
      validar: function (b) {
        return b.disponibilidad && b.disponibilidad.length ? "" : "Elige al menos un horario para continuar.";
      },
    },
    {
      titulo: "¿Cómo te mueves al trabajo?",
      ayuda: "Elige todos los que usas. A quien te contrata le ayuda saber si cuentas con transporte propio.",
      campos: function (b) {
        return opciones("checkbox", "transporte", CONFIG.transporte, b.transporte || [], "iconos");
      },
      leer: function (form, b) {
        b.transporte = marcados(form, "transporte");
      },
      validar: function (b) {
        return b.transporte && b.transporte.length ? "" : "Elige al menos un medio de transporte para continuar.";
      },
    },
    {
      titulo: "¿A qué número te llamamos?",
      ayuda: "Las empresas y hogares no ven tu número. Te llamamos cuando alguien se interese en tu perfil.",
      campos: function (b) {
        return (
          '<label class="campo"><span class="campo__etiqueta">Número de celular</span>' +
          '<span class="campo__prefijo"><span aria-hidden="true">+503</span>' +
          '<input class="campo__control" type="tel" name="telefono" inputmode="numeric" autocomplete="tel-national" enterkeyhint="next" placeholder="7000-0000" maxlength="9" value="' + esc(UI.telefono(b.telefono)) + '"></span></label>'
        );
      },
      leer: function (form, b) {
        b.telefono = soloNumeros(form.telefono.value);
      },
      validar: function (b) {
        if (!b.telefono) return "Escribe tu número para que podamos llamarte.";
        if (b.telefono.length !== 8) return "El número debe tener 8 dígitos. Escribiste " + b.telefono.length + ".";
        if (!telefonoValido(b.telefono)) return "Revisa el número: debe empezar con 2, 6 o 7.";
        return "";
      },
    },
    {
      titulo: "¿Quién puede dar referencias de tu trabajo?",
      ayuda: "Es opcional, pero te da más oportunidades. Puede ser un empleador anterior o un cliente. Lo llamaremos para confirmar.",
      opcional: true,
      campos: function (b) {
        const r = b.referencia || {};
        return (
          '<label class="campo"><span class="campo__etiqueta">Nombre de la persona</span>' +
          '<input class="campo__control" type="text" name="refNombre" autocapitalize="words" maxlength="60" value="' + esc(r.nombre) + '"></label>' +
          '<label class="campo"><span class="campo__etiqueta">Número de celular de esa persona</span>' +
          '<span class="campo__prefijo"><span aria-hidden="true">+503</span>' +
          '<input class="campo__control" type="tel" name="refTelefono" inputmode="numeric" placeholder="7000-0000" maxlength="9" value="' + esc(UI.telefono(r.telefono)) + '"></span></label>' +
          '<label class="campo"><span class="campo__etiqueta">Relación contigo</span>' +
          '<select class="campo__control" name="refRelacion">' +
          '<option value="">Elige una opción</option>' +
          CONFIG.relacionReferencia
            .map(function (x) {
              return '<option' + (r.relacion === x ? " selected" : "") + ">" + esc(x) + "</option>";
            })
            .join("") +
          "</select></label>"
        );
      },
      leer: function (form, b) {
        const r = {
          nombre: form.refNombre.value.trim(),
          telefono: soloNumeros(form.refTelefono.value),
          relacion: form.refRelacion.value,
        };
        b.referencia = r.nombre || r.telefono || r.relacion ? r : null;
      },
      validar: function (b) {
        const r = b.referencia;
        if (!r) return "";
        const fin = " Si prefieres no agregar una referencia, deja todos los campos vacíos.";
        if (!r.nombre) return "Falta el nombre de tu referencia." + fin;
        if (!r.telefono) return "Falta el número de tu referencia." + fin;
        if (r.telefono.length !== 8 || !telefonoValido(r.telefono)) return "Revisa el número de tu referencia: debe tener 8 dígitos y empezar con 2, 6 o 7.";
        if (r.telefono === b.telefono) return "La referencia debe ser otra persona, con otro número.";
        if (!r.relacion) return "Elige la relación entre tú y tu referencia.";
        return "";
      },
      boton: function (b) {
        return b.referencia ? "Continuar" : "Continuar sin referencia";
      },
    },
    {
      titulo: "Para terminar",
      ayuda: "Marca la casilla para guardar tu perfil.",
      campos: function (b) {
        return (
          '<label class="casilla"><input type="checkbox" name="autoriza"' + (b.autoriza ? " checked" : "") + ">" +
          '<span class="casilla__caja">' + icono("check") + "</span>" +
          "<span>Acepto que " + esc(CONFIG.nombre) + " guarde mis datos y muestre mi perfil a empresas y hogares que buscan personal. Mi número de teléfono no se muestra.</span></label>" +
          '<p class="nota">Tus datos solo los usa el equipo de ' + esc(CONFIG.nombre) + " para conectarte con trabajo. Si algún día quieres que borremos tu perfil, pídelo cuando te llamemos.</p>"
        );
      },
      leer: function (form, b) {
        b.autoriza = form.autoriza.checked;
      },
      validar: function (b) {
        if (!b.autoriza) return "Marca la casilla para que podamos mostrar tu perfil a empresas y hogares.";
        return "";
      },
      boton: function () {
        return "Guardar mi perfil";
      },
    },
  ];

  const TOTAL = pasos.length;

  function mostrar(app, param) {
    if (param === "listo") return mostrarListo(app);

    let n = parseInt(param, 10);
    if (!(n >= 1 && n <= TOTAL)) n = 1;
    const b = Almacen.borrador();

    // Si alguien entra a un paso sin haber llenado los anteriores, lo regresamos.
    for (let i = 0; i < n - 1; i++) {
      if (pasos[i].validar(b)) {
        location.replace("#registro/" + (i + 1));
        return;
      }
    }

    const paso = pasos[n - 1];
    const antes = Math.round(((n - 2) / TOTAL) * 100);
    const ahora = Math.round(((n - 1) / TOTAL) * 100);
    const anterior = n === 1 ? "#inicio" : "#registro/" + (n - 1);

    app.innerHTML =
      '<div class="registro">' +
      '<div class="registro__barra">' +
      '<a class="boton-volver" href="' + anterior + '">' + icono("atras") + "Regresar</a>" +
      '<span class="registro__paso">Paso ' + n + " de " + TOTAL + "</span>" +
      "</div>" +
      '<div class="progreso" aria-hidden="true"><span style="width:' + Math.max(0, antes) + '%"></span></div>' +
      '<form class="registro__form" novalidate>' +
      "<h1>" + esc(paso.titulo) + "</h1>" +
      '<p class="ayuda" id="ayuda">' + esc(typeof paso.ayuda === "function" ? paso.ayuda(b) : paso.ayuda) + "</p>" +
      '<div class="registro__campos">' + paso.campos(b) + "</div>" +
      '<p class="error" id="error" role="alert" hidden></p>' +
      '<div class="barra-accion"><button class="boton boton--principal boton--ancho" type="submit">' +
      esc(paso.boton ? paso.boton(b) : "Continuar") + "</button></div>" +
      "</form></div>";

    // La barra de progreso avanza desde el paso anterior hasta este.
    const barra = app.querySelector(".progreso span");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        barra.style.width = ahora + "%";
      });
    });

    const form = app.querySelector("form");
    const boton = form.querySelector('button[type="submit"]');
    const error = form.querySelector("#error");

    function mostrarError(mensaje) {
      error.innerHTML = icono("alerta") + "<span>" + esc(mensaje) + "</span>";
      error.hidden = false;
      // Reinicia la pequeña sacudida para que se note aunque el error ya estuviera.
      error.classList.remove("error--sacudir");
      void error.offsetWidth;
      error.classList.add("error--sacudir");
      // Marcar en rojo el primer campo vacío; si ninguno está vacío, todos.
      const visibles = Array.prototype.filter.call(form.querySelectorAll(".campo__control"), function (c) {
        return !c.closest("[hidden]");
      });
      const vacio = visibles.find(function (c) {
        return !c.value.trim();
      });
      const marcar = vacio ? [vacio] : visibles;
      marcar.forEach(function (c) {
        c.setAttribute("aria-invalid", "true");
        c.setAttribute("aria-describedby", "error");
      });
      if (marcar[0]) marcar[0].focus({ preventScroll: true });
      // Que el mensaje no quede tapado por el botón de abajo
      error.scrollIntoView({ block: "center" });
    }

    function limpiarError() {
      error.hidden = true;
      form.querySelectorAll("[aria-invalid]").forEach(function (c) {
        c.removeAttribute("aria-invalid");
      });
    }

    // Al escribir o tocar algo: guardar borrador, quitar error, actualizar botón.
    form.addEventListener("input", function (e) {
      // Formato del teléfono mientras se escribe: 7000-0000
      if (e.target.type === "tel") {
        const d = soloNumeros(e.target.value).slice(0, 8);
        e.target.value = d.length > 4 ? d.slice(0, 4) + "-" + d.slice(4) : d;
      }
      if (e.target.type === "file") return;
      paso.leer(form, b);
      Almacen.guardarBorrador(b);
      limpiarError();
      if (paso.boton) boton.textContent = paso.boton(b);
      // Mostrar el campo "Otro oficio" solo si está marcado
      const otra = form.querySelector(".campo--otra");
      if (otra) {
        const antesOculto = otra.hidden;
        otra.hidden = (b.habilidades || []).indexOf("otra") === -1;
        if (antesOculto && !otra.hidden) otra.querySelector("input").focus();
      }
    });

    // Foto: la achicamos antes de guardarla para que ocupe poco espacio.
    const archivo = form.querySelector('input[type="file"]');
    if (archivo) {
      archivo.addEventListener("change", function () {
        const f = archivo.files[0];
        if (!f) return;
        if (!/^image\//.test(f.type)) return mostrarError("Ese archivo no es una foto. Elige una imagen.");
        achicarFoto(f, function (dataUrl) {
          if (!dataUrl) return mostrarError("No pudimos abrir esa foto. Prueba con otra o continúa sin foto.");
          b.foto = dataUrl;
          Almacen.guardarBorrador(b);
          mostrar(app, String(n));
        });
      });
    }
    const quitar = form.querySelector('[data-accion="quitar-foto"]');
    if (quitar) {
      quitar.addEventListener("click", function () {
        b.foto = null;
        Almacen.guardarBorrador(b);
        mostrar(app, String(n));
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      paso.leer(form, b);
      const mensaje = paso.validar(b);
      if (mensaje) return mostrarError(mensaje);
      Almacen.guardarBorrador(b);
      if (n < TOTAL) {
        location.hash = "#registro/" + (n + 1);
      } else {
        terminar(b, mostrarError, boton);
      }
    });
  }

  function terminar(b, mostrarError, boton) {
    if (boton.disabled) return; // ya se está guardando
    const textoBoton = boton.textContent;
    boton.disabled = true;
    boton.textContent = "Guardando…";
    Almacen.agregarTrabajador({
      nombre: b.nombre,
      foto: b.foto || null,
      departamento: b.departamento,
      municipio: b.municipio,
      distrito: b.distrito,
      edad: b.edad,
      habilidades: b.habilidades,
      otraHabilidad: b.otraHabilidad || "",
      experiencia: b.experiencia,
      disponibilidad: b.disponibilidad,
      transporte: b.transporte,
      telefono: b.telefono,
      referencia: b.referencia || null,
      mayorEdad: true,
      autoriza: true,
      ejemplo: false,
    })
      .then(function (nuevo) {
        Almacen.recordarUltimo(nuevo);
        Almacen.borrarBorrador();
        location.replace("#registro/listo");
      })
      .catch(function () {
        boton.disabled = false;
        boton.textContent = textoBoton;
        mostrarError(
          Almacen.modo === "nube"
            ? "No pudimos guardar tu perfil. Revisa tu conexión a internet e intenta de nuevo con «Guardar mi perfil»."
            : "No pudimos guardar tu perfil en este teléfono. Quita la foto e intenta de nuevo con «Guardar mi perfil»."
        );
      });
  }

  function mostrarListo(app) {
    const t = Almacen.ultimoRegistro();
    if (!t) {
      location.replace("#registro/1");
      return;
    }
    app.innerHTML =
      '<div class="registro registro--listo">' +
      '<p class="listo__marca"><svg class="listo__check" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>Perfil guardado</p>' +
      "<h1>Listo, " + esc(UI.primerNombre(t.nombre)) + ". Así verán tu perfil las empresas y hogares.</h1>" +
      UI.tarjeta(t) +
      '<div class="siguiente">' +
      "<h2>Próximos pasos</h2>" +
      "<ul>" +
      (t.referencia
        ? "<li>Llamaremos a " + esc(t.referencia.nombre) + " para confirmar tu referencia.</li>"
        : "<li>Si quieres agregar una referencia, puedes decírnoslo cuando te llamemos.</li>") +
      "<li>Cuando alguien se interese en tu perfil, te llamaremos al " + esc(UI.telefono(t.telefono)) + ".</li>" +
      "</ul></div>" +
      '<div class="barra-accion"><a class="boton boton--principal boton--ancho" href="#inicio">Volver al inicio</a></div>' +
      "</div>";
  }

  // Reduce la foto a 240 px para que no llene la memoria del navegador.
  function achicarFoto(archivo, listo) {
    const lector = new FileReader();
    lector.onload = function () {
      const img = new Image();
      img.onload = function () {
        const lado = 240;
        const recorte = Math.min(img.width, img.height);
        const canvas = document.createElement("canvas");
        canvas.width = lado;
        canvas.height = lado;
        canvas
          .getContext("2d")
          .drawImage(img, (img.width - recorte) / 2, (img.height - recorte) / 2, recorte, recorte, 0, 0, lado, lado);
        listo(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = function () {
        listo(null);
      };
      img.src = lector.result;
    };
    lector.onerror = function () {
      listo(null);
    };
    lector.readAsDataURL(archivo);
  }

  // total: cuántos pasos tiene el registro (la portada lo usa en sus textos).
  return { mostrar: mostrar, total: TOTAL };
})();
