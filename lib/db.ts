import { neon } from '@neondatabase/serverless';

export type Role = 'visitor' | 'agent' | 'owner' | 'owner_note' | 'agent_question';
export type Status = 'agent' | 'waiting_owner' | 'human' | 'closed';
export type ReplyChannel = 'chat' | 'email' | 'phone';

export type Conversation = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  website: string | null;
  status: Status;
  lead_summary: string | null;
  lead_temperature: 'hot' | 'warm' | 'cold' | null;
  reply_channel: ReplyChannel | null;
  phone: string | null;
  created_at: string;
};

export type Message = {
  id: number;
  conversation_id: string;
  role: Role;
  content: string;
  created_at: string;
};

/** Role, které smí vidět návštěvník webu. Interní poznámky a dotazy na majitele zůstávají skryté. */
export const PUBLIC_ROLES: Role[] = ['visitor', 'agent', 'owner'];

let client: ReturnType<typeof neon> | null = null;
function sql() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL není nastavená');
    client = neon(url);
  }
  return client;
}

export async function createConversation(input: {
  name: string;
  email: string;
  company?: string | null;
  website?: string | null;
}): Promise<Conversation> {
  const rows = (await sql()`
    insert into conversations (name, email, company, website)
    values (${input.name}, ${input.email}, ${input.company ?? null}, ${input.website ?? null})
    returning *`) as Conversation[];
  return rows[0];
}

export async function getConversation(id: string): Promise<Conversation | null> {
  const rows = (await sql()`select * from conversations where id = ${id}`) as Conversation[];
  return rows[0] ?? null;
}

export async function updateConversation(
  id: string,
  patch: Partial<Pick<Conversation, 'status' | 'lead_summary' | 'lead_temperature'>>,
) {
  await sql()`
    update conversations set
      status = coalesce(${patch.status ?? null}, status),
      lead_summary = coalesce(${patch.lead_summary ?? null}, lead_summary),
      lead_temperature = coalesce(${patch.lead_temperature ?? null}, lead_temperature),
      updated_at = now()
    where id = ${id}`;
}

/** Uloží, jak chce klient dostat odpověď od týmu (a případně telefon). */
export async function setReplyChannel(id: string, channel: ReplyChannel, phone: string | null) {
  await sql()`
    update conversations set reply_channel = ${channel}, phone = ${phone}, updated_at = now()
    where id = ${id}`;
}

export async function addMessage(conversationId: string, role: Role, content: string): Promise<Message> {
  const rows = (await sql()`
    insert into messages (conversation_id, role, content)
    values (${conversationId}, ${role}, ${content})
    returning *`) as Message[];
  await sql()`update conversations set updated_at = now() where id = ${conversationId}`;
  return rows[0];
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  return (await sql()`
    select * from messages where conversation_id = ${conversationId} order by id`) as Message[];
}

export async function getPublicMessages(conversationId: string, afterId = 0): Promise<Message[]> {
  // bigserial vrací driver jako string, klient potřebuje číslo
  return (await sql()`
    select id::int as id, role, content, created_at from messages
    where conversation_id = ${conversationId} and id > ${afterId} and role = any(${PUBLIC_ROLES})
    order by id`) as Message[];
}

export async function countVisitorMessages(conversationId: string): Promise<number> {
  const rows = (await sql()`
    select count(*)::int as n from messages
    where conversation_id = ${conversationId} and role = 'visitor'`) as { n: number }[];
  return rows[0]?.n ?? 0;
}

export async function linkTelegramMessage(telegramMessageId: number, conversationId: string) {
  await sql()`
    insert into telegram_links (telegram_message_id, conversation_id)
    values (${telegramMessageId}, ${conversationId})
    on conflict do nothing`;
}

export async function conversationForTelegramMessage(telegramMessageId: number): Promise<string | null> {
  const rows = (await sql()`
    select conversation_id from telegram_links where telegram_message_id = ${telegramMessageId}`) as {
    conversation_id: string;
  }[];
  return rows[0]?.conversation_id ?? null;
}

/** Poslední konverzace, která čeká na majitele (za posledních 24 h). Fallback pro zprávy bez reply. */
export async function latestWaitingConversation(): Promise<string | null> {
  const rows = (await sql()`
    select id from conversations
    where status = 'waiting_owner' and updated_at > now() - interval '24 hours'
    order by updated_at desc limit 1`) as { id: string }[];
  return rows[0]?.id ?? null;
}

/** Fallback, když majitel neodpoví přes reply, ale napíše kód vlákna, např. #a1b2c3. */
export async function conversationByShortId(shortId: string): Promise<string | null> {
  const rows = (await sql()`
    select id from conversations where id::text like ${shortId + '%'} order by created_at desc limit 1`) as {
    id: string;
  }[];
  return rows[0]?.id ?? null;
}

/**
 * Zaznamená požadavek pod klíčem a vrátí false, když už bylo v okně dosaženo limitu.
 * Jednoduché počítání v Postgresu, na objem tohohle webu stačí (souběh dvou požadavků může limit o kus přetáhnout).
 */
export async function takeRateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const rows = (await sql()`
    select count(*)::int as n from rate_hits
    where key = ${key} and created_at > now() - make_interval(secs => ${windowSeconds})`) as { n: number }[];
  if (rows[0].n >= limit) return false;
  await sql()`insert into rate_hits (key) values (${key})`;
  if (Math.random() < 0.02) await sql()`delete from rate_hits where created_at < now() - interval '1 day'`;
  return true;
}
