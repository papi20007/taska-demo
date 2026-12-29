/*
  DOCUMENTO DE IDENTIDAD (DUI O PASAPORTE)
  ----------------------------------------
  Lo usan el registro y la pantalla de editar perfil.
  Se guarda así: { tipo: "dui", numero: "012345678" } (sin guion).
  Solo se muestra en el panel del equipo, NUNCA en el perfil ni en la búsqueda.

  OJO: aquí solo se revisa que el número esté bien escrito. No se comprueba
  que el documento exista ni que sea de esa persona.
*/
const Documento = (function () {
  const esc = UI.esc;

  function limpiar(tipo, texto) {
    const t = String(texto || "");
    return tipo === "pasaporte"
      ? t.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12)
      : t.replace(/\D/g, "").slice(0, 9);
  }

  // 012345678 -> 01234567-8
  function conGuion(tipo, numero) {
    const n = limpiar(tipo, numero);
    return tipo !== "pasaporte" && n.length > 8 ? n.slice(0, 8) + "-" + n.slice(8) : n;
  }

  // Texto para el panel: "DUI 01234567-8"
  function texto(doc) {
    if (!doc || !doc.numero) return "";
    return UI.textoDe(CONFIG.documentos, doc.tipo) + " " + conGuion(doc.tipo, doc.numero);
  }

  function etiqueta(tipo) {
    return tipo === "pasaporte" ? "Número de pasaporte" : "Número de DUI";
  }

  function ejemplo(tipo) {
    return tipo === "pasaporte" ? "A00000000" : "00000000-0";
  }

  function campos(doc) {
    const tipo = (doc && doc.tipo) || "dui";
    return (
      '<fieldset class="grupo"><legend class="campo__etiqueta">Tipo de documento</legend>' +
      UI.opciones("radio", "docTipo", CONFIG.documentos, [tipo]) +
      "</fieldset>" +
      '<div class="campo" data-campo="documento"><label class="campo__etiqueta" for="f-docNumero" data-doc-etiqueta>' + etiqueta(tipo) + "</label>" +
      '<input class="campo__control" type="text" id="f-docNumero" name="docNumero" autocomplete="off" spellcheck="false" maxlength="14"' +
      ' inputmode="' + (tipo === "pasaporte" ? "text" : "numeric") + '" placeholder="' + ejemplo(tipo) + '"' +
      ' value="' + esc(conGuion(tipo, doc && doc.numero)) + '"></div>'
    );
  }

  // Da formato al número mientras se escribe y cambia la etiqueta según el tipo.
  function activar(form) {
    const numero = form.docNumero;
    form.addEventListener("input", function (e) {
      const tipo = form.docTipo.value;
      if (e.target.name === "docTipo") {
        numero.value = "";
        numero.placeholder = ejemplo(tipo);
        numero.inputMode = tipo === "pasaporte" ? "text" : "numeric";
        form.querySelector("[data-doc-etiqueta]").textContent = etiqueta(tipo);
      } else if (e.target === numero) {
        const nuevo = conGuion(tipo, numero.value);
        // Solo se reescribe si cambió, para que el cursor no salte al corregir.
        if (nuevo !== numero.value) numero.value = nuevo;
      }
    });
  }

  function leer(form) {
    const tipo = form.docTipo.value || "dui";
    return { tipo: tipo, numero: limpiar(tipo, form.docNumero.value) };
  }

  // Devuelve un mensaje de error, o "" si el número está bien escrito.
  function validar(doc) {
    if (!doc || !doc.numero) return "Escribe el número de DUI o de pasaporte.";
    if (doc.tipo === "pasaporte") {
      return /^(?=.*\d)[A-Z0-9]{6,12}$/.test(doc.numero)
        ? ""
        : "Revisa el pasaporte: debe tener entre 6 y 12 letras y números, sin espacios.";
    }
    if (doc.numero.length !== 9) return "El DUI debe tener 9 dígitos. Escribiste " + doc.numero.length + ".";
    if (/^(\d)\1+$/.test(doc.numero)) return "Revisa el DUI: ese número no es válido.";
    return "";
  }

  return { campos: campos, activar: activar, leer: leer, validar: validar, texto: texto };
})();
