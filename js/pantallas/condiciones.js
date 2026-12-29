/*
  PANTALLA 7: CONDICIONES Y RESPONSABILIDAD
  -----------------------------------------
  Aclara que la plataforma solo pone en contacto a las dos partes.
  Si cambias este texto, cambia también "condicionesFecha" en js/config.js.

  OJO: es un texto base escrito en palabras sencillas. Antes de usarlo con
  personas reales, pide a un abogado que lo revise.
*/
var Pantallas = window.Pantallas || {};

Pantallas.condiciones = {
  mostrar: function (app) {
    const n = UI.esc(CONFIG.nombre);
    const fecha = new Date(CONFIG.condicionesFecha + "T12:00:00").toLocaleDateString("es-SV", { day: "numeric", month: "long", year: "numeric" });

    app.innerHTML =
      '<article class="condiciones">' +
      "<h1>Condiciones y responsabilidad</h1>" +
      '<p class="ayuda">Última actualización: ' + UI.esc(fecha) + "</p>" +

      '<div class="condiciones__clave"><p><strong>' + n + " solo hace la conexión.</strong> " +
      "Ponemos en contacto a personas que buscan trabajo con empresas y hogares que buscan personal. " +
      "No nos hacemos responsables de los inconvenientes que surjan entre la persona trabajadora y quien la contrata.</p></div>" +

      "<h2>Qué hacemos</h2>" +
      "<ul>" +
      "<li>Mostramos los perfiles de personas que saben un oficio.</li>" +
      "<li>Recibimos las solicitudes de quienes quieren contratar y se las presentamos a la persona.</li>" +
      "<li>Si las dos partes aceptan, coordinamos el primer contacto.</li>" +
      "</ul>" +

      "<h2>Qué no hacemos</h2>" +
      "<ul>" +
      "<li>No somos el empleador ni el representante de ninguna de las dos partes.</li>" +
      "<li>No participamos en el contrato, el pago, el horario ni las condiciones del trabajo.</li>" +
      "<li>No supervisamos el trabajo ni garantizamos su resultado.</li>" +
      "<li>No garantizamos que una persona consiga empleo ni que quien contrata encuentre personal.</li>" +
      "</ul>" +

      "<h2>De qué no nos hacemos responsables</h2>" +
      "<ul>" +
      "<li>Desacuerdos o incumplimientos sobre el pago, el horario, las tareas o el trato.</li>" +
      "<li>Trabajos mal hechos, atrasados, abandonados o cancelados.</li>" +
      "<li>Daños, pérdidas, robos, accidentes o lesiones antes, durante o después del trabajo.</li>" +
      "<li>Información falsa o incompleta que dé cualquiera de las dos partes.</li>" +
      "</ul>" +
      "<p>Cualquier inconveniente se resuelve directamente entre la persona trabajadora y quien la contrata, o ante la autoridad que corresponda.</p>" +

      "<h2>Referencias y documentos</h2>" +
      "<p>«Referencia confirmada» quiere decir que hablamos con alguien que conoce el trabajo de esa persona y dio buenas referencias. No es una garantía.</p>" +
      "<p>Pedimos el número de DUI o de pasaporte para identificar a quien se registra. No comprobamos ese número con las autoridades ni revisamos antecedentes.</p>" +

      "<h2>Antes de empezar a trabajar</h2>" +
      "<ul>" +
      "<li>Pidan ver el documento de identidad original de la otra persona.</li>" +
      "<li>Acuerden por escrito el pago, el horario y las tareas.</li>" +
      "<li>En trabajos temporales o para algo específico, acuerden también cuánto dura, quién pone los materiales y cuándo se paga.</li>" +
      "<li>Si buscas trabajo, no pagues por adelantado para conseguirlo y avísale a alguien de confianza dónde estarás.</li>" +
      "</ul>" +

      "<h2>Tus datos</h2>" +
      "<p>Tu nombre, foto, distrito, rango de edad, oficios, experiencia, horario y transporte se muestran en tu perfil. Tu teléfono, tu documento y los datos de tu referencia solo los ve el equipo de " + n + ".</p>" +
      "<p>Puedes pedirle al equipo que corrija o elimine tu perfil.</p>" +

      "<h2>Tus derechos</h2>" +
      "<p>Estas condiciones no te quitan ningún derecho que te dé la ley.</p>" +

      '<p class="condiciones__fin"><a class="boton boton--principal" href="#inicio">Ir al inicio</a></p>' +
      "</article>";
  },
};
