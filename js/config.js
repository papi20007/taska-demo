/*
  CONFIGURACIÓN GENERAL
  ---------------------
  Aquí se cambian el nombre de la plataforma y las listas de opciones.
  Los colores se cambian en css/base.css (al inicio del archivo).
*/
const CONFIG = {
  // Cambia este texto y el nombre se actualiza en toda la página.
  nombre: "taska",

  // Frase corta que acompaña al nombre.
  lema: "Trabajo, conectado.",

  // Código para entrar al panel del equipo (dirección #panel).
  // Cámbialo antes de la prueba. OJO: cualquiera que mire el código de la página
  // puede leerlo; no protege datos reales (ver README).
  codigoPanel: "taska2026",

  // Zonas que puede elegir la persona trabajadora y que sirven de filtro.
  zonas: [
    "San Salvador",
    "Soyapango",
    "Mejicanos",
    "Santa Tecla",
    "Antiguo Cuscatlán",
    "Apopa",
    "Ilopango",
    "Ciudad Delgado",
    "San Marcos",
    "Santa Ana",
    "San Miguel",
    "Otra zona",
  ],

  /*
    OFICIOS
    En pantalla se muestran en orden alfabético; "Otro oficio" siempre al final.
    "icono" es el nombre de un dibujo en js/iconos.js.
  */
  habilidades: [
    { id: "limpieza", texto: "Limpieza general", icono: "limpieza" },
    { id: "oficinas", texto: "Limpieza de oficinas", icono: "oficinas" },
    { id: "pisos", texto: "Pulido de pisos", icono: "pisos" },
    { id: "lavanderia", texto: "Lavado y planchado", icono: "lavanderia" },
    { id: "cocina", texto: "Cocina", icono: "cocina" },
    { id: "ayudanteCocina", texto: "Ayudante de cocina", icono: "olla" },
    { id: "mesero", texto: "Mesero o mesera", icono: "mesero" },
    { id: "caja", texto: "Caja y atención al cliente", icono: "caja" },
    { id: "albanileria", texto: "Albañilería", icono: "albanileria" },
    { id: "electricidad", texto: "Electricidad", icono: "electricidad" },
    { id: "fontaneria", texto: "Fontanería", icono: "fontaneria" },
    { id: "pintura", texto: "Pintura", icono: "pintura" },
    { id: "carpinteria", texto: "Carpintería", icono: "carpinteria" },
    { id: "mantenimiento", texto: "Mantenimiento general", icono: "mantenimiento" },
    { id: "bodega", texto: "Bodega, carga y descarga", icono: "bodega" },
    { id: "motorista", texto: "Motorista", icono: "volante" },
    { id: "repartidor", texto: "Repartidor en moto", icono: "moto" },
    { id: "ninos", texto: "Cuidado de niños", icono: "ninos" },
    { id: "adultos", texto: "Cuidado de adultos mayores", icono: "cuidado" },
    { id: "jardineria", texto: "Jardinería", icono: "jardineria" },
    { id: "vigilancia", texto: "Vigilancia", icono: "vigilancia" },
    { id: "otra", texto: "Otro oficio", icono: "otra" },
  ],

  experiencia: [
    { id: "nueva", texto: "Sin experiencia, con ganas de aprender" },
    { id: "menos1", texto: "Menos de 1 año" },
    { id: "1a3", texto: "De 1 a 3 años" },
    { id: "mas3", texto: "Más de 3 años" },
  ],

  disponibilidad: [
    { id: "completo", texto: "Tiempo completo" },
    { id: "medio", texto: "Medio tiempo" },
    { id: "finde", texto: "Fines de semana" },
    { id: "turnos", texto: "Por turnos o por día" },
  ],

  // "propio: true" cuenta para el filtro "Con transporte propio".
  transporte: [
    { id: "autobus", texto: "Autobús o microbús", icono: "autobus" },
    { id: "moto", texto: "Motocicleta", icono: "moto", propio: true },
    { id: "carro", texto: "Carro propio", icono: "carro", propio: true },
    { id: "bicicleta", texto: "Bicicleta", icono: "bicicleta", propio: true },
    { id: "taxi", texto: "Taxi o aplicación", icono: "taxi" },
    { id: "pie", texto: "A pie", icono: "pie" },
  ],

  relacionReferencia: [
    "Empleador anterior",
    "Cliente",
    "Compañero de trabajo",
    "Otra persona",
  ],

  estadosSolicitud: [
    { id: "nueva", texto: "Nueva" },
    { id: "contactado", texto: "Contactado" },
    { id: "contratado", texto: "Contratado" },
  ],
};
