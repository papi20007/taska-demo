/*
  APP
  ---
  Decide qué pantalla mostrar según la dirección (lo que va después del #).
  Ejemplos: #inicio, #registro/3, #buscar, #perfil/7, #solicitud/7, #panel, #editar/7, #condiciones
*/
(function () {
  const app = document.getElementById("app");
  let primeraVez = true;
  let pasoAnterior = 0; // para saber si el registro va hacia adelante o hacia atrás
  let turno = 0; // si la persona cambia de pantalla mientras se carga algo, se ignora lo viejo

  // Estas pantallas necesitan los perfiles antes de mostrarse.
  const NECESITAN_PERFILES = { buscar: true, perfil: true, solicitud: true };

  // Pie de página según el modo (ver js/almacen.js)
  if (Almacen.modo === "nube") {
    document.querySelector(".aviso-demo").textContent = "Versión de prueba";
    document.getElementById("reiniciar").hidden = true;
  }

  // Poner el nombre de la plataforma en todos los lugares marcados con data-nombre
  document.querySelectorAll("[data-nombre]").forEach(function (el) {
    el.textContent = CONFIG.nombre;
  });
  document.querySelectorAll("[data-logo]").forEach(function (el) {
    el.innerHTML = UI.logo();
  });

  /*
    APARECER AL BAJAR
    Los elementos con data-revelar aparecen con un fundido cuando entran en pantalla.
    Si el navegador no tiene IntersectionObserver, se muestran de una vez.
  */
  const observador =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          function (entradas) {
            entradas.forEach(function (e) {
              if (e.isIntersecting) {
                e.target.classList.add("visible");
                observador.unobserve(e.target);
              }
            });
          },
          { rootMargin: "0px 0px -8% 0px" }
        )
      : null;

  function revelar() {
    app.querySelectorAll("[data-revelar]").forEach(function (el) {
      if (observador) observador.observe(el);
      else el.classList.add("visible");
    });
  }

  // El encabezado toma fondo cuando la página baja un poco.
  const encabezado = document.querySelector(".encabezado");
  let esperando = false;
  function revisarScroll() {
    esperando = false;
    encabezado.classList.toggle("encabezado--fondo", window.scrollY > 8);
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!esperando) {
        esperando = true;
        requestAnimationFrame(revisarScroll);
      }
    },
    { passive: true }
  );

  function mostrarPantalla() {
    const mio = ++turno;
    const partes = (location.hash.slice(1) || "inicio").split("/");
    const nombre = Pantallas[partes[0]] ? partes[0] : "inicio";
    document.body.dataset.pantalla = nombre;

    if (NECESITAN_PERFILES[nombre] && !Almacen.perfilesFrescos()) {
      // Si tarda, se muestra "Cargando"; si es rápido, no parpadea nada.
      const aviso = setTimeout(function () {
        if (mio === turno) app.innerHTML = '<p class="cargando" role="status">Cargando perfiles…</p>';
      }, 200);
      Almacen.cargarPerfiles()
        .then(function () {
          clearTimeout(aviso);
          if (mio === turno) pintar(nombre, partes);
        })
        .catch(function () {
          clearTimeout(aviso);
          if (mio === turno) errorDeCarga();
        });
      return;
    }
    pintar(nombre, partes);
  }

  function errorDeCarga() {
    app.innerHTML =
      '<div class="vacio vacio--pagina" role="alert"><h1>No pudimos cargar los perfiles</h1>' +
      "<p>Revisa tu conexión a internet e intenta de nuevo.</p>" +
      '<button type="button" class="boton boton--principal">Intentar de nuevo</button></div>';
    app.querySelector("button").addEventListener("click", mostrarPantalla);
  }

  function pintar(nombre, partes) {
    document.body.dataset.pantalla = nombre;
    document.title = tituloDe(nombre) + CONFIG.nombre;

    // Marcar el enlace del menú que corresponde
    document.querySelectorAll(".menu a").forEach(function (a) {
      if (a.getAttribute("href") === "#" + nombre) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    // Dirección de la animación de entrada: en el registro, según el paso.
    const paso = nombre === "registro" ? parseInt(partes[1], 10) || 0 : 0;
    let direccion = "";
    if (paso && pasoAnterior) direccion = paso > pasoAnterior ? "adelante" : paso < pasoAnterior ? "atras" : "";
    pasoAnterior = paso;

    app.innerHTML = "";
    Pantallas[nombre].mostrar(app, partes[1]);

    // Reinicia la animación de entrada de la pantalla (ver css/base.css).
    app.classList.remove("entrada");
    app.dataset.direccion = direccion;
    void app.offsetWidth;
    app.classList.add("entrada");
    revelar();
    revisarScroll();
    window.scrollTo({ top: 0, behavior: "instant" });

    // Llevar el foco al título, para lectores de pantalla y teclado.
    if (!primeraVez) {
      const h1 = app.querySelector("h1");
      if (h1) {
        h1.tabIndex = -1;
        h1.focus({ preventScroll: true });
      }
    }
    primeraVez = false;
  }

  function tituloDe(nombre) {
    return {
      registro: "Registro · ",
      buscar: "Buscar personal · ",
      perfil: "Perfil · ",
      solicitud: "Solicitar contacto · ",
      panel: "Panel · ",
      editar: "Editar perfil · ",
      condiciones: "Condiciones · ",
    }[nombre] || "";
  }

  document.getElementById("reiniciar").addEventListener("click", function () {
    if (!confirm("¿Reiniciar el demo? Se borrarán los registros y solicitudes nuevos de este navegador, y volverán los datos de ejemplo.")) return;
    Almacen.reiniciar();
    if (location.hash === "#inicio" || location.hash === "") mostrarPantalla();
    else location.hash = "#inicio";
  });

  // El enlace "Ir al contenido" mueve el foco sin cambiar la dirección (#).
  document.querySelector(".saltar").addEventListener("click", function (e) {
    e.preventDefault();
    app.focus();
  });

  window.addEventListener("hashchange", mostrarPantalla);
  mostrarPantalla();
})();
