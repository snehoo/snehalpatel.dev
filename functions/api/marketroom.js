// Marketroom live runs on snehalpatel.dev/marketroom.
// The page sends a prompt; this function asks Claude and returns the text (or parsed JSON).
// Off until these are set in Cloudflare Pages > Settings > Environment variables (production):
//   ANTHROPIC_API_KEY   secret, never in this repo
//   MARKETROOM_CODE     tester access code shared with testers
// Optional:
//   MR_MODEL            default "claude-opus-5-5"   (casting, rounds, reports)
//   MR_QUICK_MODEL      default "claude-haiku-5-5"  (scoring, interviews, case reading)
//   MR_ALT_MODEL        default "claude-sonnet-5-5" (every second recast)
//   MR_DAILY_CAP        default 400 calls a day   } enforced only if a KV
//   MR_DAILY_USD        default 10 dollars a day  } namespace is bound as MR_KV
//   TREG_TOKEN          secret, a treg.to agent token: turns on the Google judge and rival prices
//   TREG_ORG            only if the token is a personal one: the treg team slug

const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
const MAX_PROMPT_CHARS = 120000;
// $ per 1M tokens [input, output]; longest name first so 5-5 never matches 5
const PRICES = [['claude-opus-5-6', 4, 20], ['claude-opus-5-5', 4, 20], ['claude-sonnet-5-6', 2, 10], ['claude-sonnet-5-5', 2, 10], ['claude-haiku-5-5', 0.1, 0.5], ['claude-sonnet-5', 2, 10], ['claude-opus-5', 5, 25], ['claude-opus-4', 5, 25]];
const usdOf = (model, u) => {
  const p = PRICES.find(x => String(model).startsWith(x[0])) || ['', 5, 25];
  const input = (u?.input_tokens || 0) + (u?.cache_creation_input_tokens || 0) + (u?.cache_read_input_tokens || 0);
  return (input * p[1] + (u?.output_tokens || 0) * p[2]) / 1e6;
};
const rand = () => Math.random().toString(36).slice(2, 9);
const today = () => new Date().toISOString().slice(0, 10);
const MAX_BAD_CODES = 10; // wrong tester codes per visitor per hour

async function sha(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

// One KV entry per call, so calls running side by side can't overwrite each other's count.
async function spentToday(env) {
  if (!env.MR_KV) return { calls: 0, usd: 0 };
  let calls = 0, usd = 0, cursor;
  do {
    const r = await env.MR_KV.list({ prefix: 'use:' + today() + ':', cursor });
    for (const k of r.keys) { calls++; usd += Number(k.metadata?.usd) || 0; }
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  return { calls, usd };
}
function record(context, usd) {
  const kv = context.env.MR_KV;
  if (!kv) return;
  context.waitUntil(kv.put('use:' + today() + ':' + Date.now() + '-' + rand(), '1', { expirationTtl: 172800, metadata: { usd: +usd.toFixed(6) } }).catch(() => {}));
}

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  if (!env.ANTHROPIC_API_KEY || !env.MARKETROOM_CODE) return reply({ error: "Live runs aren't switched on for this site yet." }, 503);

  let body;
  try { body = await request.json(); } catch { return reply({ error: 'Bad request' }, 400); }
  // Tester code, with a limit on guesses
  const hour = new Date().toISOString().slice(0, 13);
  const who = env.MR_KV ? (await sha('mr|' + (request.headers.get('CF-Connecting-IP') || 'none'))).slice(0, 20) : '';
  if (env.MR_KV && await env.MR_KV.get('block:' + who + ':' + hour)) return reply({ error: 'Too many wrong codes. Try again in an hour.', code: 'blocked' }, 429);
  if (typeof body.code !== 'string' || (await sha(body.code)) !== (await sha(env.MARKETROOM_CODE))) {
    if (env.MR_KV) {
      try {
        const pre = 'bad:' + who + ':' + hour + ':';
        await env.MR_KV.put(pre + rand(), '1', { expirationTtl: 7200 });
        const seen = await env.MR_KV.list({ prefix: pre, limit: MAX_BAD_CODES });
        if (seen.keys.length >= MAX_BAD_CODES) await env.MR_KV.put('block:' + who + ':' + hour, '1', { expirationTtl: 7200 });
      } catch {}
    }
    return reply({ error: "That tester code wasn't accepted." }, 401);
  }
  if (body.mode === 'status') return reply({ ok: true, treg: !!env.TREG_TOKEN });

  // Shared calibration case: write-only, never read back through this API
  if (body.mode === 'case') {
    if (!env.MR_KV) return reply({ error: "Sharing isn't switched on for this site." }, 503);
    const txt = JSON.stringify(body.case || null);
    if (!body.case || typeof body.case !== 'object' || txt.length > 20000) return reply({ error: 'That case is too large or empty.' }, 400);
    const id = 'case:' + new Date().toISOString() + ':' + Math.random().toString(36).slice(2, 8);
    await env.MR_KV.put(id, txt, { expirationTtl: 60 * 60 * 24 * 400 });
    return reply({ ok: true });
  }

  // Daily limits, in calls and in dollars (only when a KV namespace is bound as MR_KV)
  const spent = await spentToday(env);
  if (spent.calls >= parseInt(env.MR_DAILY_CAP || '400', 10) || spent.usd >= parseFloat(env.MR_DAILY_USD || '10'))
    return reply({ error: "Today's tester allowance is used up. Try again tomorrow.", code: 'cap' }, 429);

  if (body.mode === 'judge' || body.mode === 'search') return tregCall(context, body);

  const model = body.tier === 'quick' ? (env.MR_QUICK_MODEL || 'claude-haiku-5-5') : body.tier === 'alt' ? (env.MR_ALT_MODEL || 'claude-sonnet-5-5') : (env.MR_MODEL || 'claude-opus-5-5');
  let messages;
  if (body.mode === 'json') {
    if (typeof body.prompt !== 'string' || !body.prompt) return reply({ error: 'Missing prompt' }, 400);
    messages = [{ role: 'user', content: body.prompt }];
  } else {
    if (!Array.isArray(body.messages) || !body.messages.length) return reply({ error: 'Missing messages' }, 400);
    messages = body.messages
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-14)
      .map(m => ({ role: m.role, content: m.content }));
    if (!messages.length || messages[0].role !== 'user') return reply({ error: 'Bad messages' }, 400);
  }
  if (JSON.stringify(messages).length > MAX_PROMPT_CHARS) return reply({ error: 'The brief is too long. Shorten it.' }, 413);

  const payload = {
    model,
    max_tokens: 16000,
    messages,
    ...(body.mode === 'json' ? { system: 'Reply with only valid JSON, no prose and no code fences.' } : {}),
    ...(model.startsWith('claude-opus-5') || model.startsWith('claude-sonnet-5-5') || model.startsWith('claude-fable') ? { fallbacks: 'default' } : {}),
  };
  const headers = {
    'x-api-key': env.ANTHROPIC_API_KEY,
    'anthropic-version': '2023-06-01',
    'content-type': 'application/json',
  };
  if (payload.fallbacks) headers['anthropic-beta'] = 'server-side-fallback-2026-07-01';

  let res, data;
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers, body: JSON.stringify(payload) });
    data = await res.json();
  } catch {
    return reply({ error: "Couldn't reach Claude. Try again.", code: 'busy' }, 502);
  }
  if (!res.ok) {
    const status = res.status === 429 ? 429 : res.status >= 500 ? 502 : 400;
    console.log('claude error', res.status, data?.error?.type || '');
    return reply({ error: status === 429 ? 'Claude is busy. Wait a minute and try again.' : 'Claude returned an error. Try again.', code: status === 400 ? 'x' : 'busy' }, status);
  }
  // Billed from here on, whatever we return: count it, and tell the page what it cost
  record(context, usdOf(data.model || model, data.usage));
  const meta = { usage: data.usage, model: data.model };
  if (data.stop_reason === 'refusal') return reply({ error: 'Claude declined this brief. Rephrase it and try again.', code: 'refused', ...meta }, 422);
  if (data.stop_reason === 'max_tokens') return reply({ error: "Claude's answer was cut off. Try again.", code: 'cut', ...meta }, 422);

  const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  if (body.mode !== 'json') return reply({ text, ...meta });

  const parsed = parseJSON(text);
  if (parsed === undefined) return reply({ error: "Claude's answer wasn't in the expected shape. Try again.", code: 'invalid_json', ...meta }, 422);
  return reply({ json: parsed, ...meta });
}

