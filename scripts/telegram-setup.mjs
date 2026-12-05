// Pomocník pro Telegram bota.
//   node --env-file=.env.local scripts/telegram-setup.mjs chats             -> vypíše ID skupin, kam bot vidí
//   node --env-file=.env.local scripts/telegram-setup.mjs webhook <url>     -> nastaví webhook na <url>/api/telegram
//   node --env-file=.env.local scripts/telegram-setup.mjs info              -> stav webhooku
const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error('Chybí TELEGRAM_BOT_TOKEN v .env.local');
  process.exit(1);
}
const api = (method, body) =>
  fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  }).then((r) => r.json());

const [cmd, arg] = process.argv.slice(2);

if (cmd === 'chats') {
  // getUpdates funguje jen bez webhooku
  await api('deleteWebhook');
  const res = await api('getUpdates');
  const chats = new Map();
  for (const u of res.result ?? []) {
    const chat = u.message?.chat ?? u.my_chat_member?.chat;
    if (chat) chats.set(chat.id, `${chat.type}: ${chat.title ?? chat.first_name ?? ''}`);
  }
  if (!chats.size) console.log('Žádné zprávy. Přidej bota do skupiny a napiš do ní cokoli.');
  for (const [id, label] of chats) console.log(id, label);
} else if (cmd === 'webhook') {
  if (!arg) throw new Error('Zadej URL webu, např. https://creatio-geo.vercel.app');
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret) throw new Error('Chybí TELEGRAM_WEBHOOK_SECRET');
  const res = await api('setWebhook', {
    url: `${arg.replace(/\/$/, '')}/api/telegram`,
    secret_token: secret,
    allowed_updates: ['message'],
    drop_pending_updates: true,
  });
  console.log(res);
  await api('setMyCommands', {
    commands: [
      { command: 'help', description: 'Jak ovládat agenta' },
      { command: 'prevzit', description: 'Převzít konverzaci (AI zmlkne)' },
      { command: 'agent', description: 'Vrátit konverzaci AI' },
      { command: 'stav', description: 'Shrnutí konverzace' },
    ],
  });
} else if (cmd === 'info') {
  console.log(await api('getWebhookInfo'));
} else {
  console.log('Použití: chats | webhook <url> | info');
}
