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

  /*
    BASE DE DATOS (Supabase). Ver SUPABASE.md para crearla.
    - Con "url" y "clave" llenos: los registros y solicitudes de todas las
      personas llegan a la misma base de datos, y el equipo entra al panel
      con su correo y contraseña.
    - Vacíos: la página funciona como demo; cada navegador guarda solo lo suyo.
    "clave" es la clave PÚBLICA del proyecto ("publishable" o "anon").
    NUNCA pongas aquí la clave secreta ("secret" o "service_role").
  */
  supabase: {
    url: "https://dqaassgrteqjrlqucirl.supabase.co",
    clave: "sb_publishable_aHYzfxLzwP9FiF2cqwbZCw_soBSySsl",
  },

  // Solo en modo demo (sin Supabase): código para entrar al panel (#panel).
  // Cualquiera que mire el código de la página puede leerlo; no protege nada.
  codigoPanel: "taska2026",

  // Los departamentos, municipios y distritos están en js/territorio.js.

  // Rangos de edad. Para registrarse hay que tener 18 años o más.
  edades: [
    { id: "18a24", texto: "De 18 a 24 años" },
    { id: "25a34", texto: "De 25 a 34 años" },
    { id: "35a44", texto: "De 35 a 44 años" },
    { id: "45a54", texto: "De 45 a 54 años" },
    { id: "55mas", texto: "55 años o más" },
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
