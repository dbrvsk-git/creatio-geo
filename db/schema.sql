-- CREATIO - schéma pro persistenci konverzací agenta
-- Spuštění: npm run db:migrate

create table if not exists conversations (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  email        text not null,
  company      text,
  website      text,
  -- agent = odpovídá AI, waiting_owner = agent čeká na pokyn majitele,
  -- human = majitel konverzaci převzal a AI mlčí
  status       text not null default 'agent'
               check (status in ('agent', 'waiting_owner', 'human', 'closed')),
  lead_summary text,
  lead_temperature text check (lead_temperature in ('hot', 'warm', 'cold')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists messages (
  id              bigserial primary key,
  conversation_id uuid not null references conversations(id) on delete cascade,
  -- visitor      = zpráva návštěvníka (vidí návštěvník)
  -- agent        = odpověď AI agenta (vidí návštěvník)
  -- owner        = doslovná odpověď majitele (vidí návštěvník)
  -- owner_note   = interní pokyn majitele pro agenta (nevidí návštěvník)
  -- agent_question = dotaz agenta na majitele (nevidí návštěvník)
  role            text not null
                  check (role in ('visitor', 'agent', 'owner', 'owner_note', 'agent_question')),
  content         text not null,
  created_at      timestamptz not null default now()
);

create index if not exists messages_conversation_idx on messages (conversation_id, id);

-- Mapování zpráv v Telegram skupině na konverzace:
-- majitel odpoví (reply) na kteroukoli zprávu bota a podle toho víme, ke kterému vláknu patří.
create table if not exists telegram_links (
  telegram_message_id bigint primary key,
  conversation_id     uuid not null references conversations(id) on delete cascade,
  created_at          timestamptz not null default now()
);

-- Jak chce klient dostat odpověď, když agent čeká na tým (volí v chatu při eskalaci):
-- chat = tady v chatu, email = tým odpoví ručně e-mailem, phone = tým zavolá na uvedené číslo
alter table conversations add column if not exists reply_channel text
  check (reply_channel in ('chat', 'email', 'phone'));
alter table conversations add column if not exists phone text;

-- Limit počtu požadavků (proti spamu, který by vyčerpal kvótu Gemini a zahltil Telegram).
-- key = "akce:hash IP" nebo "akce:global"; staré záznamy se průběžně mažou.
create table if not exists rate_hits (
  key        text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_hits_key_idx on rate_hits (key, created_at);

-- Stav "closed": klient na webu začal novou konverzaci, tuhle už nevidí.
alter table conversations drop constraint if exists conversations_status_check;
alter table conversations add constraint conversations_status_check
  check (status in ('agent', 'waiting_owner', 'human', 'closed'));
