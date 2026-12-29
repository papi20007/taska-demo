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
    - icono: el nombre de un dibujo en js/iconos.js.
    - tambien: otras palabras con las que la gente busca ese oficio
      (por ejemplo "plomero" encuentra "Fontanería"). No se ven en pantalla.
    - comun: true → se ve de entrada. Los demás aparecen al buscar
      o al tocar "Ver todos los oficios".
  */
  habilidades: [
    // Limpieza y hogar
    { id: "limpieza", texto: "Limpieza general", icono: "limpieza", tambien: "limpiar aseo ordenanza", comun: true },
    { id: "oficinas", texto: "Limpieza de oficinas", icono: "oficinas", tambien: "ordenanza aseo", comun: true },
    { id: "domestico", texto: "Oficios domésticos", icono: "casa", tambien: "empleada domestica muchacha casa hogar limpieza", comun: true },
    { id: "hotel", texto: "Limpieza de habitaciones de hotel", icono: "cama", tambien: "camarera mucama housekeeping" },
    { id: "pisos", texto: "Pulido de pisos", icono: "pisos", tambien: "pulidor encerado", comun: true },
    { id: "vidriosLimpieza", texto: "Limpieza de vidrios y ventanas", icono: "ventana", tambien: "limpiavidrios" },
    { id: "muebles", texto: "Lavado de muebles y alfombras", icono: "sofa", tambien: "sillones tapiceria limpieza" },
    { id: "piscinas", texto: "Limpieza de piscinas", icono: "piscina", tambien: "piscinero alberca" },
    { id: "fumigacion", texto: "Fumigación y control de plagas", icono: "rociador", tambien: "fumigador insectos cucarachas ratones" },
    { id: "lavanderia", texto: "Lavado y planchado", icono: "lavanderia", tambien: "lavandera planchar ropa", comun: true },
    { id: "reciclaje", texto: "Reciclaje y recolección de basura", icono: "reciclaje", tambien: "reciclador desechos" },
    // Cocina y comida
    { id: "cocina", texto: "Cocina", icono: "cocina", tambien: "cocinero cocinera chef", comun: true },
    { id: "ayudanteCocina", texto: "Ayudante de cocina", icono: "olla", tambien: "auxiliar cocinero", comun: true },
    { id: "mesero", texto: "Mesero o mesera", icono: "mesero", tambien: "camarero restaurante", comun: true },
    { id: "pupusas", texto: "Pupusas y tortillas", icono: "pupusa", tambien: "pupusera tortillera", comun: true },
    { id: "panaderia", texto: "Panadería", icono: "pan", tambien: "panadero" },
    { id: "pasteleria", texto: "Pastelería y repostería", icono: "pastel", tambien: "pastelero repostero postres" },
    { id: "comidaRapida", texto: "Comida rápida", icono: "hamburguesa", tambien: "hamburguesas pizza" },
    { id: "parrilla", texto: "Parrilla y asados", icono: "fuego", tambien: "parrillero carne" },
    { id: "carniceria", texto: "Carnicería", icono: "cuchillo", tambien: "carnicero destazador" },
    { id: "barista", texto: "Preparación de café", icono: "taza", tambien: "barista cafeteria" },
    { id: "bar", texto: "Bar y coctelería", icono: "copa", tambien: "bartender cantinero" },
    { id: "lavaplatos", texto: "Lavado de platos", icono: "plato", tambien: "lavaplatos" },
    { id: "banquetes", texto: "Banquetes y comida para eventos", icono: "mesero", tambien: "catering" },
    // Construcción e instalaciones
    { id: "albanileria", texto: "Albañilería", icono: "albanileria", tambien: "albañil construccion", comun: true },
    { id: "ayudanteObra", texto: "Ayudante de construcción", icono: "casco", tambien: "ayudante albañil obra peon", comun: true },
    { id: "maestroObra", texto: "Maestro de obra", icono: "casco", tambien: "encargado construccion" },
    { id: "electricidad", texto: "Electricidad", icono: "electricidad", tambien: "electricista", comun: true },
    { id: "fontaneria", texto: "Fontanería", icono: "fontaneria", tambien: "fontanero plomero plomeria tuberias", comun: true },
    { id: "pintura", texto: "Pintura", icono: "pintura", tambien: "pintor casas", comun: true },
    { id: "carpinteria", texto: "Carpintería", icono: "carpinteria", tambien: "carpintero ebanista madera", comun: true },
    { id: "soldadura", texto: "Soldadura", icono: "soldadura", tambien: "soldador", comun: true },
    { id: "herreria", texto: "Herrería, portones y balcones", icono: "porton", tambien: "herrero hierro" },
    { id: "estructuras", texto: "Estructuras metálicas", icono: "viga", tambien: "metal armador" },
    { id: "techos", texto: "Techos e impermeabilización", icono: "techo", tambien: "techador goteras lamina" },
    { id: "tablaRoca", texto: "Tabla roca y cielo falso", icono: "panel", tambien: "tablayeso gypsum" },
    { id: "ceramica", texto: "Instalación de pisos y cerámica", icono: "cuadricula", tambien: "enchapador azulejos" },
    { id: "vidrioAluminio", texto: "Vidrio y aluminio", icono: "ventana", tambien: "vidriero ventanas" },
    { id: "cerrajeria", texto: "Cerrajería", icono: "llave", tambien: "cerrajero chapas llaves" },
    { id: "excavacion", texto: "Excavación y demolición", icono: "pala", tambien: "zanjas" },
    { id: "maquinaria", texto: "Operación de maquinaria pesada", icono: "excavadora", tambien: "operador retroexcavadora tractor" },
    { id: "aire", texto: "Aire acondicionado y refrigeración", icono: "nieve", tambien: "tecnico refrigeradora" },
    { id: "solares", texto: "Instalación de paneles solares", icono: "sol", tambien: "energia solar" },
    { id: "camaras", texto: "Cámaras de seguridad y alarmas", icono: "camaraSeguridad", tambien: "instalador vigilancia" },
    { id: "internet", texto: "Instalación de internet y cable", icono: "antena", tambien: "instalador redes tecnico" },
    // Reparación y mantenimiento
    { id: "mantenimiento", texto: "Mantenimiento general", icono: "mantenimiento", tambien: "reparaciones todologo mil usos", comun: true },
    { id: "electrodomesticos", texto: "Reparación de electrodomésticos", icono: "lavadora", tambien: "tecnico lavadoras refrigeradoras" },
    { id: "computadoras", texto: "Reparación de computadoras", icono: "computadora", tambien: "tecnico informatica" },
    { id: "celulares", texto: "Reparación de celulares", icono: "telefono", tambien: "tecnico telefonos" },
    { id: "armado", texto: "Armado de muebles", icono: "destornillador", tambien: "armar muebles" },
    { id: "tapiceria", texto: "Tapicería", icono: "sofa", tambien: "tapicero" },
    { id: "barnizado", texto: "Barnizado y restauración de muebles", icono: "pintura", tambien: "barniz laqueado" },
    { id: "zapateria", texto: "Reparación de zapatos", icono: "zapato", tambien: "zapatero" },
    // Vehículos y transporte
    { id: "motorista", texto: "Motorista", icono: "volante", tambien: "chofer conductor", comun: true },
    { id: "repartidor", texto: "Repartidor en moto", icono: "moto", tambien: "delivery motociclista", comun: true },
    { id: "camion", texto: "Conducción de camión o rastra", icono: "camion", tambien: "motorista chofer trailero rastrero" },
    { id: "pasajeros", texto: "Transporte de pasajeros", icono: "autobus", tambien: "motorista microbus chofer" },
    { id: "montacargas", texto: "Operación de montacargas", icono: "montacargas", tambien: "montacarguista" },
    { id: "mudanzas", texto: "Mudanzas y fletes", icono: "camion", tambien: "acarreo" },
    { id: "mensajeria", texto: "Mensajería y trámites", icono: "sobre", tambien: "mensajero" },
    { id: "mecanica", texto: "Mecánica automotriz", icono: "engranaje", tambien: "mecanico carros taller", comun: true },
    { id: "mecanicaMotos", texto: "Mecánica de motos", icono: "moto", tambien: "mecanico motocicletas" },
    { id: "electricidadAuto", texto: "Electricidad automotriz", icono: "bateria", tambien: "electricista carros" },
    { id: "enderezado", texto: "Enderezado y pintura de carros", icono: "carro", tambien: "enderezador taller" },
    { id: "llantas", texto: "Reparación de llantas", icono: "llanta", tambien: "llantero llanteria" },
    { id: "lavadoCarros", texto: "Lavado de carros", icono: "carro", tambien: "carwash car wash" },
    { id: "bicicletas", texto: "Reparación de bicicletas", icono: "bicicleta", tambien: "mecanico" },
    // Bodega, fábrica y costura
    { id: "bodega", texto: "Bodega, carga y descarga", icono: "bodega", tambien: "bodeguero cargador estibador", comun: true },
    { id: "inventario", texto: "Inventario y control de bodega", icono: "lista", tambien: "bodeguero" },
    { id: "empaque", texto: "Empaque y etiquetado", icono: "bodega", tambien: "empacador" },
    { id: "operario", texto: "Operario de fábrica", icono: "fabrica", tambien: "maquila produccion industria" },
    { id: "costura", texto: "Costura y confección", icono: "hilo", tambien: "costurera maquila modista", comun: true },
    { id: "sastreria", texto: "Sastrería y arreglos de ropa", icono: "tijeras", tambien: "sastre" },
    { id: "bordado", texto: "Bordado y tejido", icono: "hilo", tambien: "bordadora" },
    { id: "serigrafia", texto: "Serigrafía e impresión", icono: "impresora", tambien: "imprenta estampado" },
    // Ventas y oficina
    { id: "caja", texto: "Caja y atención al cliente", icono: "caja", tambien: "cajero cajera", comun: true },
    { id: "ventas", texto: "Ventas en tienda", icono: "etiqueta", tambien: "vendedor vendedora dependiente", comun: true },
    { id: "ventasCalle", texto: "Ventas a domicilio o en ruta", icono: "maletin", tambien: "vendedor rutero" },
    { id: "promocion", texto: "Promoción de productos", icono: "megafono", tambien: "impulsadora impulsador promotor volantes" },
    { id: "estantes", texto: "Acomodo en supermercado", icono: "estante", tambien: "gondolero estantes productos" },
    { id: "recepcion", texto: "Recepción", icono: "campana", tambien: "recepcionista" },
    { id: "asistencia", texto: "Asistencia administrativa", icono: "documento", tambien: "secretaria secretario oficina" },
    { id: "contable", texto: "Auxiliar contable", icono: "calculadora", tambien: "contador contabilidad" },
    { id: "digitacion", texto: "Digitación de datos", icono: "computadora", tambien: "digitador" },
    { id: "llamadas", texto: "Atención telefónica", icono: "audifonos", tambien: "call center teleoperador" },
    { id: "cobros", texto: "Cobros", icono: "moneda", tambien: "cobrador" },
    { id: "encuestas", texto: "Encuestas", icono: "lista", tambien: "encuestador" },
    { id: "redes", texto: "Manejo de redes sociales", icono: "telefono", tambien: "community manager" },
    { id: "diseno", texto: "Diseño gráfico", icono: "lapiz", tambien: "diseñador" },
    // Cuidado de personas y mascotas
    { id: "ninos", texto: "Cuidado de niños", icono: "ninos", tambien: "niñera nana", comun: true },
    { id: "adultos", texto: "Cuidado de adultos mayores", icono: "cuidado", tambien: "cuidador cuidadora ancianos", comun: true },
    { id: "enfermos", texto: "Cuidado de personas enfermas", icono: "cruz", tambien: "cuidador cuidadora" },
    { id: "enfermeria", texto: "Enfermería", icono: "cruz", tambien: "enfermero enfermera" },
    { id: "mascotas", texto: "Cuidado y paseo de mascotas", icono: "huella", tambien: "perros gatos" },
    { id: "banoMascotas", texto: "Baño y corte de mascotas", icono: "huella", tambien: "grooming perros" },
    // Belleza y bienestar
    { id: "peluqueria", texto: "Peluquería", icono: "tijeras", tambien: "peluquero estilista salon cabello", comun: true },
    { id: "barberia", texto: "Barbería", icono: "navaja", tambien: "barbero" },
    { id: "unas", texto: "Manicure y pedicure", icono: "brillo", tambien: "manicurista uñas" },
    { id: "maquillaje", texto: "Maquillaje", icono: "labial", tambien: "maquillista" },
    { id: "cejas", texto: "Cejas y pestañas", icono: "ojo", tambien: "pestañista" },
    { id: "masajes", texto: "Masajes", icono: "mano", tambien: "masajista" },
    { id: "entrenamiento", texto: "Entrenamiento físico", icono: "pesa", tambien: "entrenador gimnasio" },
    // Campo y plantas
    { id: "jardineria", texto: "Jardinería", icono: "jardineria", tambien: "jardinero grama", comun: true },
    { id: "poda", texto: "Poda y tala de árboles", icono: "arbol", tambien: "podador" },
    { id: "vivero", texto: "Vivero y cultivo de plantas", icono: "jardineria", tambien: "viverista" },
    { id: "agricultura", texto: "Agricultura y siembra", icono: "espiga", tambien: "agricultor jornalero campo milpa" },
    { id: "cafe", texto: "Corta de café", icono: "cafe", tambien: "cortador cortadora cosecha" },
    { id: "ganado", texto: "Cuidado de ganado", icono: "vaca", tambien: "ganadero ordeño vaquero" },
    { id: "granja", texto: "Trabajo en granja avícola", icono: "huevo", tambien: "pollos gallinas" },
    { id: "pesca", texto: "Pesca", icono: "pez", tambien: "pescador" },
    // Seguridad
    { id: "vigilancia", texto: "Vigilancia", icono: "vigilancia", tambien: "vigilante seguridad guardia", comun: true },
    { id: "porteria", texto: "Portería y control de entrada", icono: "puerta", tambien: "portero" },
    // Eventos, enseñanza y arte
    { id: "montaje", texto: "Montaje de eventos y toldos", icono: "toldo", tambien: "sillas mesas" },
    { id: "decoracion", texto: "Decoración de eventos", icono: "globo", tambien: "decorador fiestas" },
    { id: "animacion", texto: "Animación de fiestas", icono: "globo", tambien: "animador payaso piñata" },
    { id: "sonido", texto: "Sonido e iluminación", icono: "parlante", tambien: "dj discomovil" },
    { id: "musica", texto: "Música para eventos", icono: "nota", tambien: "musico cantante" },
    { id: "fotografia", texto: "Fotografía y video", icono: "camara", tambien: "fotografo camarografo" },
    { id: "clases", texto: "Clases y refuerzo escolar", icono: "libro", tambien: "maestro profesor tutor" },
    { id: "idiomas", texto: "Clases de idiomas", icono: "libro", tambien: "ingles maestro profesor" },
    { id: "turismo", texto: "Guía de turismo", icono: "ubicacion", tambien: "guia turistico" },
    { id: "rotulos", texto: "Rótulos y murales", icono: "pincel", tambien: "rotulista" },
    { id: "artesanias", texto: "Artesanías", icono: "jarron", tambien: "artesano" },
    { id: "otra", texto: "Otro oficio", icono: "otra" },
  ],

  // Cuántos oficios puede elegir una persona. La base de datos acepta hasta 30.
  maximoOficios: 30,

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
    { id: "temporal", texto: "Trabajos temporales" },
    { id: "especifico", texto: "Trabajos específicos" },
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

  // Documentos de identidad que acepta el registro.
  documentos: [
    { id: "dui", texto: "DUI" },
    { id: "pasaporte", texto: "Pasaporte" },
  ],

  // Fecha de la última versión de las condiciones (js/pantallas/condiciones.js).
  // Cámbiala cada vez que cambies ese texto: se guarda con cada aceptación.
  condicionesFecha: "2026-12-28",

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