function parseJSON(t) {
  const s = String(t || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { return JSON.parse(s); } catch {}
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch {} }
  return undefined;
}

// Two fixed treg tools, nothing else: Google's judge model and a Google search.
const TREG = {
  judge: { id: 'openrouter.ai-judge.gemini-decision-1', max: '0.04' }, // holds $0.03, really costs about $0.0002
  search: { id: 'treg.google.serp.organic', max: '0.005' },
};
async function tregCall(context, body) {
  const { env } = context;
  if (!env.TREG_TOKEN) return reply({ error: "This check isn't switched on for this site.", code: 'no_treg' }, 501);
  let send;
  if (body.mode === 'judge') {
    if (typeof body.state !== 'string' || !body.state || body.state.length > 60000 || !body.questions || typeof body.questions !== 'object' || Object.keys(body.questions).length > 80) return reply({ error: 'Bad judge request' }, 400);
    send = { model: 'google/gemini-decision-1', state: body.state, questions: body.questions };
  } else {
    const q = String(body.q || '').trim().slice(0, 200);
    if (!q) return reply({ error: 'Missing search' }, 400);
    send = { q, country: /^[a-z]{2}$/.test(body.country) ? body.country : 'in' };
  }
  const t = TREG[body.mode];
  const headers = { 'X-Treg-Token': env.TREG_TOKEN, 'Content-Type': 'application/json', 'X-Treg-Route-Max-Cost': t.max };
  if (env.TREG_ORG) headers['X-Treg-Org'] = env.TREG_ORG;
  let res, data;
  try {
    res = await fetch('https://treg.to/call/' + t.id, { method: 'POST', headers, body: JSON.stringify(send) });
    data = await res.json();
  } catch {
    return reply({ error: "Couldn't reach the extra check.", code: 'treg_down' }, 502);
  }
  const usd = (parseInt(res.headers.get('X-Treg-Cost-Micro') || '0', 10) || 0) / 1e6;
  if (usd > 0) record(context, usd);
  if (!res.ok) { console.log('treg error', body.mode, res.status); return reply({ error: 'The extra check failed.', code: 'treg_down', usd }, 502); }
  if (body.mode === 'judge') return reply({ answers: data.answers || {}, usd });
  const rows = (data.output?.results || []).slice(0, 10).map(r => ({ title: String(r.title || '').slice(0, 160), url: String(r.url || '').slice(0, 400), domain: String(r.domain || '').slice(0, 100), snippet: String(r.snippet || '').slice(0, 400) }));
  return reply({ rows, usd });
}
