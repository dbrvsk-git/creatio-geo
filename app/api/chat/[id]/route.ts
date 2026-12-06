import { after } from 'next/server';
import { z } from 'zod';
import { countVisitorMessages, getConversation, getPublicMessages } from '@/lib/db';
import { handleVisitorMessage } from '@/lib/flow';
import { LIMITS, rateLimited } from '@/lib/ratelimit';

const MAX_VISITOR_MESSAGES = 30;
const uuid = z.uuid();

// GET /api/chat/:id?after=123 - polling nových zpráv (např. odpověď po pokynu majitele)
export async function GET(request: Request, ctx: RouteContext<'/api/chat/[id]'>) {
  const { id } = await ctx.params;
  if (!uuid.safeParse(id).success) return Response.json({ error: 'Neplatné ID' }, { status: 400 });

  const conversation = await getConversation(id);
  if (!conversation) return Response.json({ error: 'Konverzace nenalezena' }, { status: 404 });

  const afterId = Number(new URL(request.url).searchParams.get('after') ?? 0) || 0;
  return Response.json({
    status: conversation.status,
    replyChannel: conversation.reply_channel,
    name: conversation.name,
    messages: await getPublicMessages(id, afterId),
  });
}

// POST /api/chat/:id - další zpráva návštěvníka ve vlákně
export async function POST(request: Request, ctx: RouteContext<'/api/chat/[id]'>) {
  const { id } = await ctx.params;
  if (!uuid.safeParse(id).success) return Response.json({ error: 'Neplatné ID' }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = z.object({ message: z.string().trim().min(1).max(2000) }).safeParse(body);
  if (!parsed.success) return Response.json({ error: 'Prázdná zpráva' }, { status: 400 });
  const limited = await rateLimited(request, LIMITS.chat);
  if (limited) return limited;

  const conversation = await getConversation(id);
  if (!conversation) return Response.json({ error: 'Konverzace nenalezena' }, { status: 404 });
  if (conversation.status === 'closed') {
    return Response.json({ error: 'Tahle konverzace je uzavřená. Začněte prosím novou.' }, { status: 409 });
  }
  if ((await countVisitorMessages(id)) >= MAX_VISITOR_MESSAGES) {
    return Response.json(
      { error: 'Tohle vlákno je už hodně dlouhé. Napište nám prosím přes nový formulář.' },
      { status: 429 },
    );
  }

  const { notify } = await handleVisitorMessage(id, parsed.data.message, false);
  after(notify);

  const fresh = await getConversation(id);
  return Response.json({ status: fresh?.status ?? 'agent' });
}
