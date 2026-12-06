import { after } from 'next/server';
import { z } from 'zod';
import { LIMITS, rateLimited } from '@/lib/ratelimit';
import { createConversation, getConversation, getPublicMessages } from '@/lib/db';
import { handleVisitorMessage } from '@/lib/flow';

const schema = z.object({
  name: z.string().trim().min(2, 'Napište prosím jméno.').max(80),
  email: z.email('Zkontrolujte prosím e-mail.').max(120),
  company: z.string().trim().max(120).optional().default(''),
  website: z.string().trim().max(200).optional().default(''),
  message: z.string().trim().min(5, 'Napište nám pár slov.').max(2000),
  // honeypot: lidé ho nevidí, boti ho vyplní
  fax: z.string().max(0).optional().default(''),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? 'Neplatný formulář.' },
      { status: 400 },
    );
  }
  const limited = await rateLimited(request, LIMITS.contact);
  if (limited) return limited;
  const { name, email, company, website, message } = parsed.data;

  const conversation = await createConversation({
    name,
    email,
    company: company || null,
    website: website || null,
  });

  const { notify } = await handleVisitorMessage(conversation.id, message, true);
  after(notify);

  const fresh = await getConversation(conversation.id);
  return Response.json({
    conversationId: conversation.id,
    status: fresh?.status ?? 'agent',
    messages: await getPublicMessages(conversation.id),
  });
}
