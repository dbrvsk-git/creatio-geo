// Orchestrace: návštěvník <-> agent <-> majitel v Telegramu.
import { runAgent } from './agent';
import {
  addMessage,
  conversationByShortId,
  latestWaitingConversation,
  conversationForTelegramMessage,
  getConversation,
  getMessages,
  linkTelegramMessage,
  setReplyChannel,
  updateConversation,
  type Conversation,
  type Message,
  type ReplyChannel,
} from './db';
import { escapeHtml, safeText, sendToOwnerGroup, type TelegramUpdate } from './telegram';

const FALLBACK_REPLY =
  'Děkuju za zprávu! Teď se mi technicky nedaří odpovědět, tak jsem ji rovnou předala kolegům. Ozvou se vám tady v chatu.';

const TEMPERATURE_LABEL = { hot: '🔥 horký', warm: '🙂 vlažný', cold: '🧊 studený' } as const;

const shortId = (id: string) => id.slice(0, 6);

function header(c: Conversation) {
  const who = [c.name, c.company].filter(Boolean).join(', ');
  return `<b>${safeText(who)}</b> · <code>#${shortId(c.id)}</code>`;
}

async function notifyOwner(conversationId: string, html: string) {
  const messageId = await sendToOwnerGroup(html);
  if (messageId) await linkTelegramMessage(messageId, conversationId);
  return messageId;
}

/**
 * Zpracuje novou zprávu návštěvníka. Vrací odpověď agenta, kterou rovnou ukážeme v chatu
 * (nebo null, pokud konverzaci převzal člověk). Notifikace do Telegramu se posílá
 * až po odpovědi návštěvníkovi (volající ji spustí přes `after`).
 */
export async function handleVisitorMessage(conversationId: string, text: string, isFirst: boolean) {
  await addMessage(conversationId, 'visitor', text);
  const conversation = await getConversation(conversationId);
  if (!conversation) throw new Error('Konverzace neexistuje');

  // Majitel konverzaci převzal: AI mlčí, zprávu jen přepošleme.
  if (conversation.status === 'human') {
    return {
      reply: null,
      notify: () =>
        notifyOwner(
          conversationId,
          `💬 ${header(conversation)}\n${safeText(text)}\n\n<i>Konverzaci máte převzatou. Odpovězte na tuto zprávu a text půjde klientovi doslova.</i>`,
        ),
    };
  }

  const history = await getMessages(conversationId);
  let output;
  try {
    output = await runAgent(conversation, history, 'visitor');
  } catch (err) {
    console.error('[agent] selhal:', err);
    const msg = await addMessage(conversationId, 'agent', FALLBACK_REPLY);
    await updateConversation(conversationId, { status: 'waiting_owner' });
    return {
      reply: msg,
      notify: () =>
        notifyOwner(
          conversationId,
          `⚠️ ${header(conversation)}\nAgent nedokázal odpovědět (chyba modelu). Zpráva klienta:\n\n${safeText(text)}\n\n<i>Odpovězte na tuto zprávu a agent to klientovi předá.</i>`,
        ),
    };
  }

  const msg = await addMessage(conversationId, 'agent', output.reply);
  if (output.needsOwner && output.ownerQuestion) {
    await addMessage(conversationId, 'agent_question', output.ownerQuestion);
  }
  await updateConversation(conversationId, {
    status: output.needsOwner ? 'waiting_owner' : 'agent',
    lead_summary: output.summary,
    lead_temperature: output.leadTemperature,
  });

  const temp = TEMPERATURE_LABEL[output.leadTemperature];
  const intro = isFirst
    ? `🆕 <b>Nová poptávka</b> ${temp}\n${header(conversation)}\n${escapeHtml(conversation.email)}${conversation.website ? ' · <code>' + escapeHtml(conversation.website) + '</code>' : ''}`
    : `💬 ${header(conversation)} ${temp}`;

  const body = output.needsOwner
    ? `${intro}\n\n<b>Klient:</b> ${safeText(text)}\n\n❓ <b>Potřebuji vaši radu:</b> ${safeText(output.ownerQuestion ?? '')}\n<i>Klientovi jsem napsala, že to ověřím.</i>\n\n↩️ Odpovězte na tuto zprávu, já to klientovi předám.`
    : `${intro}\n\n<b>Klient:</b> ${safeText(text)}\n<b>Agent:</b> ${safeText(output.reply)}\n\n<i>${safeText(output.summary)}</i>`;

  return { reply: msg, notify: () => notifyOwner(conversationId, body) };
}

