-- Carga inicial de 40 árbitros asistentes de Primera División.
-- Ejecutar DESPUÉS de 20261226_asistentes_equipo_arbitral.sql.
-- No elimina ni cambia las designaciones existentes.
ALTER TABLE public.arbitros_asistentes
  ADD COLUMN IF NOT EXISTS fecha_nacimiento date;

INSERT INTO public.arbitros_asistentes (id,nombre,categoria,foto_url,fecha_nacimiento)
VALUES
  ('ignacio-alonso-lopez', 'Ignacio Alonso López', 'Primera División', NULL, '1988-09-01'),
  ('carlos-alvarez-fernandez', 'Carlos Álvarez Fernández', 'Primera División', NULL, '1990-07-16'),
  ('diego-barbero-sevilla', 'Diego Barbero Sevilla', 'Primera División', NULL, '1980-09-24'),
  ('israel-barcena-rodriguez', 'Israel Barcena Rodríguez', 'Primera División', NULL, '1987-12-06'),
  ('ruben-becerril-gomez', 'Rubén Becerril Gómez', 'Primera División', NULL, '1985-05-03'),
  ('fabian-blanco-rodriguez', 'Fabián Blanco Rodriguez', 'Primera División', NULL, '1988-04-07'),
  ('jorge-bueno-mateo', 'Jorge Bueno Mateo', 'Primera División', NULL, '1981-06-10'),
  ('raul-cabanero-martinez', 'Raúl Cabañero Martínez', 'Primera División', NULL, '1981-08-28'),
  ('ruben-campo-hernandez', 'Rubén Campo Hernández', 'Primera División', NULL, '1991-01-17'),
  ('marcos-cerdan-aguilar', 'Marcos Cerdán Aguilar', 'Primera División', NULL, '1991-08-14'),
  ('iker-de-francisco-grijalba', 'Iker De Francisco Grijalba', 'Primera División', NULL, '1991-04-02'),
  ('adrian-diaz-gonzalez', 'Adrián Díaz González', 'Primera División', NULL, '1986-12-30'),
  ('jose-carlos-escuela-melo', 'José Carlos Escuela Melo', 'Primera División', NULL, '1985-04-15'),
  ('alejandro-estevez-iglesias', 'Alejandro Estévez Iglesias', 'Primera División', NULL, '1996-08-20'),
  ('eliana-fernandez-gonzalez', 'Eliana Fernández González', 'Primera División', NULL, '1990-07-06'),
  ('gonzalo-garcia-gonzalez', 'Gonzalo García González', 'Primera División', NULL, '1988-02-01'),
  ('jose-francisco-garcia-lozano', 'José Francisco García Lozano', 'Primera División', NULL, '1991-06-24'),
  ('jose-antonio-garrido-romero', 'José Antonio Garrido Romero', 'Primera División', NULL, '1984-02-28'),
  ('alvaro-granel-peiro', 'Álvaro Granel Peiró', 'Primera División', NULL, '1994-01-30'),
  ('juan-jose-lopez-mir', 'Juan José López Mir', 'Primera División', NULL, '1981-11-26'),
  ('mario-martin-consuegra-diaz', 'Mario Martín-Consuegra Díaz', 'Primera División', NULL, '1995-09-06'),
  ('antonio-ramon-martinez-moreno', 'Antonio Ramón Martínez Moreno', 'Primera División', NULL, '1985-03-25'),
  ('miguel-martinez-munuera', 'Miguel Martínez Munuera', 'Primera División', NULL, '1986-04-08'),
  ('javier-martinez-nicolas', 'Javier Martínez Nicolás', 'Primera División', NULL, '1987-11-04'),
  ('jose-luis-martinez-serrato', 'José Luis Martínez Serrato', 'Primera División', NULL, '1980-09-06'),
  ('ivan-masso-granado', 'Iván Massó Granado', 'Primera División', NULL, '1993-04-27'),
  ('jose-enrique-naranjo-perez', 'José Enrique Naranjo Pérez', 'Primera División', NULL, '1982-04-03'),
  ('angel-nevado-rodriguez', 'Ángel Nevado Rodríguez', 'Primera División', NULL, '1981-11-17'),
  ('abraham-perez-dapia', 'Abraham Pérez Dapía', 'Primera División', NULL, '1997-04-08'),
  ('asier-perez-de-mendiola-gonzalez-de-durana', 'Asier Pérez De Mendiola González De Durana', 'Primera División', NULL, '1991-05-27'),
  ('guadalupe-porras-ayuso', 'Guadalupe Porras Ayuso', 'Primera División', NULL, '1987-07-19'),
  ('inigo-prieto-lopez-de-cerain', 'Iñigo Prieto López De Cerain', 'Primera División', NULL, '1990-04-17'),
  ('ivan-rios-vargas', 'Iván Ríos Vargas', 'Primera División', NULL, '1991-03-21'),
  ('alfredo-rodriguez-moreno', 'Alfredo Rodríguez Moreno', 'Primera División', NULL, '1990-08-04'),
  ('ion-rodriguez-portela', 'Ion Rodríguez Portela', 'Primera División', NULL, '1997-06-02'),
  ('judit-romano-garcia', 'Judit Romano García', 'Primera División', NULL, '1982-12-04'),
  ('diego-sanchez-rojo', 'Diego Sánchez Rojo', 'Primera División', NULL, '1992-09-26'),
  ('diego-santaursula-aguado', 'Diego Santaúrsula Aguado', 'Primera División', NULL, '1991-05-25'),
  ('guillermo-santiago-sacristan', 'Guillermo Santiago Sacristán', 'Primera División', NULL, '1994-11-12'),
  ('julian-villasenor-julian', 'Julián Villaseñor Julián', 'Primera División', NULL, '1994-10-23')
ON CONFLICT (id) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  categoria = EXCLUDED.categoria,
  fecha_nacimiento = EXCLUDED.fecha_nacimiento;
