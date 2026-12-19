/*
  DATOS DE EJEMPLO
  ----------------
  14 personas inventadas para el demo. No son personas reales.
  Los teléfonos son falsos (todos empiezan con 7000).
  "diasAtras" sirve para simular cuándo se registraron.
*/
const DATOS_EJEMPLO = {
  trabajadores: [
    { id: 1, nombre: "María Elena Rivas", zona: "Soyapango", habilidades: ["limpieza", "oficinas", "lavanderia"], experiencia: "mas3", disponibilidad: ["completo"], transporte: ["autobus"], telefono: "70000101", referencia: { nombre: "Ana de Campos", telefono: "70000201", relacion: "Empleador anterior" }, referenciaConfirmada: true, diasAtras: 20 },
    { id: 2, nombre: "José Antonio Hernández", zona: "San Salvador", habilidades: ["albanileria", "pintura", "mantenimiento"], experiencia: "mas3", disponibilidad: ["completo", "turnos"], transporte: ["moto"], telefono: "70000102", referencia: { nombre: "Roberto Alvarado", telefono: "70000202", relacion: "Empleador anterior" }, referenciaConfirmada: true, diasAtras: 18 },
    { id: 3, nombre: "Ana Gladys Martínez", zona: "Mejicanos", habilidades: ["cocina", "ayudanteCocina"], experiencia: "1a3", disponibilidad: ["medio", "finde"], transporte: ["autobus"], telefono: "70000103", referencia: { nombre: "Lorena Guzmán", telefono: "70000203", relacion: "Cliente" }, referenciaConfirmada: true, diasAtras: 15 },
    { id: 4, nombre: "Carlos Ernesto López", zona: "Santa Tecla", habilidades: ["jardineria", "mantenimiento"], experiencia: "mas3", disponibilidad: ["completo"], transporte: ["carro"], telefono: "70000104", referencia: { nombre: "Héctor Molina", telefono: "70000204", relacion: "Empleador anterior" }, referenciaConfirmada: true, diasAtras: 14 },
    { id: 5, nombre: "Rosa Lidia Pérez", zona: "Apopa", habilidades: ["ninos", "limpieza"], experiencia: "menos1", disponibilidad: ["medio"], transporte: ["autobus", "pie"], telefono: "70000105", referencia: null, referenciaConfirmada: false, diasAtras: 12 },
    { id: 6, nombre: "Juan Carlos Mejía", zona: "Ilopango", habilidades: ["bodega", "motorista"], experiencia: "1a3", disponibilidad: ["turnos", "finde"], transporte: ["moto"], telefono: "70000106", referencia: { nombre: "Marta Orellana", telefono: "70000206", relacion: "Compañero de trabajo" }, referenciaConfirmada: true, diasAtras: 10 },
    { id: 7, nombre: "Delmy Guadalupe Flores", zona: "Antiguo Cuscatlán", habilidades: ["adultos", "cocina", "limpieza"], experiencia: "mas3", disponibilidad: ["completo", "medio"], transporte: ["autobus"], telefono: "70000107", referencia: { nombre: "Patricia Linares", telefono: "70000207", relacion: "Empleador anterior" }, referenciaConfirmada: true, diasAtras: 8 },
    { id: 8, nombre: "Wilfredo Alexander Ramos", zona: "Ciudad Delgado", habilidades: ["electricidad", "fontaneria"], experiencia: "1a3", disponibilidad: ["completo"], transporte: ["moto"], telefono: "70000108", referencia: { nombre: "Edwin Castillo", telefono: "70000208", relacion: "Empleador anterior" }, referenciaConfirmada: false, diasAtras: 6 },
    { id: 9, nombre: "Sandra Marisol Cruz", zona: "San Marcos", habilidades: ["mesero", "caja"], experiencia: "nueva", disponibilidad: ["medio", "finde"], transporte: ["autobus"], telefono: "70000109", referencia: null, referenciaConfirmada: false, diasAtras: 5 },
    { id: 10, nombre: "Óscar René Portillo", zona: "Santa Ana", habilidades: ["vigilancia", "jardineria", "otra"], otraHabilidad: "Limpieza de piscinas", experiencia: "mas3", disponibilidad: ["turnos"], transporte: ["bicicleta"], telefono: "70000110", referencia: { nombre: "Gerardo Menjívar", telefono: "70000210", relacion: "Cliente" }, referenciaConfirmada: true, diasAtras: 4 },
    { id: 11, nombre: "Karla Beatriz Aguilar", zona: "San Miguel", habilidades: ["caja", "mesero", "limpieza"], experiencia: "1a3", disponibilidad: ["completo"], transporte: ["autobus", "taxi"], telefono: "70000111", referencia: { nombre: "Silvia Benítez", telefono: "70000211", relacion: "Empleador anterior" }, referenciaConfirmada: false, diasAtras: 2 },
    { id: 12, nombre: "Mario Ernesto Ventura", zona: "Soyapango", habilidades: ["carpinteria", "pintura"], experiencia: "menos1", disponibilidad: ["finde", "turnos"], transporte: ["autobus"], telefono: "70000112", referencia: { nombre: "Julio Rosales", telefono: "70000212", relacion: "Compañero de trabajo" }, referenciaConfirmada: false, diasAtras: 1 },
    { id: 13, nombre: "Edgardo Alfonso Chávez", zona: "Apopa", habilidades: ["repartidor", "bodega"], experiencia: "1a3", disponibilidad: ["completo", "turnos"], transporte: ["moto"], telefono: "70000113", referencia: { nombre: "Ricardo Pineda", telefono: "70000213", relacion: "Empleador anterior" }, referenciaConfirmada: true, diasAtras: 9 },
    { id: 14, nombre: "Blanca Estela Romero", zona: "Santa Tecla", habilidades: ["pisos", "oficinas"], experiencia: "mas3", disponibilidad: ["turnos"], transporte: ["autobus"], telefono: "70000114", referencia: { nombre: "Norma Escobar", telefono: "70000214", relacion: "Cliente" }, referenciaConfirmada: true, diasAtras: 7 },
  ],

  // Dos solicitudes de ejemplo para que el panel no aparezca vacío.
  solicitudes: [
    { id: 1, trabajadorId: 2, empresa: "Empresa de ejemplo A", telefonoEmpresa: "70000301", puesto: "Albañil para remodelación", salario: "420", periodo: "al mes", fecha: "", estado: "contactado", diasAtras: 3 },
    { id: 2, trabajadorId: 7, empresa: "Empresa de ejemplo B", telefonoEmpresa: "70000302", puesto: "Cuidado de adulto mayor", salario: "25", periodo: "por día", fecha: "", estado: "nueva", diasAtras: 1 },
  ],
};
