/*
 * Configuración de Supabase para Lu Nails Queen.
 *
 * IMPORTANTE: estos dos valores NO son la contraseña de Supabase.
 * La anon/publishable key está pensada para usarse en el navegador.
 * Las reglas RLS de Supabase son las que protegen los datos.
 *
 * Completá estos valores cuando creemos el proyecto de Supabase.
 */
window.LU_SUPABASE_CONFIG = {
  url: "https://TU-PROYECTO.supabase.co",
  anonKey: "TU_ANON_OR_PUBLISHABLE_KEY"
};

window.LU_SUPABASE_READY =
  Boolean(
    window.LU_SUPABASE_CONFIG.url &&
    window.LU_SUPABASE_CONFIG.anonKey &&
    !window.LU_SUPABASE_CONFIG.url.includes("TU-PROYECTO") &&
    !window.LU_SUPABASE_CONFIG.anonKey.includes("TU_ANON")
  );
