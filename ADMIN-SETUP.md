# Panel de administración — Lu Nails Queen

Esta versión incorpora la base del panel privado para administrar la galería y las reseñas.

## Qué incluye

- `admin.html`: panel privado.
- `admin.js`: login, galería, reseñas y usuarios.
- `admin.css`: diseño responsive del panel.
- `supabase-config.js`: configuración pública de Supabase.
- `supabase-schema.sql`: tablas, RLS, Storage y trigger de usuarios.
- La página pública puede leer la galería publicada y las reseñas aprobadas desde Supabase.
- Las clientas pueden enviar reseñas; quedan pendientes hasta aprobación.

## Configuración de Supabase

1. Crear un proyecto en Supabase.
2. Abrir SQL Editor y ejecutar `supabase-schema.sql`.
3. Crear el primer usuario administrador desde Authentication > Users.
4. En Table Editor > profiles, cambiar su `role` a `admin`.
5. Copiar la URL del proyecto y la anon/publishable key en `supabase-config.js`.
6. Subir los cambios a GitHub Pages.
7. Abrir `admin.html` para ingresar.

## Seguridad

No colocar una service-role key en `supabase-config.js` ni en ningún archivo público. La configuración del navegador debe usar únicamente la anon/publishable key y las políticas RLS de Supabase.

## Flujo de uso

- Administrador entra a `/admin.html`.
- Galería: subir, editar, publicar/ocultar y eliminar contenido.
- Reseñas: revisar, editar, aprobar o rechazar.
- Usuarios: crear usuarios y cambiar entre `editor` y `admin`.

La creación de usuarios desde el panel utiliza un cliente secundario sin sesión persistente para no cerrar la sesión del administrador.