/** Připomínka pro tým, jak chce klient dostat odpověď (prázdná, když chat nebo nevybral). */
function channelReminder(c: Conversation) {
  if (c.reply_channel === 'email') return `\n\n📧 <b>Klient chce odpověď e-mailem:</b> ${escapeHtml(c.email)}`;
  if (c.reply_channel === 'phone' && c.phone)
    return `\n\n📞 <b>Klient chce zavolat:</b> <a href="tel:${escapeHtml(c.phone.replace(/[^+0-9]/g, ''))}">${escapeHtml(c.phone)}</a>`;
  return '';
}

/**
 * Klient při čekání na tým zvolil, jak chce dostat odpověď. Uložíme volbu, potvrdíme ji v chatu
 * pevným textem (bez modelu, ať je to okamžité) a dáme vědět týmu do Telegramu.
 */
export async function handleChannelChoice(conversationId: string, channel: ReplyChannel, phone: string | null) {
  const conversation = await getConversation(conversationId);
  if (!conversation) throw new Error('Konverzace neexistuje');
  await setReplyChannel(conversationId, channel, phone);
  const updated: Conversation = { ...conversation, reply_channel: channel, phone };

  const confirm =
    channel === 'email'
      ? `Dobře, kolegové vám odpoví e-mailem na ${conversation.email}. Kdybyste mezitím chtěli něco dalšího, pište klidně sem.`
      : channel === 'phone'
        ? `Dobře, kolega vám zavolá na ${phone}. Kdybyste mezitím chtěli něco dalšího, pište klidně sem.`
        : 'Dobře, odpověď od kolegů se objeví tady v chatu. Stránku klidně zavřete, konverzace vám v tomhle prohlížeči zůstane uložená.';
  const msg = await addMessage(conversationId, 'agent', confirm);

  const html =
    channel === 'chat'
      ? `💬 ${header(updated)}\nKlient počká na odpověď <b>tady v chatu</b>. Odpovězte (reply) jako obvykle.`
      : `${header(updated)}${channelReminder(updated)}\n<i>${channel === 'email' ? 'Odpovězte mu prosím z vlastní schránky.' : 'Zavolejte mu prosím.'} Když sem odpovíte (reply), Beata to napíše i do chatu.</i>`;
  return { reply: msg, notify: () => notifyOwner(conversationId, html) };
}

/** Kontakt na klienta pro tým (e-mail, případně telefon). */
function contactLine(c: Conversation) {
  const phone = c.phone
    ? ` · 📞 <a href="tel:${escapeHtml(c.phone.replace(/[^+0-9]/g, ''))}">${escapeHtml(c.phone)}</a>`
    : '';
  return `📧 ${escapeHtml(c.email)}${phone}`;
}

/**
 * Klient na webu začal novou konverzaci. Tuhle uzavřeme, odpověď v chatu by už neviděl.
 * Když na tým čekala, dáme do skupiny vědět, ať odpoví jinou cestou.
 */
export async function handleClose(conversationId: string) {
  const conversation = await getConversation(conversationId);
  if (!conversation || conversation.status === 'closed') return { notify: async () => {} };
  await updateConversation(conversationId, { status: 'closed' });
  if (conversation.status !== 'waiting_owner' && conversation.status !== 'human') {
    return { notify: async () => {} };
  }
  const html =
    `🚪 ${header(conversation)}\nKlient na webu začal novou konverzaci, odpověď v téhle už neuvidí.\n` +
    `${contactLine(conversation)}\n\n` +
    `↩️ Když na tuto zprávu odpovíte, připravím z vaší odpovědi e-mail pro klienta.`;
  return {
    notify: async () => {
      await notifyOwner(conversationId, html);
    },
  };
}

