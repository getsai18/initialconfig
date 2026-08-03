-- Migración: mover configuración de la orden (áreas/actividades/prendas) a
-- una columna JSON única `ordenes.detalles`, eliminando las tablas
-- relacionales orden_areas / orden_area_actividades /
-- orden_area_actividad_opciones / orden_prendas.
--
-- Confirmado con el usuario: estas 4 tablas están vacías en todos los
-- entornos (dev), por lo que no hace falta backfill de datos existentes.
--
-- Ejecutar manualmente contra la BD (Hibernate ddl-auto=update no borra
-- columnas ni tablas por su cuenta).

-- 1. Nueva columna JSON en `ordenes`.
-- Nota: si la app ya se corrió una vez con el nuevo código (Orden.detalles),
-- Hibernate (ddl-auto=update) puede haberla creado ya sola -- en ese caso este
-- ALTER falla con "Duplicate column name" y se puede ignorar sin problema.
ALTER TABLE ordenes ADD COLUMN detalles JSON NULL AFTER observaciones;

-- 2. Eliminar tablas obsoletas (orden importa por las FKs entre ellas).
DROP TABLE IF EXISTS orden_area_actividad_opciones;
DROP TABLE IF EXISTS orden_area_actividades;
DROP TABLE IF EXISTS orden_areas;
DROP TABLE IF EXISTS orden_prendas;
