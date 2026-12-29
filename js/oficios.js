/*
  BUSCADOR DE OFICIOS
  -------------------
  Como la lista es larga, de entrada solo se ven los oficios más comunes
  ("comun: true" en js/config.js). Los demás aparecen al escribir en el
  buscador o al tocar "Ver todos los oficios". Lo elegido siempre se ve.
  Lo usan el registro, la búsqueda y la pantalla de editar perfil.
*/
const Oficios = (function () {
  const esc = UI.esc;

  // Sin tildes ni mayúsculas: "Albañil" y "albanil" son lo mismo.
  function plano(texto) {
    return String(texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  // Todas las palabras escritas deben estar en el nombre o en "tambien".
  function coincide(oficio, busqueda) {
    const donde = plano(oficio.texto + " " + (oficio.tambien || ""));
    return plano(busqueda)
      .split(/\s+/)
      .every(function (palabra) {
        return donde.indexOf(palabra) !== -1;
      });
  }

  function buscador(ejemplo) {
    return (
      '<label class="campo campo--buscar"><span class="campo__etiqueta">Buscar un oficio</span>' +
      '<span class="campo__lupa">' + icono("buscar") +
      '<input class="campo__control" type="search" data-oficio-texto autocomplete="off" enterkeyhint="search" maxlength="40" placeholder="' + esc(ejemplo) + '"></span></label>'
    );
  }

  function verTodos() {
    return '<button type="button" class="boton-texto" data-oficio-todos aria-expanded="false"></button>';
  }

  function sinResultados(texto) {
    return '<p class="nota oficios__nada" data-oficio-nada role="status" hidden>' + esc(texto) + "</p>";
  }

  // Selector completo con recuadros grandes: para el registro y para editar.
  function selector(elegidas, otraHabilidad, etiquetaOtra) {
    return (
      '<div class="oficios" data-oficios>' +
      buscador("Ejemplo: plomero") +
      '<p class="oficios__elegidos" data-oficio-elegidos aria-live="polite" hidden></p>' +
      sinResultados("No encontramos ese oficio. Prueba con otra palabra, o marca «Otro oficio» y escríbelo.") +
      UI.opciones("checkbox", "habilidades", UI.oficiosOrdenados(), elegidas, "oficios") +
      verTodos() +
      "</div>" +
      '<label class="campo campo--otra"' + (elegidas.indexOf("otra") === -1 ? " hidden" : "") + ">" +
      '<span class="campo__etiqueta">' + esc(etiquetaOtra) + "</span>" +
      '<input class="campo__control" type="text" name="otraHabilidad" maxlength="40" value="' + esc(otraHabilidad) + '"></label>'
    );
  }

  /*
    Pone a funcionar el buscador dentro de "raiz". Cada oficio es un elemento
    con data-oficio="id" que tiene adentro su casilla.
    Devuelve una función para volver a revisar qué se ve.
  */
  function activar(raiz) {
    const texto = raiz.querySelector("[data-oficio-texto]");
    const boton = raiz.querySelector("[data-oficio-todos]");
    const nada = raiz.querySelector("[data-oficio-nada]");
    const elegidos = raiz.querySelector("[data-oficio-elegidos]");
    const items = Array.prototype.map.call(raiz.querySelectorAll("[data-oficio]"), function (el) {
      return { el: el, casilla: el.querySelector("input"), oficio: UI.habilidad(el.dataset.oficio) };
    });
    let todos = false;

    function revisar() {
      const busqueda = texto.value.trim();
      let encontrados = 0;
      items.forEach(function (x) {
        const otra = x.oficio.id === "otra";
        const ver = busqueda ? coincide(x.oficio, busqueda) : todos || x.oficio.comun || x.casilla.checked;
        if (ver && !otra) encontrados++;
        x.el.hidden = !ver && !otra; // "Otro oficio" siempre está a la mano
      });
      nada.hidden = !busqueda || encontrados > 0;
      boton.hidden = !!busqueda;
      boton.textContent = todos ? "Ver solo los más comunes" : "Ver todos los oficios (" + items.length + ")";
      boton.setAttribute("aria-expanded", String(todos));
      raiz.classList.toggle("oficios--todos", todos && !busqueda);

      if (elegidos) {
        const nombres = items
          .filter(function (x) { return x.casilla.checked; })
          .map(function (x) { return x.oficio.texto; });
        elegidos.textContent = nombres.length ? "Elegidos: " + nombres.join(", ") : "";
        elegidos.hidden = !nombres.length;
      }
    }

    // Lo que se escribe aquí no es un dato del formulario: no se avisa al resto.
    texto.addEventListener("input", function (e) {
      e.stopPropagation();
      revisar();
    });
    texto.addEventListener("change", function (e) {
      e.stopPropagation();
    });
    texto.addEventListener("keydown", function (e) {
      if (e.key === "Enter") e.preventDefault(); // Enter no debe enviar el formulario
    });
    raiz.addEventListener("change", revisar);
    boton.addEventListener("click", function () {
      todos = !todos;
      revisar();
    });

    revisar();
    return revisar;
  }

  return {
    buscador: buscador,
    verTodos: verTodos,
    sinResultados: sinResultados,
    selector: selector,
    activar: activar,
  };
})();
