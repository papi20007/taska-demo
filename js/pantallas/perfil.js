/*
  PANTALLA 4: PERFIL DE LA PERSONA TRABAJADORA
  --------------------------------------------
  Muestra los datos públicos. El teléfono NUNCA se muestra aquí.
*/
var Pantallas = window.Pantallas || {};

Pantallas.perfil = {
  mostrar: function (app, id) {
    const esc = UI.esc;
    const t = Almacen.perfil(id);

    if (!t) {
      app.innerHTML =
        '<div class="vacio vacio--pagina"><h1>No encontramos este perfil</h1>' +
        "<p>" + (Almacen.modo === "local" ? "Puede que el demo se haya reiniciado." : "Puede que ya no esté disponible.") + "</p>" +
        '<a class="boton boton--principal" href="#buscar">Ver todos los perfiles</a></div>';
      return;
    }

    const habilidades = (t.habilidades || [])
      .map(function (hid) {
        const h = UI.habilidad(hid) || {};
        const texto = hid === "otra" && t.otraHabilidad ? t.otraHabilidad : h.texto;
        return '<li class="habilidad">' + icono(h.icono) + "<span>" + esc(texto) + "</span></li>";
      })
      .join("");

    const relacion = t.referencia ? t.referencia.relacion.toLowerCase().replace("otra persona", "conocido") : "";
    const confianza = t.referenciaConfirmada
      ? '<div class="confianza confianza--si">' + UI.insignia(t) +
        "<p>Hablamos con alguien que conoce su trabajo y nos lo confirmó." +
        (relacion ? " Es su " + esc(relacion) + "." : "") +
        "</p></div>"
      : '<div class="confianza confianza--no"><p>' +
        (t.referencia ? "Su referencia todavía no está confirmada. Estamos en eso." : "Todavía no hay una referencia confirmada.") +
        "</p></div>";

    const transporte = (t.transporte || []).length
      ? '<div><h2>Transporte</h2><p class="tarjeta__dato">' + icono(UI.transporteIcono(t)) + esc(UI.transporteTexto(t)) + "</p></div>"
      : "";

    app.innerHTML =
      '<div class="perfil">' +
      '<a class="boton-volver" href="#buscar">' + icono("atras") + "Volver a la lista</a>" +
      '<div class="perfil__cabeza">' +
      UI.avatar(t, "grande") +
      "<div><h1>" + esc(t.nombre) + "</h1>" +
      '<p class="tarjeta__dato">' + icono("ubicacion") + esc(Territorio.lugar(t)) + "</p></div>" +
      "</div>" +
      confianza +
      '<section class="perfil__bloque"><h2>Oficios</h2><ul class="habilidades">' + habilidades + "</ul></section>" +
      '<section class="perfil__bloque perfil__datos">' +
      (t.edad ? '<div><h2>Edad</h2><p class="tarjeta__dato">' + icono("persona") + esc(UI.textoDe(CONFIG.edades, t.edad)) + "</p></div>" : "") +
      '<div><h2>Experiencia</h2><p class="tarjeta__dato">' + icono("calendario") + esc(UI.textoDe(CONFIG.experiencia, t.experiencia)) + "</p></div>" +
      '<div><h2>Puede trabajar</h2><p class="tarjeta__dato">' + icono("reloj") + esc(UI.disponibilidadTexto(t)) + "</p></div>" +
      transporte +
      "</section>" +
      '<div class="barra-accion">' +
      '<a class="boton boton--principal boton--ancho" href="#solicitud/' + t.id + '">Pedir contacto</a>' +
      '<p class="nota">Por privacidad no mostramos su número. Nosotros coordinamos el primer contacto.</p>' +
      "</div></div>";
  },
};
