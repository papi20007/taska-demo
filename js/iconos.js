/*
  ÍCONOS
  ------
  Dibujos sencillos en SVG, de un solo color (toman el color del texto).
  Uso: icono("limpieza")
*/
const ICONOS = {
  // Oficios
  limpieza: '<path d="M8 11l1-3h5l1 3v9a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z"/><path d="M10 8V5h5l2 2"/><path d="M19.5 4h.01M21 7h.01M19.5 10h.01"/>',
  oficinas: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/><path d="M11 21v-3h2v3"/>',
  pisos: '<path d="M12 3v9"/><path d="M8.5 3h7"/><path d="M9 12h6v2H9z"/><ellipse cx="12" cy="18" rx="8" ry="3"/>',
  lavanderia: '<path d="M8.5 3L3 6l2 4 3-1v12h8V9l3 1 2-4-5.5-3a3.5 3.5 0 0 1-7 0z"/>',
  cocina: '<path d="M6 14a4 4 0 0 1-.6-7.9A4.5 4.5 0 0 1 12 4a4.5 4.5 0 0 1 6.6 2.1A4 4 0 0 1 18 14v6H6z"/><path d="M6 17h12"/>',
  olla: '<path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M2 10h20"/><path d="M9 7c0-1.5 1.5-1.5 1.5-3M14 7c0-1.5 1.5-1.5 1.5-3"/>',
  mesero: '<path d="M4 16a8 8 0 0 1 16 0"/><path d="M2 16h20"/><path d="M12 6v2"/><path d="M5 19.5h14"/>',
  caja: '<rect x="3" y="10" width="18" height="10" rx="2"/><path d="M6 10V4h9v6"/><path d="M9 7h3"/><path d="M7 14h2M11 14h2M15 14h2M7 17h10"/>',
  albanileria: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.6M9 14.3V19"/>',
  electricidad: '<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/>',
  fontaneria: '<path d="M3 10h9a4 4 0 0 1 4 4v1.5"/><path d="M3 7v6.5"/><path d="M8 7h4M10 7V4"/><path d="M16 19v1.5"/>',
  pintura: '<rect x="3" y="3" width="15" height="6" rx="1.5"/><path d="M18 6h2.5v5H11v3"/><rect x="9.5" y="14" width="3" height="7" rx="1"/>',
  carpinteria: '<path d="M14.5 3.5l6 6-2 2-6-6z"/><path d="M13 8L4 17a1.4 1.4 0 0 0 0 2l1 1a1.4 1.4 0 0 0 2 0l9-9"/>',
  mantenimiento: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5l3 3 5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  bodega: '<path d="M3 7.5l9-4.5 9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5"/><path d="M12 12v9"/><path d="M7.5 5.2l9 4.6"/>',
  volante: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M3.5 10.5h6M14.5 10.5h6M12 14.5V21"/>',
  ninos: '<circle cx="12" cy="9" r="5.5"/><path d="M12 14.5l-1 1.5h2z"/><path d="M12 16c0 2-2 2.5-2 5"/>',
  cuidado: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
  jardineria: '<path d="M12 21v-9"/><path d="M12 12C12 8 9 5 5 5c0 4 3 7 7 7z"/><path d="M12 15c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M7 21h10"/>',
  vigilancia: '<circle cx="12" cy="12" r="9"/><path d="M12 6.8l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z"/>',
  otra: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',

  // Medios de transporte
  autobus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16"/><path d="M7 18v3M17 18v3"/><path d="M8 14.5h.01M16 14.5h.01"/>',
  moto: '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5L9.5 10h4.5l4.5 6.5"/><path d="M14 10l-1.2-3.5H16"/><path d="M9.5 10l2.5 6.5h2"/>',
  carro: '<path d="M5 17H3v-5l2.2-5h13.6L21 12v5h-2"/><path d="M3 12h18"/><path d="M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  bicicleta: '<circle cx="5.5" cy="16" r="3.5"/><circle cx="18.5" cy="16" r="3.5"/><path d="M5.5 16L9 9h6.5l3 7"/><path d="M9 9l3 7 3.5-7"/><path d="M7.5 6h3"/>',
  taxi: '<path d="M5 17H3v-5l2.2-5h13.6L21 12v5h-2"/><path d="M3 12h18"/><path d="M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M10 7V4h4v3"/>',
  pie: '<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6-2-3 1-4 4 3 3 1"/><path d="M12 15l3 6"/><path d="M11 8l-3 2-1 3"/>',

  // Interfaz
  confirmado: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  ubicacion: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  atras: '<path d="M15 18l-6-6 6-6"/>',
  adelante: '<path d="M9 6l6 6-6 6"/>',
  camara: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  maletin: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>',
  buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  telefono: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  alerta: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
  flecha: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  llamada: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  filtro: '<path d="M4 6h16M7 12h10M10 18h4"/>',
};

function icono(nombre, clase) {
  return (
    '<svg class="icono ' + (clase || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    (ICONOS[nombre] || ICONOS.otra) +
    "</svg>"
  );
}
