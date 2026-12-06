import { after } from 'next/server';
import { z } from 'zod';
import { handleClose } from '@/lib/flow';
import { LIMITS, rateLimited } from '@/lib/ratelimit';

const uuid = z.uuid();

// POST /api/chat/:id/close - klient na webu začíná novou konverzaci, tuhle uzavřeme
export async function POST(request: Request, ctx: RouteContext<'/api/chat/[id]/close'>) {
  const { id } = await ctx.params;
  if (!uuid.safeParse(id).success) return Response.json({ error: 'Neplatné ID' }, { status: 400 });
  const limited = await rateLimited(request, LIMITS.channel);
  if (limited) return limited;

  const { notify } = await handleClose(id);
  after(notify);
  return Response.json({ ok: true });
}
