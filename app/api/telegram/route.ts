import { after } from 'next/server';
import { handleOwnerUpdate } from '@/lib/flow';
import type { TelegramUpdate } from '@/lib/telegram';

// Webhook pro Telegram bota. Telegram posílá hlavičku se secret tokenem,
// který jsme nastavili v setWebhook (scripts/telegram-setup.mjs).
export async function POST(request: Request) {
  const secret = request.headers.get('x-telegram-bot-api-secret-token');
  if (!process.env.TELEGRAM_WEBHOOK_SECRET || secret !== process.env.TELEGRAM_WEBHOOK_SECRET) {
    return new Response('forbidden', { status: 403 });
  }

  const update = (await request.json()) as TelegramUpdate;
  // Telegram chce rychlé 200, jinak zprávu posílá znovu. Práci s LLM uděláme až po odpovědi.
  after(async () => {
    try {
      await handleOwnerUpdate(update);
    } catch (err) {
      console.error('[telegram] zpracování selhalo:', err);
    }
  });
  return new Response('ok');
}
