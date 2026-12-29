// Edge function of the link with Inazuma Rogue (handler.ts). Deploy WITHOUT Supabase's own JWT check, because the token is
// Firebase's and handler.ts verifies it: supabase functions deploy inazuma-rogue --no-verify-jwt
// Their projectId and web origin (given by their author, not secret) are below; the secrets IR_FIREBASE_PROJECT and
// IR_ORIGINS (separated by commas) replace them without a new deploy.
import { handle } from './handler.ts';

const JWKS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let cache: { keys: (JsonWebKey & { kid?: string })[]; until: number } | null = null;

const url = Deno.env.get('SUPABASE_URL')!, service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const env = {
  project: Deno.env.get('IR_FIREBASE_PROJECT') ?? 'inazuma-rogue',
  origins: (Deno.env.get('IR_ORIGINS') ?? 'https://franmndezzzz.github.io').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean),
  async keys() {
    if (cache && cache.until > Date.now()) return cache.keys;
    const r = await fetch(JWKS);
    if (!r.ok) throw new Error(`jwks ${r.status}`);
    const age = Number(/max-age=(\d+)/.exec(r.headers.get('cache-control') ?? '')?.[1] ?? 3600);
    cache = { keys: (await r.json()).keys, until: Date.now() + age * 1000 };
    return cache.keys;
  },
  async rpc(name: string, args: Record<string, unknown>) {
    const r = await fetch(`${url}/rest/v1/rpc/${name}`, {
      method: 'POST', headers: { apikey: service, Authorization: `Bearer ${service}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args),
    });
    if (!r.ok) throw new Error(`${name} ${r.status} ${await r.text()}`);
    return r.json();
  },
};
Deno.serve((req) => handle(req, env));
