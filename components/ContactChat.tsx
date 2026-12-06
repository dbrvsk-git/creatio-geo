'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';

type Msg = { id: number; role: 'visitor' | 'agent' | 'owner'; content: string };
type Status = 'agent' | 'waiting_owner' | 'human' | 'closed';
type Channel = 'chat' | 'email' | 'phone';

const STORAGE_KEY = 'creatio.conversation';

/**
 * Kontaktní formulář, který se po odeslání promění v chat s AI agentem.
 * ID konverzace drží localStorage, takže po návratu na web vlákno pokračuje.
 * Nové zprávy (např. odpověď po pokynu majitele z Telegramu) se dotahují pollingem.
 */
export function ContactChat() {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [status, setStatus] = useState<Status>('agent');
  // jak chce klient dostat odpověď od týmu; volí se, až když Beata čeká na kolegy
  const [replyChannel, setReplyChannel] = useState<Channel | null>(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  // potvrzení nové konverzace, když stará ještě čeká na odpověď týmu
  const [confirmNew, setConfirmNew] = useState(false);
  // optimisticky zobrazená zpráva návštěvníka, než ji potvrdí server. Drží se zvlášť,
  // aby její dočasné ID nikdy nepřepsalo lastId (jinak by polling přestal dotahovat nové zprávy).
  // after = poslední známé ID v okamžiku odeslání; jakmile polling přinese zprávu návštěvníka s vyšším ID,
  // server ji uložil a dočasnou kopii skryjeme (jinak by byla zpráva vidět dvakrát).
  const [pending, setPending] = useState<{ text: string; after: number } | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const lastId = useRef(0);

  const merge = useCallback((incoming: Msg[]) => {
    if (!incoming.length) return;
    setMessages((prev) => {
      const known = new Set(prev.map((m) => m.id));
      const next = [...prev, ...incoming.filter((m) => !known.has(m.id))].sort((a, b) => a.id - b.id);
      lastId.current = Math.max(lastId.current, next.at(-1)?.id ?? 0);
      return next;
    });
  }, []);

  const poll = useCallback(async () => {
    if (!conversationId) return;
    const res = await fetch(`/api/chat/${conversationId}?after=${lastId.current}`, { cache: 'no-store' });
    if (res.status === 404) {
      localStorage.removeItem(STORAGE_KEY);
      setConversationId(null);
      return;
    }
    if (!res.ok) return;
    const data = (await res.json()) as { status: Status; replyChannel: Channel | null; messages: Msg[] };
    if (data.status === 'closed') {
      // uzavřeno jinde (třeba v jiné záložce): začneme načisto
      localStorage.removeItem(STORAGE_KEY);
      setConversationId(null);
      return;
    }
    setStatus(data.status);
    setReplyChannel(data.replyChannel);
    merge(data.messages);
  }, [conversationId, merge]);

  // obnovení vlákna po návratu
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- jednorázové načtení z localStorage po hydrataci
    if (saved) setConversationId(saved);
  }, []);

  // polling: rychleji, když čekáme na majitele; jen když je záložka vidět
  useEffect(() => {
    if (!conversationId) return;
    poll();
    const interval = status === 'agent' ? 6000 : 3000;
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') poll();
    }, interval);
    return () => clearInterval(t);
  }, [conversationId, status, poll]);

  // plovoucí tlačítko "zeptejte se Beaty" vyvolá událost "creatio:focus-chat": dáme kurzor do formuláře / chatu
  useEffect(() => {
    const onFocus = () => {
      const target = conversationId
        ? document.getElementById('draft')
        : ['name', 'email', 'message']
            .map((id) => document.getElementById(id) as HTMLInputElement | null)
            .find((el) => el && !el.value) ?? document.getElementById('message');
      target?.focus({ preventScroll: true });
    };
    window.addEventListener('creatio:focus-chat', onFocus);
    return () => window.removeEventListener('creatio:focus-chat', onFocus);
  }, [conversationId]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, pending, sending]);

  async function submitForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSending(true);
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Něco se pokazilo.');
      localStorage.setItem(STORAGE_KEY, data.conversationId);
      lastId.current = 0;
      setMessages([]);
      merge(data.messages);
      setStatus(data.status);
      setConversationId(data.conversationId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Něco se pokazilo.');
    } finally {
      setSending(false);
    }
  }

  async function send() {
    const text = draft.trim();
    if (!text || !conversationId || sending) return;
    setDraft('');
    setError(null);
    setPending({ text, after: lastId.current });
    setSending(true);
    try {
      const res = await fetch(`/api/chat/${conversationId}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Zprávu se nepodařilo odeslat.');
      await poll();
    } catch (err) {
      setDraft(text);
      setError(err instanceof Error ? err.message : 'Zprávu se nepodařilo odeslat.');
    } finally {
      setPending(null);
      setSending(false);
    }
  }

  async function chooseChannel(channel: Channel) {
    if (!conversationId || sending) return;
    setError(null);
    setSending(true);
    try {
      const res = await fetch(`/api/chat/${conversationId}/channel`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(channel === 'phone' ? { channel, phone } : { channel }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Volbu se nepodařilo uložit.');
      setReplyChannel(channel);
      setPhoneOpen(false);
      await poll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Volbu se nepodařilo uložit.');
    } finally {
      setSending(false);
    }
  }

  function onKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  // Nová konverzace: starou na serveru uzavřeme, ať tým ví, že odpověď v ní klient už neuvidí.
  function startNew() {
    if (conversationId) {
      fetch(`/api/chat/${conversationId}/close`, { method: 'POST', keepalive: true }).catch(() => {});
    }
    reset();
  }

  function askNew() {
    if (status === 'waiting_owner' || status === 'human') setConfirmNew(true);
    else startNew();
  }

  function reset() {
    setConfirmNew(false);
    localStorage.removeItem(STORAGE_KEY);
    setConversationId(null);
    setMessages([]);
    setPending(null);
    setStatus('agent');
    setReplyChannel(null);
    setPhoneOpen(false);
    lastId.current = 0;
  }

  if (!conversationId) {
    return (
      <form className="form" onSubmit={submitForm}>
        <div className="row">
          <div className="field">
            <label htmlFor="name">jméno *</label>
            <input id="name" name="name" required minLength={2} maxLength={80} autoComplete="name" />
          </div>
          <div className="field">
            <label htmlFor="email">e-mail *</label>
            <input id="email" name="email" type="email" required maxLength={120} autoComplete="email" />
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label htmlFor="company">firma</label>
            <input id="company" name="company" maxLength={120} autoComplete="organization" />
          </div>
          <div className="field">
            <label htmlFor="website">web</label>
            <input id="website" name="website" maxLength={200} placeholder="vasefirma.cz" autoComplete="url" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="message">s čím vám můžeme pomoct? *</label>
          <textarea
            id="message"
            name="message"
            required
            minLength={5}
            maxLength={2000}
            placeholder="Třeba: Prodáváme kávovary a zajímá nás, jestli nás ChatGPT doporučuje..."
          />
        </div>
        <div className="hp" aria-hidden="true">
          <label htmlFor="fax">fax</label>
          <input id="fax" name="fax" tabIndex={-1} autoComplete="off" />
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={sending}>
          <span>{sending ? (
              <>
                <span className="nm">Beata</span> přemýšlí...
              </>
            ) : (
              'odeslat a začít chat'
            )}</span>
          <span aria-hidden="true">→</span>
        </button>
        <p className="note">
          Odpoví vám AI asistentka. Konverzaci vidí i lidé z týmu. Údaje použijeme jen k odpovědi na vaši zprávu.
        </p>
      </form>
    );
  }

  const statusLabel =
    status === 'human'
      ? 'píše vám člověk z týmu'
      : status === 'waiting_owner'
        ? 'ověřuji u kolegů'
        : 'ai asistentka online';

  return (
    <div className="chat">
      <div className="chat-head">
        <b>
          <span className={`status-dot ${status === 'waiting_owner' ? 'wait' : status === 'human' ? 'human' : ''}`} />
          {statusLabel}
        </b>
        <button type="button" onClick={askNew}>
          nová konverzace
        </button>
      </div>
      <div className="chat-log" ref={logRef} aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.role}`}>
            {m.role !== 'visitor' && <span className="bubble-who">{m.role === 'owner' ? 'tým creatio' : <><span className="nm">Beata</span> (ai)</>}</span>}
            {m.content}
          </div>
        ))}
        {pending && !messages.some((m) => m.role === 'visitor' && m.id > pending.after) && (
          <div className="bubble visitor">{pending.text}</div>
        )}
        {sending && (
          <div className="typing" aria-label="Píše odpověď">
            <i />
            <i />
            <i />
          </div>
        )}
        {confirmNew && (
          <div className="channel" role="group" aria-label="Začít novou konverzaci">
            <p>
              Kolegové vám tady ještě odpovídají. Když začnete novou konverzaci, jejich odpověď v chatu neuvidíte
              {replyChannel === 'phone' ? ', kolega vám ale i tak zavolá.' : ' a pošlou vám ji e-mailem.'}
            </p>
            <div className="channel-opts">
              <button type="button" onClick={startNew}>
                začít novou
              </button>
              <button type="button" onClick={() => setConfirmNew(false)}>
                zůstat tady
              </button>
            </div>
          </div>
        )}
        {status === 'waiting_owner' && !sending && !replyChannel && !confirmNew && (
          <div className="channel" role="group" aria-label="Jak chcete dostat odpověď">
            <p>Než se kolegové ozvou, nemusíte tu sedět. Jak chcete dostat odpověď?</p>
            <div className="channel-opts">
              <button type="button" onClick={() => chooseChannel('chat')}>
                tady v chatu
              </button>
              <button type="button" onClick={() => chooseChannel('email')}>
                e-mailem
              </button>
              <button type="button" aria-expanded={phoneOpen} onClick={() => setPhoneOpen((v) => !v)}>
                zavolejte mi
              </button>
            </div>
            {phoneOpen && (
              <form
                className="channel-phone"
                onSubmit={(e) => {
                  e.preventDefault();
                  chooseChannel('phone');
                }}
              >
                <label htmlFor="phone" className="sr-only">
                  Telefon
                </label>
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="+420 123 456 789"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  autoFocus
                />
                <button type="submit" className="btn">
                  ok
                </button>
              </form>
            )}
          </div>
        )}
        {status === 'waiting_owner' && !sending && replyChannel && (
          <p className="waiting-note">
            {replyChannel === 'chat'
              ? 'Čekám na kolegy. Odpověď se objeví tady, klidně stránku zavřete a vraťte se.'
              : replyChannel === 'email'
                ? 'Čekám na kolegy. Odpoví vám e-mailem, tady to uvidíte taky.'
                : 'Čekám na kolegy. Ozvou se vám telefonem.'}
          </p>
        )}
      </div>
      {error && (
        <p className="error" role="alert" style={{ padding: '0 16px' }}>
          {error}
        </p>
      )}
      <div className="composer">
        <label htmlFor="draft" className="sr-only">
          Zpráva
        </label>
        <textarea
          id="draft"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
          placeholder="napište odpověď..."
          maxLength={2000}
          rows={2}
        />
        <button className="btn" type="button" onClick={send} disabled={sending || !draft.trim()}>
          poslat
        </button>
      </div>
    </div>
  );
}
