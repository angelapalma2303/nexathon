// Configuración pública de la app (data/config.json). Nunca contiene secretos.
let promesa = null;
export function config() {
  promesa ??= fetch(new URL('../../data/config.json', import.meta.url), { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}));
  return promesa;
}
