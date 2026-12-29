/*
  PANTALLA 1: INICIO
  ------------------
  1. Portada: el logo en grande (lo primero que se ve), el lema, las dos opciones (busco trabajo / busco
     personal) y una pila de perfiles de ejemplo que se van pasando.
  2. Cómo funciona, en tres pasos.
*/
var Pantallas = window.Pantallas || {};

Pantallas.inicio = (function () {
  const esc = UI.esc;

  function eleccion(clase, href, iconoNombre, titulo, texto) {
    return (
      '<a class="eleccion ' + clase + '" href="' + href + '">' +
      '<span class="eleccion__icono">' + icono(iconoNombre) + "</span>" +
      '<span class="eleccion__titulo">' + titulo + "</span>" +
      '<span class="eleccion__texto">' + texto + "</span>" +
      '<span class="eleccion__flecha">' + icono("flecha") + "</span>" +
      "</a>"
    );
  }

  function paso(n, titulo, texto) {
    return (
      '<li class="paso">' +
      '<span class="paso__numero" aria-hidden="true">' + n + "</span>" +
      "<div><h3>" + titulo + "</h3><p>" + texto + "</p></div>" +
      "</li>"
    );
  }

  function mostrar(app) {
    const preguntas = Pantallas.registro.total;

    // La animación de entrada de la portada solo se ve la primera vez en la sesión.
    const entrada = !sessionStorage.getItem("vioPortada");
    sessionStorage.setItem("vioPortada", "1");

    app.innerHTML =
      // 1. PORTADA
      '<section class="hero' + (entrada ? " hero--entrada" : "") + '">' +
      '<div class="hero__texto">' +
      '<div class="hero__marca">' + UI.logo("logo--hero") +
      '<div class="hero__firma"><p class="hero__nombre">' + esc(CONFIG.nombre) + "</p>" +
      '<p class="hero__lema">' + esc(CONFIG.lema) + "</p></div></div>" +
      '<h1 class="hero__titulo">Tu trabajo <span class="resalte">habla por ti</span>.</h1>' +
      '<p class="hero__bajada">Sin currículum. Conectamos a personas que saben un oficio con empresas y hogares que necesitan contratar: personal fijo, trabajadores temporales o alguien para un trabajo específico.</p>' +
      '<p class="hero__como">' + icono("check") +
      "<span>Llamamos a un empleador o cliente anterior de cada persona. Si da buenas referencias, su perfil dice <strong>Referencia confirmada</strong>.</span></p>" +
      '<div class="elecciones">' +
      eleccion("eleccion--trabajo", "#registro/1", "maletin", "Busco trabajo", "Crea tu perfil con " + preguntas + " preguntas cortas") +
      eleccion("eleccion--personal", "#buscar", "buscar", "Busco personal", "Fijo, temporal o para un trabajo específico") +
      "</div>" +
      "</div>" +
      escena(Almacen.perfiles(), "") +
      "</section>" +

      // 2. CÓMO FUNCIONA
      '<section class="como" data-revelar>' +
      "<h2>Cómo funciona</h2>" +
      '<ol class="pasos">' +
      paso(1, "Creas tu perfil", "Respondes " + preguntas + " preguntas cortas: tus oficios, dónde vives y cuándo puedes trabajar. No necesitas currículum.") +
      paso(2, "Llamamos a tu referencia", "Hablamos con un empleador o cliente anterior. Si da buenas referencias, tu perfil muestra " + UI.insignia({ referenciaConfirmada: true }) + ".") +
      paso(3, "Te llaman para trabajar", "Empresas y hogares piden tu contacto. Nosotros te llamamos para presentarte la oferta.") +
      "</ol>" +
      '<a class="boton boton--principal como__accion" href="#registro/1">Crear mi perfil</a>' +
      '<p class="nota como__aviso">' + esc(CONFIG.nombre) + " solo hace la conexión entre las dos partes. No nos hacemos responsables de inconvenientes entre la persona trabajadora y quien la contrata. " +
      '<a href="#condiciones">Leer las condiciones</a></p>' +
      "</section>";

    marcaEnEncabezado(app.querySelector(".hero__marca"));
    animarEscena(app);

    // Si los perfiles todavía no llegan del servidor, la pila de tarjetas
    // se agrega cuando lleguen, sin volver a dibujar la portada.
    if (!Almacen.perfilesFrescos()) {
      Almacen.cargarPerfiles()
        .then(function (lista) {
          const hero = app.querySelector(".hero");
          if (!hero || !hero.isConnected || hero.querySelector(".hero__escena")) return;
          hero.insertAdjacentHTML("beforeend", escena(lista, " hero__escena--tarde"));
          animarEscena(app);
        })
        .catch(function () {
          /* sin conexión: la portada funciona igual, solo sin la pila */
        });
    }
  }

  // La pila de tarjetas de la portada: primero las que tienen referencia confirmada.
  function escena(todos, clase) {
    const ejemplos = todos
      .filter(function (t) { return t.referenciaConfirmada; })
      .concat(todos.filter(function (t) { return !t.referenciaConfirmada; }))
      .slice(0, 5);
    if (!ejemplos.length) return "";
    return (
      '<div class="hero__escena' + clase + '" aria-hidden="true"><div class="hero__capa">' +
      '<p class="hero__ejemplo">Así se ve un perfil' + (Almacen.modo === "local" ? " · ejemplo" : "") + "</p>" +
      '<div class="hero__tarjeta"><div class="pila">' +
      ejemplos
        .map(function (t, i) {
          return UI.tarjeta(t).replace('<article class="tarjeta"', '<article class="tarjeta" data-lugar="' + Math.min(i, 3) + '"');
        })
        .join("") +
      "</div></div>" +
      "</div></div>"
    );
  }

  function animarEscena(app) {
    inclinar(app.querySelector(".hero__escena"));
    pasarTarjetas(app.querySelector(".pila"));
  }

  /*
    En la portada el logo grande ocupa el lugar del logo del encabezado.
    Cuando el logo grande sale de la pantalla al bajar, aparece el chico
    arriba; al volver a subir, se esconde otra vez. Así nunca hay dos.
  */
  let vigia = null;
  function marcaEnEncabezado(marca) {
    if (vigia) vigia.disconnect();
    const encabezado = document.querySelector(".encabezado");
    if (!marca || !("IntersectionObserver" in window)) {
      encabezado.classList.add("encabezado--marca");
      return;
    }
    encabezado.classList.remove("encabezado--marca");
    vigia = new IntersectionObserver(
      function (entradas) {
        encabezado.classList.toggle("encabezado--marca", !entradas[0].isIntersecting);
      },
      { rootMargin: "-64px 0px 0px 0px" }
    );
    vigia.observe(marca);
  }

  /*
    Cada 3.4 segundos la tarjeta de adelante sale volando y pasa al fondo;
    las de atrás avanzan un lugar. El movimiento lo hace el CSS (data-lugar).
    No se mueve si la persona pidió "reducir movimiento", y se detiene
    cuando la pestaña no se ve o cuando se cambia de pantalla.
  */
  function pasarTarjetas(pila) {
    if (!pila) return;
    const tarjetas = Array.prototype.slice.call(pila.children);
    if (tarjetas.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const reloj = setInterval(function () {
      if (!pila.isConnected) {
        clearInterval(reloj);
        return;
      }
      if (document.hidden) return;

      const sale = tarjetas.shift();
      tarjetas.push(sale);
      sale.dataset.lugar = "sale";
      tarjetas.forEach(function (t, i) {
        if (t !== sale) t.dataset.lugar = Math.min(i, 3);
      });

      // Cuando terminó de salir, vuelve escondida al fondo y luego toma su lugar.
      setTimeout(function () {
        sale.classList.add("sin-transicion");
        sale.dataset.lugar = "3";
        void sale.offsetWidth;
        sale.classList.remove("sin-transicion");
        sale.dataset.lugar = Math.min(tarjetas.length - 1, 3);
      }, 650);
    }, 3400);
  }

  /*
    La tarjeta de la portada se inclina un poco hacia el puntero del mouse.
    Usa un "resorte" sencillo: cada cuadro se acerca un 12 % al objetivo,
    así el movimiento tiene inercia y no salta. Solo con mouse.
  */
  function inclinar(escena) {
    if (!escena) return;
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!mouse || reducido) return;

    const tarjeta = escena.querySelector(".hero__tarjeta");
    const hero = escena.closest(".hero");
    let objetivoX = 0, objetivoY = 0, x = 0, y = 0, cuadro = 0;

    function paso() {
      x += (objetivoX - x) * 0.12;
      y += (objetivoY - y) * 0.12;
      tarjeta.style.setProperty("--rx", y.toFixed(2) + "deg");
      tarjeta.style.setProperty("--ry", x.toFixed(2) + "deg");
      if (Math.abs(objetivoX - x) > 0.01 || Math.abs(objetivoY - y) > 0.01) {
        cuadro = requestAnimationFrame(paso);
      } else {
        cuadro = 0;
      }
    }
    function pedir() {
      if (!cuadro) cuadro = requestAnimationFrame(paso);
    }

    hero.addEventListener("pointermove", function (e) {
      const r = escena.getBoundingClientRect();
      const px = (e.clientX - (r.left + r.width / 2)) / r.width;
      const py = (e.clientY - (r.top + r.height / 2)) / r.height;
      objetivoX = Math.max(-1, Math.min(1, px)) * 8;
      objetivoY = Math.max(-1, Math.min(1, py)) * -6;
      pedir();
    });
    hero.addEventListener("pointerleave", function () {
      objetivoX = objetivoY = 0;
      pedir();
    });
  }

  return { mostrar: mostrar };
})();
