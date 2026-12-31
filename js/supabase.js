const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL?.replace(/\/$/, '');
const anonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;

export function hasSupabaseConfig() { return Boolean(supabaseUrl && anonKey); }

async function callFunction(name, payload, method = 'POST') {
  if (!hasSupabaseConfig()) throw new Error('Greeting links need Supabase setup. Your live preview and PNG download are still available.');
  const response = await fetch(`${supabaseUrl}/functions/v1/${name}`, {
    method,
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, 'Content-Type': 'application/json' },
    ...(payload ? { body: JSON.stringify(payload) } : {})
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'The greeting service is unavailable. Please try again.');
  return body;
}

export function createGreeting(greeting) { return callFunction('create-greeting', greeting); }
export function getGreeting(code) { return callFunction(`get-greeting?code=${encodeURIComponent(code)}`, undefined, 'GET'); }
