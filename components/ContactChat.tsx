'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';

type Msg = { id: number; role: 'visitor' | 'agent' | 'owner'; content: string };
type Status = 'agent' | 'waiting_owner' | 'human';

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
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const logRef = useRef<HTMLDivElement>(null);
  const lastId = useRef(0);

  const merge = useCallback((incoming: Msg[]) => {
    if (!incoming.length) return;
    setMessages((prev) => {
      const known = new Set(prev.map((m) => m.id));
      const next = [...prev, ...incoming.filter((m) => !known.has(m.id))].sort((a, b) => a.id - b.id);
      lastId.current = next.at(-1)?.id ?? lastId.current;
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
    const data = (await res.json()) as { status: Status; messages: Msg[] };
    setStatus(data.status);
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

  // odkazy jinde na stránce (např. v patičce) můžou předvyplnit dotaz: vyvolají událost "creatio:ask"
  useEffect(() => {
    const onAsk = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      if (conversationId) {
        setDraft(text);
        requestAnimationFrame(() => document.getElementById('draft')?.focus({ preventScroll: true }));
        return;
      }
      const msg = document.getElementById('message') as HTMLTextAreaElement | null;
      if (msg && !msg.value.trim()) msg.value = text;
      const name = document.getElementById('name') as HTMLInputElement | null;
      (name && !name.value ? name : msg)?.focus({ preventScroll: true });
    };
    window.addEventListener('creatio:ask', onAsk);
    return () => window.removeEventListener('creatio:ask', onAsk);
  }, [conversationId]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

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
    // optimistické zobrazení
    const tempId = Number.MAX_SAFE_INTEGER - Date.now();
    setMessages((m) => [...m, { id: tempId, role: 'visitor', content: text }]);
    setSending(true);
    try {
      const res = await fetch(`/api/chat/${conversationId}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Zprávu se nepodařilo odeslat.');
      setMessages((m) => m.filter((x) => x.id !== tempId));
      await poll();
    } catch (err) {
      setMessages((m) => m.filter((x) => x.id !== tempId));
      setDraft(text);
      setError(err instanceof Error ? err.message : 'Zprávu se nepodařilo odeslat.');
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

  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    setConversationId(null);
    setMessages([]);
    setStatus('agent');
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
          <span>{sending ? 'beata přemýšlí...' : 'odeslat a začít chat'}</span>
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
        <button type="button" onClick={reset}>
          nová konverzace
        </button>
      </div>
      <div className="chat-log" ref={logRef} aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.role}`}>
            {m.role !== 'visitor' && <span className="who">{m.role === 'owner' ? 'tým creatio' : 'beata (ai)'}</span>}
            {m.content}
          </div>
        ))}
        {sending && (
          <div className="typing" aria-label="Píše odpověď">
            <i />
            <i />
            <i />
          </div>
        )}
        {status === 'waiting_owner' && !sending && (
          <p className="waiting-note">
            Zeptala jsem se kolegů. Odpověď se objeví tady, klidně můžete stránku zavřít a vrátit se.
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
          rows={1}
        />
        <button className="btn" type="button" onClick={send} disabled={sending || !draft.trim()}>
          poslat
        </button>
      </div>
    </div>
  );
}
