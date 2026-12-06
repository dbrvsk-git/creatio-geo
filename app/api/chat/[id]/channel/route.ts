import { after } from 'next/server';
import { z } from 'zod';
import { getConversation } from '@/lib/db';
import { handleChannelChoice } from '@/lib/flow';
import { LIMITS, rateLimited } from '@/lib/ratelimit';

const uuid = z.uuid();
const body = z.discriminatedUnion('channel', [
  z.object({ channel: z.literal('chat') }),
  z.object({ channel: z.literal('email') }),
  z.object({
    channel: z.literal('phone'),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 ()-]{9,20}$/, 'Zkontrolujte prosím telefonní číslo.'),
  }),
]);

// POST /api/chat/:id/channel - klient při čekání na tým zvolí, jak chce dostat odpověď
export async function POST(request: Request, ctx: RouteContext<'/api/chat/[id]/channel'>) {
  const { id } = await ctx.params;
  if (!uuid.safeParse(id).success) return Response.json({ error: 'Neplatné ID' }, { status: 400 });

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const phoneIssue = parsed.error.issues.find((i) => i.path[0] === 'phone');
    return Response.json({ error: phoneIssue?.message ?? 'Neplatná volba' }, { status: 400 });
  }
  const limited = await rateLimited(request, LIMITS.channel);
  if (limited) return limited;
  const conversation = await getConversation(id);
  if (!conversation) return Response.json({ error: 'Konverzace nenalezena' }, { status: 404 });
  if (conversation.status === 'closed') {
    return Response.json({ error: 'Tahle konverzace je uzavřená.' }, { status: 409 });
  }

  const phone = parsed.data.channel === 'phone' ? parsed.data.phone : null;
  const { notify } = await handleChannelChoice(id, parsed.data.channel, phone);
  after(notify);
  return Response.json({ ok: true, replyChannel: parsed.data.channel });
}
