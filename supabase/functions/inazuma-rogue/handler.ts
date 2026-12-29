// The door Inazuma Rogue uses (InaZurvivors x Inazuma Rogue link). Its players sign in with Firebase: every call carries
// the player's Firebase ID token, checked here against Google's public keys, so no secret is shared between the games.
// Only the uid inside a valid token is used, never one from the body, and the token is neither stored nor logged. No Deno here: tests/inazumaRogueLink.test.ts runs it.
export interface Env {
  /** projectId of the Firebase of Inazuma Rogue */ project: string;
  /** web origins of Inazuma Rogue */ origins: string[];
  /** Google's public keys (JWK) for Firebase tokens */ keys(): Promise<(JsonWebKey & { kid?: string })[]>;
  /** a function of the database, with the service role */ rpc(name: string, args: Record<string, unknown>): Promise<unknown>;
  now?(): number;
}

const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const part = (s: string) => JSON.parse(new TextDecoder().decode(bytes(s)));

/** the player of a valid Firebase ID token, or null. https://firebase.google.com/docs/auth/admin/verify-id-tokens */
export async function firebaseUser(token: string, env: Env): Promise<{ uid: string; anonymous: boolean } | null> {
  try {
    const [h, p, s, more] = token.split('.');
    if (!s || more !== undefined || !env.project) return null;
    const head = part(h), c = part(p), now = (env.now?.() ?? Date.now()) / 1000;
    if (head.alg !== 'RS256') return null;
    const jwk = (await env.keys()).find((k) => k.kid === head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(s), new TextEncoder().encode(`${h}.${p}`))) return null;
    if (c.aud !== env.project || c.iss !== `https://securetoken.google.com/${env.project}`) return null;
    if (!(c.exp > now) || !(c.iat <= now + 60) || !(c.auth_time <= now + 60)) return null;
    if (typeof c.sub !== 'string' || !c.sub || c.sub.length > 128) return null;
    return { uid: c.sub, anonymous: c.firebase?.sign_in_provider === 'anonymous' };
  } catch { return null; }
}

export async function handle(req: Request, env: Env): Promise<Response> {
  const origin = req.headers.get('Origin') ?? '';
  const cors: Record<string, string> = {
    ...(env.origins.includes(origin) ? { 'Access-Control-Allow-Origin': origin } : {}), Vary: 'Origin',
    'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const user = await firebaseUser((req.headers.get('Authorization') ?? '').replace(/^Bearer /i, ''), env);
  if (!user) return json({ error: 'not_signed_in' }, 401);
  // an anonymous account is lost with the browser's data and a new one is free: it can't be linked
  if (user.anonymous) return json({ error: 'needs_account' }, 403);
  const b = await req.json().catch(() => null) as { action?: string; code?: unknown; name?: unknown; event?: unknown; id?: unknown } | null;
  const event = typeof b?.event === 'string' && /^[a-z0-9_-]{3,40}$/.test(b.event) ? b.event : null;
  try {
    switch (b?.action) {
      case 'status': return json(await env.rpc('ir_remote_status', { p_ir_uid: user.uid }));
      case 'link':
        if (typeof b.code !== 'string' || b.code.length > 20) return json({ status: 'invalid' });
        return json(await env.rpc('ir_remote_link', { p_ir_uid: user.uid, p_name: typeof b.name === 'string' ? b.name.slice(0, 40) : '', p_code: b.code }));
      case 'win': return event ? json(await env.rpc('ir_remote_win', { p_ir_uid: user.uid, p_event: event })) : json({ error: 'event' }, 400);
      case 'claim':
        if (typeof b.id !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(b.id)) return json({ error: 'id' }, 400);
        return json(await env.rpc('ir_remote_claim', { p_ir_uid: user.uid, p_id: b.id }));
      default: return json({ error: 'action' }, 400);
    }
  } catch (e) {
    console.error(e);
    return json({ error: 'server' }, 502);
  }
}