/** Konverzace je uzavřená: z pokynu majitele připravíme e-mail, který tým pošle ručně. */
async function draftEmail(conversation: Conversation, text: string, ack: (html: string) => Promise<void>) {
  const verbatim = text.startsWith('!');
  let body = text.replace(/^!\s*/, '');
  if (!verbatim) {
    const saved = await getMessages(conversation.id);
    const note: Message = {
      id: 0,
      conversation_id: conversation.id,
      role: 'owner_note',
      content: text,
      created_at: new Date().toISOString(),
    };
    const output = await runAgent(conversation, [...saved, note], 'owner_email');
    if (output.needsOwner || !output.reply.trim()) {
      const question = output.ownerQuestion || 'Na co přesně mám klientovi odpovědět?';
      await ack(
        `❓ ${header(conversation)}\nTohle mi na e-mail pro klienta nestačí.\n<b>Potřebuji vědět:</b> ${safeText(question)}\n\n↩️ Odpovězte prosím na tuto zprávu.`,
      );
      return;
    }
    await addMessage(conversation.id, 'owner_note', text);
    body = output.reply;
  }
  await ack(
    `✉️ ${header(conversation)}\nKonverzace je uzavřená, klient ji na webu už nevidí. Pošlete mu prosím e-mail ze své schránky:\n` +
      `<b>Komu:</b> <code>${escapeHtml(conversation.email)}</code>\n<b>Předmět:</b> <code>Odpověď na váš dotaz | CREATIO</code>\n\n` +
      `<pre>${escapeHtml(body)}</pre>`,
  );
}

const HELP = `<b>Jak se mnou mluvit</b> (vždy jako odpověď/reply na zprávu o konkrétní konverzaci):
• obyčejný text = pokyn pro agenta, ten ho vlastními slovy předá klientovi
• <code>!text</code> = pošle se klientovi doslova, za tým
• <code>/prevzit</code> = AI v konverzaci zmlkne, odpovídáte jen vy
• <code>/agent</code> = vrátí konverzaci AI
• <code>/stav</code> = shrnutí konverzace
Místo reply můžete začít zprávu kódem vlákna, např. <code>#a1b2c3 text</code>.`;

