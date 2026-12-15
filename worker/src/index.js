// Punto de entrada del Cloudflare Worker (intermediario de IA, D-007/D-008).
// La clave ANTHROPIC_API_KEY se configura como SECRETO del Worker (panel de Cloudflare o
// `wrangler secret put ANTHROPIC_API_KEY`) por un integrante autorizado. Nunca en el repositorio.
import { createHandler } from './handler.js';

const handle = createHandler({
  async createClient(env) {
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    return new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 60000 });
  },
});

export default {
  fetch: (request, env) => handle(request, env),
};
