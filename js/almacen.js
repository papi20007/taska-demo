/*
  ALMACÉN
  -------
  Guarda y lee todo en localStorage (la memoria del navegador).
  No hay servidor: si se borran los datos del navegador, el demo vuelve al inicio.
*/
const Almacen = (function () {
  const CLAVE = "demo-plataforma-datos-v4"; // si cambian los datos de ejemplo, sube el número
  const CLAVE_BORRADOR = "demo-plataforma-borrador-v4";
  const DIA = 24 * 60 * 60 * 1000;

  // Arma los datos del primer uso a partir de js/datos.js
  function datosIniciales() {
    const ahora = Date.now();
    const enUnaSemana = new Date(ahora + 7 * DIA).toISOString().slice(0, 10);
    return {
      siguienteId: 100,
      trabajadores: DATOS_EJEMPLO.trabajadores.map(function (t) {
        const copia = Object.assign({ foto: null, ejemplo: true }, t);
        copia.municipio = Territorio.municipioDe(t.departamento, t.distrito);
        copia.creado = new Date(ahora - t.diasAtras * DIA).toISOString();
        delete copia.diasAtras;
        return copia;
      }),
      solicitudes: DATOS_EJEMPLO.solicitudes.map(function (s) {
        const copia = Object.assign({}, s);
        copia.creado = new Date(ahora - s.diasAtras * DIA).toISOString();
        copia.fecha = copia.fecha || enUnaSemana;
        delete copia.diasAtras;
        return copia;
      }),
    };
  }

  function cargar() {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE));
      if (guardado && Array.isArray(guardado.trabajadores)) return guardado;
    } catch (e) {
      /* si algo falla, empezamos de nuevo */
    }
    return datosIniciales();
  }

  let datos = cargar();

  // Devuelve true si se pudo guardar.
  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(datos));
      return true;
    } catch (e) {
      return false;
    }
  }

  return {
    trabajadores: function () {
      return datos.trabajadores;
    },

    trabajador: function (id) {
      return datos.trabajadores.find(function (t) {
        return t.id === Number(id);
      });
    },

    agregarTrabajador: function (t) {
      t.id = datos.siguienteId++;
      t.creado = new Date().toISOString();
      t.referenciaConfirmada = false;
      datos.trabajadores.unshift(t);
      return guardar() ? t : null;
    },

    marcarReferencia: function (id, confirmada) {
      const t = this.trabajador(id);
      if (t) t.referenciaConfirmada = confirmada;
      return guardar();
    },

    solicitudes: function () {
      return datos.solicitudes;
    },

    agregarSolicitud: function (s) {
      s.id = datos.siguienteId++;
      s.creado = new Date().toISOString();
      s.estado = "nueva";
      datos.solicitudes.unshift(s);
      return guardar() ? s : null;
    },

    cambiarEstado: function (id, estado) {
      const s = datos.solicitudes.find(function (x) {
        return x.id === Number(id);
      });
      if (s) s.estado = estado;
      return guardar();
    },

    // El borrador guarda el registro a medias, por si se recarga la página.
    borrador: function () {
      try {
        return JSON.parse(localStorage.getItem(CLAVE_BORRADOR)) || {};
      } catch (e) {
        return {};
      }
    },

    guardarBorrador: function (b) {
      try {
        localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(b));
        return true;
      } catch (e) {
        return false;
      }
    },

    borrarBorrador: function () {
      localStorage.removeItem(CLAVE_BORRADOR);
    },

    reiniciar: function () {
      localStorage.removeItem(CLAVE);
      localStorage.removeItem(CLAVE_BORRADOR);
      sessionStorage.clear();
      datos = datosIniciales();
      guardar();
    },
  };
})();
