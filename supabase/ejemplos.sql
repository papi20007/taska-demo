-- =====================================================================
--  taska: perfiles de ejemplo (OPCIONAL)
--  ---------------------------------------------------------------------
--  14 personas inventadas, las mismas del demo, para que la búsqueda no
--  aparezca vacía al probar. Los teléfonos (empiezan con
--  7000) y los documentos (los DUI empiezan con 9000) son falsos.
--  Córrelo una sola vez en el SQL Editor, después de esquema.sql.
--
--  Para borrarlos cuando ya no hagan falta:
--     delete from public.trabajadores where ejemplo;
-- =====================================================================

insert into public.trabajadores
  (creado, nombre, departamento, municipio, distrito, edad, habilidades, otra_habilidad,
   experiencia, disponibilidad, transporte, telefono, documento_tipo, documento_numero,
   ref_nombre, ref_telefono, ref_relacion,
   referencia_confirmada, autoriza, ejemplo)
values
  (now() - interval '20 days', 'María Elena Rivas', 'San Salvador', 'San Salvador Este', 'Soyapango', '35a44', array['limpieza', 'oficinas', 'lavanderia']::text[], null, 'mas3', array['completo']::text[], array['autobus']::text[], '70000101', 'dui', '900001010', 'Ana de Campos', '70000201', 'Empleador anterior', true, true, true),
  (now() - interval '18 days', 'José Antonio Hernández', 'San Salvador', 'San Salvador Centro', 'San Salvador', '45a54', array['albanileria', 'pintura', 'mantenimiento']::text[], null, 'mas3', array['completo', 'especifico']::text[], array['moto']::text[], '70000102', 'dui', '900001020', 'Roberto Alvarado', '70000202', 'Empleador anterior', true, true, true),
  (now() - interval '15 days', 'Ana Gladys Martínez', 'San Salvador', 'San Salvador Centro', 'Mejicanos', '25a34', array['cocina', 'ayudanteCocina']::text[], null, '1a3', array['medio', 'finde']::text[], array['autobus']::text[], '70000103', 'dui', '900001030', 'Lorena Guzmán', '70000203', 'Cliente', true, true, true),
  (now() - interval '14 days', 'Carlos Ernesto López', 'La Libertad', 'La Libertad Sur', 'Santa Tecla', '45a54', array['jardineria', 'mantenimiento']::text[], null, 'mas3', array['completo', 'temporal']::text[], array['carro']::text[], '70000104', 'dui', '900001040', 'Héctor Molina', '70000204', 'Empleador anterior', true, true, true),
  (now() - interval '12 days', 'Rosa Lidia Pérez', 'San Salvador', 'San Salvador Oeste', 'Apopa', '18a24', array['ninos', 'limpieza']::text[], null, 'menos1', array['medio']::text[], array['autobus', 'pie']::text[], '70000105', 'dui', '900001050', null, null, null, false, true, true),
  (now() - interval '10 days', 'Juan Carlos Mejía', 'San Salvador', 'San Salvador Este', 'Ilopango', '25a34', array['bodega', 'motorista']::text[], null, '1a3', array['turnos', 'finde', 'temporal']::text[], array['moto']::text[], '70000106', 'dui', '900001060', 'Marta Orellana', '70000206', 'Compañero de trabajo', true, true, true),
  (now() - interval '8 days', 'Delmy Guadalupe Flores', 'La Libertad', 'La Libertad Este', 'Antiguo Cuscatlán', '55mas', array['adultos', 'cocina', 'limpieza']::text[], null, 'mas3', array['completo', 'medio']::text[], array['autobus']::text[], '70000107', 'dui', '900001070', 'Patricia Linares', '70000207', 'Empleador anterior', true, true, true),
  (now() - interval '6 days', 'Wilfredo Alexander Ramos', 'San Salvador', 'San Salvador Centro', 'Ciudad Delgado', '25a34', array['electricidad', 'fontaneria']::text[], null, '1a3', array['completo', 'especifico']::text[], array['moto']::text[], '70000108', 'dui', '900001080', 'Edwin Castillo', '70000208', 'Empleador anterior', false, true, true),
  (now() - interval '5 days', 'Sandra Marisol Cruz', 'San Salvador', 'San Salvador Sur', 'San Marcos', '18a24', array['mesero', 'caja']::text[], null, 'nueva', array['medio', 'finde', 'temporal']::text[], array['autobus']::text[], '70000109', 'dui', '900001090', null, null, null, false, true, true),
  (now() - interval '4 days', 'Óscar René Portillo', 'Santa Ana', 'Santa Ana Centro', 'Santa Ana', '45a54', array['vigilancia', 'jardineria', 'otra']::text[], 'Afilado de cuchillos', 'mas3', array['turnos']::text[], array['bicicleta']::text[], '70000110', 'dui', '900001100', 'Gerardo Menjívar', '70000210', 'Cliente', true, true, true),
  (now() - interval '2 days', 'Karla Beatriz Aguilar', 'San Miguel', 'San Miguel Centro', 'San Miguel', '25a34', array['caja', 'mesero', 'limpieza']::text[], null, '1a3', array['completo']::text[], array['autobus', 'taxi']::text[], '70000111', 'pasaporte', 'X00000011', 'Silvia Benítez', '70000211', 'Empleador anterior', false, true, true),
  (now() - interval '1 days', 'Mario Ernesto Ventura', 'San Salvador', 'San Salvador Este', 'Soyapango', '18a24', array['carpinteria', 'pintura']::text[], null, 'menos1', array['finde', 'especifico']::text[], array['autobus']::text[], '70000112', 'dui', '900001120', 'Julio Rosales', '70000212', 'Compañero de trabajo', false, true, true),
  (now() - interval '9 days', 'Edgardo Alfonso Chávez', 'San Salvador', 'San Salvador Oeste', 'Apopa', '25a34', array['repartidor', 'bodega']::text[], null, '1a3', array['completo', 'temporal']::text[], array['moto']::text[], '70000113', 'dui', '900001130', 'Ricardo Pineda', '70000213', 'Empleador anterior', true, true, true),
  (now() - interval '7 days', 'Blanca Estela Romero', 'La Libertad', 'La Libertad Sur', 'Santa Tecla', '35a44', array['pisos', 'oficinas']::text[], null, 'mas3', array['turnos']::text[], array['autobus']::text[], '70000114', 'dui', '900001140', 'Norma Escobar', '70000214', 'Cliente', true, true, true);
