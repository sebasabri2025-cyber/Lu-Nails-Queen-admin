# Lu Nails Queen — Admin V2

Esta versión deja preparado un panel para que Lucía pueda administrar el contenido comercial de la web sin editar código.

## Incluye

- Galería de fotos y videos.
- Categorías de galería: crear, editar, ordenar y eliminar cuando no tengan contenido asociado.
- ALT automático a partir del título.
- Nombre de archivo SEO automático para archivos nuevos.
- Estudio separado de la galería, con fotos y videos, título, descripción, ALT, orden, publicación y eliminación.
- Importación de las dos fotos actuales del Estudio a Storage.
- Servicios y precios: alta, edición, orden, publicación/ocultación y eliminación.
- Reseñas: aprobar, editar, rechazar/eliminar.
- Usuarios y roles admin/editor.
- Configuración de contacto, horarios, avisos y promociones.
- Supabase Storage separado para `gallery` y `studio`.
- RLS para que el contenido administrativo solo pueda modificarse desde una cuenta admin.

## Supabase

1. Abrí el proyecto de Supabase.
2. SQL Editor → ejecutá `supabase-schema.sql` completo.
3. Verificá que el usuario administrador exista en Authentication → Users.
4. En `profiles`, asegurate de que ese usuario tenga `role = admin`.
5. No uses nunca una service-role key en el sitio. `supabase-config.js` debe contener solamente la URL pública del proyecto y la publishable/anon key.
6. Subí los archivos del proyecto a GitHub Pages.
7. Entrá a `admin.html` y probá el panel.

## Orden recomendado de prueba

1. Ingreso de administrador.
2. Categorías.
3. Subida de una foto y un video de prueba.
4. Edición/publicación/ocultación y orden.
5. Servicios y precios.
6. Estudio e importación de fotos actuales.
7. Reseñas.
8. Usuarios.
9. Configuración, aviso y promoción.
10. Verificación de la web pública en celular.

## Importante

La generación automática del nombre SEO y ALT ayuda a mantener una carga consistente, pero no garantiza posicionamiento. El SEO depende también del contenido, rendimiento, estructura, enlaces, indexación y experiencia del sitio.
