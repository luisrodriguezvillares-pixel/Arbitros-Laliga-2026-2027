-- Actualizar los nombres de los silbatos en Supabase sin modificar imágenes.
-- Las fichas y el Kit Selector consultan public.arbitros.silbato.
-- Advertencia: sobrescribe los valores anteriores de 'silbato'.
BEGIN;
UPDATE public.arbitros SET silbato = 'Silbato Molten Valkeen unido por sus arandelas a un agarre para los dedos negro' WHERE nombre_apellidos = 'Adrián Cordero Vega';
UPDATE public.arbitros SET silbato = 'Silbatos FOX-40 Classic negro y amarillo unidos por sus arandelas pequeñas' WHERE nombre_apellidos = 'Alejandro Hernández Hernández';
UPDATE public.arbitros SET silbato = 'Silbatos FOX-40 Classic negros (dos), unidos por sus arandelas pequeñas' WHERE nombre_apellidos = 'Alejandro Quintero González';
UPDATE public.arbitros SET silbato = 'Silbato FOX-40 Classic negro unido por sus arandelas a un agarre para los dedos negro' WHERE nombre_apellidos = 'Carlos Muñiz Muñoz';
UPDATE public.arbitros SET silbato = 'Silbato Molten Valkeen unido por sus arandelas a un silbato FOX-40 Sonik Blast CMG' WHERE nombre_apellidos = 'César Soto Grado';
UPDATE public.arbitros SET silbato = 'Silbato FOX-40 Classic negro' WHERE nombre_apellidos = 'Francisco José Hernández Maeso';
UPDATE public.arbitros SET silbato = 'Silbatos FOX-40 Classic morado y azul unidos por una arandela' WHERE nombre_apellidos = 'Isidro Díaz de Mera Escuderos';
UPDATE public.arbitros SET silbato = 'Silbato FOX-40 Sonik Blast CMG negro unido por su arandela a un agarre negro' WHERE nombre_apellidos = 'Javier Alberola Rojas';
UPDATE public.arbitros SET silbato = 'Silbato Molten Valkeen unido por su arandela a una cuerda con mosquetón negro' WHERE nombre_apellidos = 'Jesús Gil Manzano';
UPDATE public.arbitros SET silbato = 'Silbato FOX-40 Classic blanco unido por su arandela a una cuerda marrón' WHERE nombre_apellidos = 'Jon Ander González Esteban';
UPDATE public.arbitros SET silbato = 'Silbato Molten Valkeen unido por sus arandelas a un agarre para los dedos negro' WHERE nombre_apellidos = 'José Luis Munuera Montero';
UPDATE public.arbitros SET silbato = 'Silbato FOX-40 Classic negro unido por su arandela a una cuerda negra con bola de metal ajustable' WHERE nombre_apellidos = 'José María Sánchez Martínez';
UPDATE public.arbitros SET silbato = 'Silbato FOX-40 Classic negro unido por su arandela a una cuerda negra' WHERE nombre_apellidos = 'Juan Martínez Munuera';
UPDATE public.arbitros SET silbato = 'Silbato Molten Valkeen con una arandela grande' WHERE nombre_apellidos = 'Luis Bestard Servera';
UPDATE public.arbitros SET silbato = 'Silbato FOX-40 Classic amarillo, negro o neón' WHERE nombre_apellidos = 'Manuel Jesús Orellana Cid';
UPDATE public.arbitros SET silbato = 'Silbato Molten Valkeen unido por sus arandelas a un agarre para los dedos negro' WHERE nombre_apellidos = 'Mateo Busquets Ferrer';
UPDATE public.arbitros SET silbato = 'Silbato Molten Valkeen' WHERE nombre_apellidos = 'Miguel Ángel Ortiz Arias';
UPDATE public.arbitros SET silbato = 'Silbato Molten Valkeen unido por sus arandelas a un agarre para los dedos negro' WHERE nombre_apellidos = 'Miguel Sesma Espinosa';
UPDATE public.arbitros SET silbato = 'Silbato Molten Valkeen unido por sus arandelas a un agarre para los dedos negro' WHERE nombre_apellidos = 'Ricardo de Burgos Bengoetxea';
UPDATE public.arbitros SET silbato = 'Silbato Molten Valkeen con una arandela grande' WHERE nombre_apellidos = 'Víctor García Verdura';
COMMIT;
