// Tenký klient Telegram Bot API (bez knihovny, stačí fetch).
const API = 'https://api.telegram.org';

export function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Adresy webů a URL v textu (s http i bez něj). Ne e-maily: před doménou nesmí být "@".
const LINKISH = /(?<![\p{L}\d@._-])((?:https?:\/\/|www\.)?(?:[\p{L}\d-]+\.)+\p{L}{2,}(?:[/?#][^\s<>"']*)?)/giu;

/**
 * "Zneškodní" odkazy, aby z nich Telegram neudělal klikací odkaz (ochrana týmu před phishingem
 * podstrčeným přes formulář nebo chat): http -> hxxp, tečky -> [.]. Text zůstane čitelný.
 */
export function defangLinks(text: string) {
  return text.replace(LINKISH, (m) => m.replace(/^http/i, 'hxxp').replace(/\./g, '[.]'));
}

/** Text od klienta nebo z modelu do HTML zprávy pro Telegram: bez odkazů a bez HTML. */
export function safeText(text: string) {
  return escapeHtml(defangLinks(text));
}

export function telegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

/** Pošle HTML zprávu do skupiny majitele a vrátí její message_id (null, když Telegram není nastaven nebo selže). */
export async function sendToOwnerGroup(html: string, replyToMessageId?: number): Promise<number | null> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.warn('[telegram] není nastaven TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID, zpráva neodeslána');
    return null;
  }
  const res = await fetch(`${API}/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: html.slice(0, 4000),
      parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
      ...(replyToMessageId
        ? { reply_parameters: { message_id: replyToMessageId, allow_sending_without_reply: true } }
        : {}),
    }),
  });
  const data = (await res.json()) as { ok: boolean; result?: { message_id: number }; description?: string };
  if (!data.ok) {
    console.error('[telegram] sendMessage selhal:', data.description);
    return null;
  }
  return data.result?.message_id ?? null;
}

export type TelegramUpdate = {
  update_id: number;
  message?: {
    message_id: number;
    chat: { id: number; type: string; title?: string };
    from?: { id: number; first_name?: string; is_bot?: boolean };
    text?: string;
    reply_to_message?: { message_id: number; from?: { is_bot?: boolean } };
  };
};
