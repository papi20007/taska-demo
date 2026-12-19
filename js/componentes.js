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
  };
})();
