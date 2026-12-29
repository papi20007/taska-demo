/*
  PANTALLA 3: BÚSQUEDA PARA EMPRESAS
  ----------------------------------
  Filtros: oficio (botones en orden alfabético), departamento, distrito, horario y transporte.
  #buscar/cocina abre la búsqueda con el oficio "cocina" ya elegido.
  Los filtros se recuerdan mientras la pestaña esté abierta.
*/
var Pantallas = window.Pantallas || {};

Pantallas.buscar = (function () {
  const esc = UI.esc;
  const CLAVE_FILTROS = "filtrosBusqueda";
  const VACIOS = { habilidad: "", departamento: "", distrito: "", disponibilidad: "", transporte: "", soloConfirmadas: false };

  function leerFiltros() {
    try {
      return Object.assign({}, VACIOS, JSON.parse(sessionStorage.getItem(CLAVE_FILTROS)) || {});
    } catch (e) {
      return Object.assign({}, VACIOS);
    }
  }

  function select(nombre, etiqueta, contenido) {
    return (
      '<label class="campo campo--filtro"><span class="campo__etiqueta">' + etiqueta + "</span>" +
      '<select class="campo__control" name="' + nombre + '">' + contenido + "</select></label>"
    );
  }

  function opcionesDe(lista, valor, primera) {
    return (
      '<option value="">' + primera + "</option>" +
      lista
        .map(function (item) {
          const id = typeof item === "string" ? item : item.id;
          const texto = typeof item === "string" ? item : item.texto;
          return '<option value="' + esc(id) + '"' + (valor === id ? " selected" : "") + ">" + esc(texto) + "</option>";
        })
        .join("")
    );
  }

  function opcionesDistrito(departamento, valor) {
    if (!departamento) return '<option value="">Elige un departamento</option>';
    return opcionesDe(Territorio.distritos(departamento), valor, "Todos");
  }

  function opcionesTransporte(valor) {
    return (
      '<option value="">Cualquiera</option>' +
      '<option value="propio"' + (valor === "propio" ? " selected" : "") + ">Con transporte propio</option>" +
      CONFIG.transporte
        .map(function (x) {
          return '<option value="' + x.id + '"' + (valor === x.id ? " selected" : "") + ">" + esc(x.texto) + "</option>";
        })
        .join("")
    );
  }

  // Los oficios como botones, en orden alfabético, con su buscador (ver js/oficios.js).
  function chipsOficio(valor) {
    const chip = function (id, texto, iconoNombre) {
      return (
        '<label class="filtro-oficio"' + (id ? ' data-oficio="' + id + '"' : "") + ">" +
        '<input type="radio" name="habilidad" value="' + id + '"' + (valor === id ? " checked" : "") + ">" +
        "<span>" + (iconoNombre ? icono(iconoNombre) : "") + esc(texto) + "</span></label>"
      );
    };
    return (
      '<fieldset class="filtros-oficio" data-oficios><legend class="filtros__leyenda">Oficio</legend>' +
      Oficios.buscador("Ejemplo: plomero") +
      Oficios.sinResultados("No encontramos ese oficio. Prueba con otra palabra.") +
      '<div class="filtros-oficio__fila">' +
      chip("", "Todos") +
      UI.oficiosOrdenados()
        .filter(function (h) {
          return h.id !== "otra";
        })
        .map(function (h) {
          return chip(h.id, h.texto, h.icono);
        })
        .join("") +
      "</div>" + Oficios.verTodos() + "</fieldset>"
    );
  }

  function filtrar(f) {
    return Almacen.perfiles()
      .filter(function (t) {
        const transporte = t.transporte || [];
        if (f.habilidad && (t.habilidades || []).indexOf(f.habilidad) === -1) return false;
        if (f.departamento && t.departamento !== f.departamento) return false;
        if (f.distrito && t.distrito !== f.distrito) return false;
        if (f.disponibilidad && (t.disponibilidad || []).indexOf(f.disponibilidad) === -1) return false;
        if (f.transporte === "propio") {
          const propio = transporte.some(function (id) {
            const x = CONFIG.transporte.find(function (y) {
              return y.id === id;
            });
            return x && x.propio;
          });
          if (!propio) return false;
        } else if (f.transporte && transporte.indexOf(f.transporte) === -1) return false;
        if (f.soloConfirmadas && !t.referenciaConfirmada) return false;
        return true;
      })
      .sort(function (a, b) {
        // Primero las referencias confirmadas, después las más recientes.
        if (a.referenciaConfirmada !== b.referenciaConfirmada) return a.referenciaConfirmada ? -1 : 1;
        return b.creado.localeCompare(a.creado);
      });
  }

  function mostrar(app, param) {
    const f = leerFiltros();
    // Si se llegó desde la portada con un oficio, se usa ese oficio.
    if (param && UI.habilidad(param)) {
      Object.assign(f, VACIOS, { habilidad: param });
      sessionStorage.setItem(CLAVE_FILTROS, JSON.stringify(f));
      history.replaceState(null, "", "#buscar");
    }

    app.innerHTML =
      '<div class="busqueda">' +
      '<div class="busqueda__titulo">' +
      "<h1>Personas para contratar</h1>" +
      '<p class="ayuda">Encuentra personal fijo, trabajadores temporales o alguien para un trabajo específico. Abre un perfil para ver los detalles y pedir el contacto.</p>' +
      "</div>" +
      '<form class="filtros" aria-label="Filtros">' +
      chipsOficio(f.habilidad) +
      '<details class="filtros__mas">' +
      "<summary>" + icono("filtro") + 'Más filtros <span class="filtros__cuenta" hidden></span></summary>' +
      '<div class="filtros__cuerpo">' +
      '<div class="filtros__campos">' +
      select("departamento", "Departamento", opcionesDe(CONFIG.departamentos.map(function (d) { return d.nombre; }), f.departamento, "Todos")) +
      select("distrito", "Distrito", opcionesDistrito(f.departamento, f.distrito)) +
      select("disponibilidad", "Horario", opcionesDe(CONFIG.disponibilidad, f.disponibilidad, "Todos")) +
      select("transporte", "Transporte", opcionesTransporte(f.transporte)) +
      "</div>" +
      '<label class="casilla casilla--chica"><input type="checkbox" name="soloConfirmadas"' + (f.soloConfirmadas ? " checked" : "") + ">" +
      '<span class="casilla__caja">' + icono("check") + "</span>" +
      "<span>Solo con referencia confirmada</span></label>" +
      "</div></details>" +
      "</form>" +
      '<div class="resultados">' +
      '<div class="resultados__cabeza"><p class="resultados__cuenta" aria-live="polite"></p>' +
      '<button type="button" class="boton-texto" data-accion="limpiar" hidden>Quitar filtros</button></div>' +
      '<div class="resultados__lista"></div>' +
      "</div></div>";

    const form = app.querySelector(".filtros");
    const cuenta = app.querySelector(".resultados__cuenta");
    const lista = app.querySelector(".resultados__lista");
    const limpiar = app.querySelector('[data-accion="limpiar"]');
    const mas = form.querySelector(".filtros__mas");
    const contador = form.querySelector(".filtros__cuenta");

    // En computadora los filtros se ven abiertos; en el celular, plegados
    // salvo que ya haya alguno elegido.
    mas.open = window.matchMedia("(min-width: 1024px)").matches || !!(f.departamento || f.disponibilidad || f.transporte || f.soloConfirmadas);

    const revisarOficios = Oficios.activar(form.querySelector("[data-oficios]"));

    // El oficio elegido se desliza a la vista dentro de la fila de botones.
    const elegido = form.querySelector('input[name="habilidad"]:checked');
    if (elegido && elegido.value) {
      const fila = form.querySelector(".filtros-oficio__fila");
      const chip = elegido.parentElement;
      fila.scrollLeft = chip.offsetLeft - fila.offsetLeft - 16;
    }

    function leer() {
      const h = form.querySelector('input[name="habilidad"]:checked');
      return {
        habilidad: h ? h.value : "",
        departamento: form.departamento.value,
        distrito: form.departamento.value ? form.distrito.value : "",
        disponibilidad: form.disponibilidad.value,
        transporte: form.transporte.value,
        soloConfirmadas: form.soloConfirmadas.checked,
      };
    }

    function actualizar() {
      const filtros = leer();
      sessionStorage.setItem(CLAVE_FILTROS, JSON.stringify(filtros));
      const extra = [filtros.departamento, filtros.distrito, filtros.disponibilidad, filtros.transporte, filtros.soloConfirmadas].filter(Boolean).length;
      contador.textContent = extra;
      contador.hidden = !extra;
      limpiar.hidden = !(filtros.habilidad || extra);

      const encontrados = filtrar(filtros);
      cuenta.textContent = encontrados.length === 1 ? "1 persona" : encontrados.length + " personas";

      lista.innerHTML = encontrados.length
        ? encontrados
            .map(function (t) {
              return UI.tarjeta(t, { enlace: true });
            })
            .join("")
        : '<div class="vacio">' +
          "<h2>No hay personas con esos filtros</h2>" +
          "<p>Quita alguno de los filtros para ver más resultados.</p>" +
          "</div>";

      // Un fundido corto para que se note que la lista cambió.
      lista.classList.remove("resultados__lista--cambio");
      void lista.offsetWidth;
      lista.classList.add("resultados__lista--cambio");
    }

    // El distrito depende del departamento: al cambiar este, se rehace la lista.
    function rehacerDistritos() {
      form.distrito.innerHTML = opcionesDistrito(form.departamento.value, "");
      form.distrito.disabled = !form.departamento.value;
    }
    form.distrito.disabled = !f.departamento;

    form.addEventListener("change", function (e) {
      if (e.target === form.departamento) rehacerDistritos();
      actualizar();
    });

    limpiar.addEventListener("click", function () {
      form.querySelector('input[name="habilidad"][value=""]').checked = true;
      form.departamento.value = "";
      rehacerDistritos();
      form.disponibilidad.value = form.transporte.value = "";
      form.soloConfirmadas.checked = false;
      form.querySelector("[data-oficio-texto]").value = "";
      revisarOficios();
      form.querySelector(".filtros-oficio__fila").scrollLeft = 0;
      actualizar();
      form.querySelector('input[name="habilidad"][value=""]').focus();
    });

    actualizar();
  }

  return { mostrar: mostrar };
})();
