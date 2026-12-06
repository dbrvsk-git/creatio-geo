import { createHash } from 'node:crypto';
import { takeRateLimit } from './db';

type Rule = { action: string; limit: number; windowSeconds: number; scope: 'ip' | 'global' };

// IP neukládáme v čitelné podobě, jen zkrácený hash.
function clientId(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  return createHash('sha256').update(`creatio:${ip}`).digest('hex').slice(0, 16);
}

export const LIMITS = {
  // nové konverzace: 15 za hodinu z jedné IP (víc lidí v jedné kanceláři sdílí IP) a 60 za hodinu celkem (chrání kvótu Gemini i při útoku z více IP)
  contact: [
    { action: 'contact', limit: 15, windowSeconds: 3600, scope: 'ip' },
    { action: 'contact', limit: 60, windowSeconds: 3600, scope: 'global' },
  ],
  // zprávy v chatu: 20 za 10 minut z jedné IP (k tomu limit 30 zpráv na konverzaci v route)
  chat: [{ action: 'chat', limit: 20, windowSeconds: 600, scope: 'ip' }],
  channel: [{ action: 'channel', limit: 10, windowSeconds: 600, scope: 'ip' }],
} satisfies Record<string, Rule[]>;

/** Vrátí odpověď 429, když je některý limit vyčerpaný, jinak null. */
export async function rateLimited(request: Request, rules: Rule[]): Promise<Response | null> {
  const id = clientId(request);
  for (const r of rules) {
    const key = `${r.action}:${r.scope === 'ip' ? id : 'global'}`;
    if (!(await takeRateLimit(key, r.limit, r.windowSeconds))) {
      console.warn('[ratelimit] limit %s (%s) vyčerpán', r.action, r.scope);
      return Response.json(
        { error: 'Posíláte toho na nás nějak moc najednou. Zkuste to prosím za chvíli znovu.' },
        { status: 429, headers: { 'retry-after': String(r.windowSeconds) } },
      );
    }
  }
  return null;
}