/** Zpracuje zprávu z Telegram skupiny majitele. */
export async function handleOwnerUpdate(update: TelegramUpdate) {
  const msg = update.message;
  console.log('[telegram] update', {
    chat: msg?.chat.id,
    replyTo: msg?.reply_to_message?.message_id ?? null,
    hasText: Boolean(msg?.text),
    fromBot: msg?.from?.is_bot ?? null,
  });
  if (!msg?.text || msg.from?.is_bot) return;
  if (String(msg.chat.id) !== process.env.TELEGRAM_CHAT_ID) {
    console.warn('[telegram] zpráva z jiného chatu, ignoruji (nastavený je %s)', process.env.TELEGRAM_CHAT_ID);
    return;
  }

  let text = msg.text.trim();
  if (/^\/(start|help|pomoc)(@\w+)?$/i.test(text)) {
    await sendToOwnerGroup(HELP, msg.message_id);
    return;
  }

  // Ke které konverzaci zpráva patří: reply na zprávu bota, nebo kód #abc123 na začátku.
  let conversationId: string | null = null;
  if (msg.reply_to_message) {
    conversationId = await conversationForTelegramMessage(msg.reply_to_message.message_id);
  }
  const codeMatch = text.match(/^#([0-9a-f]{6})\s*/i);
  if (!conversationId && codeMatch) {
    conversationId = await conversationByShortId(codeMatch[1].toLowerCase());
  }
  if (codeMatch) text = text.slice(codeMatch[0].length).trim();
  if (!conversationId) {
    // Zpráva není odpověď na bota ani nezačíná #kódem. Nehádáme, ke které konverzaci patří:
    // ve skupině je víc lidí a víc klientů najednou, pokyn by mohl skončit u špatné firmy.
    // Jen když na tým něco čeká, připomeneme, jak odpovědět, aby se pokyn neztratil.
    if (await latestWaitingConversation()) {
      await sendToOwnerGroup(
        'ℹ️ Nevím, ke kterému klientovi tahle zpráva patří, proto jsem ji nikomu neposlala.\n' +
          'Pro pokyn odpovězte přímo na moji zprávu u konkrétní konverzace (Odpovědět), nebo začněte zprávu jejím kódem, např. <code>#a1b2c3 text</code>.',
        msg.message_id,
      );
    }
    return;
  }

  const conversation = await getConversation(conversationId);
  if (!conversation) return;
  const command = text.replace(/@\w+$/, '').toLowerCase();
  const ack = async (html: string) => {
    const id = await sendToOwnerGroup(html, msg.message_id);
    if (id) await linkTelegramMessage(id, conversationId!);
  };

  if (conversation.status === 'closed') {
    if (command.startsWith('/') && command !== '/stav') {
      await ack(`🚪 ${header(conversation)} je uzavřená, klient ji na webu už nevidí.\n${contactLine(conversation)}`);
      return;
    }
    if (command !== '/stav') {
      try {
        await draftEmail(conversation, text, ack);
      } catch (err) {
        console.error('[agent] návrh e-mailu selhal:', err);
        await ack(`⚠️ Návrh e-mailu se nepovedl. Napište klientovi přímo: ${contactLine(conversation)}`);
      }
      return;
    }
  }

  if (command === '/prevzit') {
    await updateConversation(conversationId, { status: 'human' });
    await ack(`✋ ${header(conversation)} je vaše. AI mlčí, odpovídejte na moje zprávy.`);
    return;
  }
  if (command === '/agent') {
    await updateConversation(conversationId, { status: 'agent' });
    await ack(`🤖 ${header(conversation)} zase vede agent.`);
    return;
  }
  if (command === '/stav') {
    const all = await getMessages(conversationId);
    const visible = all.filter((m) => m.role === 'visitor' || m.role === 'agent' || m.role === 'owner');
    const last = visible
      .slice(-6)
      .map((m) => `<b>${m.role === 'visitor' ? 'Klient' : m.role === 'agent' ? 'Agent' : 'Tým'}:</b> ${safeText(m.content.slice(0, 300))}`)
      .join('\n');
    await ack(
      `📋 ${header(conversation)}\nStav: ${conversation.status}\n${safeText(conversation.lead_summary ?? '')}\n\n${last}`,
    );
    return;
  }

  // Doslovná odpověď (prefix "!" nebo převzatá konverzace).
  if (text.startsWith('!') || conversation.status === 'human') {
    const content = text.replace(/^!\s*/, '');
    if (!content) return;
    await addMessage(conversationId, 'owner', content);
    await ack(`✅ Odesláno klientovi doslova.`);
    return;
  }

  // Jinak je to pokyn pro agenta. Uložíme ho až ve chvíli, kdy z něj vznikne odpověď klientovi,
  // aby nejasný pokyn (třeba jen "ahoj") nezůstal v historii a nemátl agenta příště.
  const saved = await getMessages(conversationId);
  const note: Message = {
    id: 0,
    conversation_id: conversationId,
    role: 'owner_note',
    content: text,
    created_at: new Date().toISOString(),
  };
  try {
    const output = await runAgent(conversation, [...saved, note], 'owner_instruction');
    if (output.needsOwner || !output.reply.trim()) {
      const question = output.ownerQuestion || 'Na co přesně mám klientovi odpovědět?';
      await ack(
        `❓ ${header(conversation)}\nTohle mi nestačí jako odpověď, klientovi jsem zatím nic neposlala.\n<b>Potřebuji vědět:</b> ${safeText(question)}\n\n↩️ Odpovězte prosím na tuto zprávu.`,
      );
      return;
    }
    await addMessage(conversationId, 'owner_note', text);
    await addMessage(conversationId, 'agent', output.reply);
    await updateConversation(conversationId, {
      status: 'agent',
      lead_summary: output.summary,
      lead_temperature: output.leadTemperature,
    });
    await ack(`✅ Předáno klientovi:\n<i>${safeText(output.reply)}</i>${channelReminder(conversation)}`);
  } catch (err) {
    console.error('[agent] pokyn majitele selhal:', err);
    await ack(`⚠️ Agent teď nedokázal odpovědět. Pošlete text doslova s vykřičníkem: <code>!vaše odpověď</code>`);
  }
}
