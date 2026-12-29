/*
  COMPONENTES
  -----------
  Piezas de interfaz que se usan en varias pantallas:
  avatar, insignia, tarjeta de la persona trabajadora y funciones de ayuda.
*/
const UI = (function () {
  // Evita que un texto escrito por alguien se convierta en código HTML.
  function esc(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Primera letra del primer y del último nombre. Ignora signos y números.
  function iniciales(nombre) {
    const palabras = String(nombre || "")
      .split(/\s+/)
      .map(function (p) {
        return p.replace(/[^\p{L}]/gu, "");
      })
      .filter(Boolean);
    if (!palabras.length) return "?";
    const primera = palabras[0][0];
    const ultima = palabras.length > 1 ? palabras[palabras.length - 1][0] : "";
    return (primera + ultima).toUpperCase();
  }

  function primerNombre(nombre) {
    return String(nombre || "").split(" ")[0];
  }

  // 70000101 -> 7000-0101 (con un guion que no se parte al final de la línea)
  function telefono(numero) {
    const n = String(numero || "").replace(/\D/g, "");
    return n.length === 8 ? n.slice(0, 4) + "\u2011" + n.slice(4) : n;
  }

  function fecha(iso) {
    if (!iso) return "";
    // Las fechas "2026-12-24" se leen como fecha local, no UTC.
    const d = iso.length === 10 ? new Date(iso + "T12:00:00") : new Date(iso);
    return d.toLocaleDateString("es-SV", { day: "numeric", month: "long" });
  }

  function textoDe(lista, id) {
    const item = lista.find(function (x) {
      return x.id === id;
    });
    return item ? item.texto : "";
  }

  function habilidad(id) {
    return CONFIG.habilidades.find(function (h) {
      return h.id === id;
    });
  }

  // Todos los oficios en orden alfabético; "Otro oficio" siempre al final.
  function oficiosOrdenados() {
    return CONFIG.habilidades.slice().sort(function (a, b) {
      if (a.id === "otra") return 1;
      if (b.id === "otra") return -1;
      return a.texto.localeCompare(b.texto, "es");
    });
  }

  function iconoOficio(id) {
    const h = habilidad(id);
    return h ? h.icono : "otra";
  }

  // Lista de oficios en texto, cambiando "Otro oficio" por lo que escribió la persona.
  function nombresHabilidades(t) {
    return (t.habilidades || []).map(function (id) {
      if (id === "otra" && t.otraHabilidad) return t.otraHabilidad;
      return textoDe(CONFIG.habilidades, id);
    });
  }

  function disponibilidadTexto(t) {
    return (t.disponibilidad || [])
      .map(function (id) {
        return textoDe(CONFIG.disponibilidad, id);
      })
      .join(", ");
  }

  function transporteTexto(t) {
    return (t.transporte || [])
      .map(function (id) {
        return textoDe(CONFIG.transporte, id);
      })
      .join(", ");
  }

  function transporteIcono(t) {
    const primero = CONFIG.transporte.find(function (x) {
      return (t.transporte || [])[0] === x.id;
    });
    return primero ? primero.icono : "pie";
  }

  function avatar(t, tamano) {
    const clase = "avatar avatar--" + (tamano || "mediano");
    if (t.foto) {
      return '<img class="' + clase + '" src="' + esc(t.foto) + '" alt="">';
    }
    return '<span class="' + clase + '" data-tono="' + ((Number(t.id) || 0) % 4) + '" aria-hidden="true">' + esc(iniciales(t.nombre)) + "</span>";
  }

  function insignia(t) {
    if (t.referenciaConfirmada) {
      return '<span class="insignia">' + icono("confirmado") + "Referencia confirmada</span>";
    }
    return "";
  }

  // Una opción tocable (radio = una sola, checkbox = varias).
  function opcion(tipo, nombre, id, texto, marcada, iconoNombre, esOficio) {
    return (
      '<label class="opcion-toque"' + (esOficio ? ' data-oficio="' + esc(id) + '"' : "") + ">" +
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
          return opcion(tipo, nombre, id, texto, elegidas.indexOf(id) !== -1, modo === "iconos" || modo === "oficios" ? item.icono : null, modo === "oficios");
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

  function telefonoValido(numero) {
    return /^[267]\d{7}$/.test(numero);
  }

  // Formato del teléfono mientras se escribe: 7000-0000
  function telefonoAlEscribir(texto) {
    const n = String(texto || "").replace(/\D/g, "").slice(0, 8);
    return n.length > 4 ? n.slice(0, 4) + "-" + n.slice(4) : n;
  }

  // La etiqueta va unida al campo con "for" e "id"; el error queda fuera de la etiqueta.
  function campo(nombre, etiqueta, control) {
    const id = "f-" + nombre;
    return (
      '<div class="campo" data-campo="' + nombre + '"><label class="campo__etiqueta" for="' + id + '">' + etiqueta + "</label>" +
      control.replace('name="' + nombre + '"', 'id="' + id + '" name="' + nombre + '"') +
      '<p class="campo__error" hidden></p></div>'
    );
  }

  function ponerError(caja, mensaje) {
    let error = caja.querySelector(".campo__error");
    if (!error) {
      error = document.createElement("p");
      error.className = "campo__error";
      // En un grupo de opciones va arriba, junto al título; en un campo, debajo.
      const titulo = caja.tagName === "FIELDSET" && caja.querySelector("legend");
      if (titulo) titulo.after(error);
      else caja.appendChild(error);
    }
    const id = "error-" + Math.random().toString(36).slice(2, 8);
    error.id = error.id || id;
    error.innerHTML = mensaje ? icono("alerta") + "<span>" + esc(mensaje) + "</span>" : "";
    error.hidden = !mensaje;
    caja.querySelectorAll('.campo__control:not([type="search"])').forEach(function (c) {
      if (mensaje) {
        c.setAttribute("aria-invalid", "true");
        c.setAttribute("aria-describedby", error.id);
      } else {
        c.removeAttribute("aria-invalid");
        c.removeAttribute("aria-describedby");
      }
    });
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

  /*
    Ventana para confirmar algo que no se puede deshacer.
    El foco empieza en "Cancelar", para no borrar por accidente.
  */
  function confirmar(datos, alAceptar) {
    const d = document.createElement("dialog");
    d.className = "dialogo";
    d.setAttribute("aria-labelledby", "dialogo-titulo");
    d.setAttribute("aria-describedby", "dialogo-texto");
    d.innerHTML =
      '<form method="dialog"><h2 id="dialogo-titulo">' + esc(datos.titulo) + "</h2>" +
      '<p id="dialogo-texto">' + esc(datos.texto) + "</p>" +
      '<div class="dialogo__acciones">' +
      '<button class="boton boton--secundario" value="no" autofocus>Cancelar</button>' +
      '<button class="boton boton--peligro" value="si">' + esc(datos.boton) + "</button></div></form>";
    // Con "Cancelar" o la tecla Escape solo se cierra.
    d.addEventListener("close", function () {
      d.remove();
    });
    // Se actúa al tocar el botón, sin esperar el aviso "close", que puede llegar tarde.
    d.querySelector('[value="si"]').addEventListener("click", function (e) {
      e.preventDefault();
      d.close();
      d.remove();
      alAceptar();
    });
    document.body.appendChild(d);
    d.showModal();
  }

  /*
    Logo de taska: una "t" hecha con bloques.
    Cada bloque tiene su clase para la animación de la portada.
  */
  let logos = 0;
  function logo(clase) {
    const n = ++logos; // ids únicos para los degradados
    return (
      '<svg class="logo ' + (clase || "") + '" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      "<defs>" +
      '<linearGradient id="lt' + n + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2ee6d6"/><stop offset="1" stop-color="#15b8c9"/></linearGradient>' +
      '<linearGradient id="la' + n + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1fc8d6"/><stop offset="1" stop-color="#3a6dff"/></linearGradient>' +
      "</defs>" +
      '<rect class="logo__b logo__b1" x="18" y="2" width="12" height="12" rx="1.5" fill="#fff"/>' +
      '<rect class="logo__b logo__b2" x="6" y="14" width="12" height="12" rx="1.5" fill="#fff"/>' +
      '<rect class="logo__b logo__b3" x="18" y="14" width="12" height="12" rx="1.5" fill="url(#lt' + n + ')"/>' +
      '<rect class="logo__b logo__b4" x="30" y="14" width="12" height="12" rx="1.5" fill="#2ee6d6" opacity=".85"/>' +
      '<path class="logo__b logo__b5" d="M18 26h12v6a4 4 0 0 0 4 4h8v10H32a14 14 0 0 1-14-14z" fill="url(#la' + n + ')"/>' +
      "</svg>"
    );
  }

  // Tarjeta de la persona. Nunca muestra el teléfono.
  // opciones.enlace: si es true, toda la tarjeta lleva al perfil.
  function tarjeta(t, opciones) {
    opciones = opciones || {};
    const habilidades = nombresHabilidades(t);
    const visibles = habilidades.slice(0, 3);
    const resto = habilidades.length - visibles.length;

    const chips =
      visibles
        .map(function (h) {
          return '<li class="chip">' + esc(h) + "</li>";
        })
        .join("") + (resto > 0 ? '<li class="chip chip--mas">+' + resto + "</li>" : "");

    const titulo = opciones.enlace
      ? '<a class="tarjeta__enlace" href="#perfil/' + t.id + '">' + esc(t.nombre) + "</a>"
      : esc(t.nombre);

    const pie = [
      '<span class="tarjeta__dato">' + icono("reloj") + esc(disponibilidadTexto(t)) + "</span>",
      t.transporte && t.transporte.length
        ? '<span class="tarjeta__dato">' + icono(transporteIcono(t)) + esc(transporteTexto(t)) + "</span>"
        : "",
    ].join("");

    return (
      '<article class="tarjeta' + (opciones.enlace ? " tarjeta--clic" : "") + '"' + (opciones.revelar ? " data-revelar" : "") + '>' +
      '<div class="tarjeta__cabeza">' +
      avatar(t, "mediano") +
      '<div class="tarjeta__nombre">' +
      "<h3>" + titulo + "</h3>" +
      '<p class="tarjeta__dato">' + icono("ubicacion") + esc(Territorio.lugar(t)) + "</p>" +
      "</div></div>" +
      insignia(t) +
      '<ul class="chips" aria-label="Oficios">' + chips + "</ul>" +
      '<div class="tarjeta__pie">' + pie + "</div>" +
      "</article>"
    );
  }

  return {
    esc: esc,
    iniciales: iniciales,
    primerNombre: primerNombre,
    telefono: telefono,
    fecha: fecha,
    textoDe: textoDe,
    habilidad: habilidad,
    oficiosOrdenados: oficiosOrdenados,
    iconoOficio: iconoOficio,
    logo: logo,
    nombresHabilidades: nombresHabilidades,
    disponibilidadTexto: disponibilidadTexto,
    transporteTexto: transporteTexto,
    transporteIcono: transporteIcono,
    avatar: avatar,
    insignia: insignia,
    tarjeta: tarjeta,
    opciones: opciones,
    marcados: marcados,
    telefonoValido: telefonoValido,
    telefonoAlEscribir: telefonoAlEscribir,
    campo: campo,
    ponerError: ponerError,
    achicarFoto: achicarFoto,
    confirmar: confirmar,
  };
})();
