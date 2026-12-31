const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Content-Type': 'application/json' };
function serviceKey() {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  try { return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || ''; } catch { return ''; }
}
Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers });
  if (request.method !== 'GET') return Response.json({ error: 'Method not allowed.' }, { status: 405, headers });
  const code = new URL(request.url).searchParams.get('code') || '';
  if (!/^[a-f0-9]{24}$/i.test(code)) return Response.json({ error: 'This greeting link is invalid.' }, { status: 400, headers });
  try {
    const url = Deno.env.get('SUPABASE_URL'); const key = serviceKey();
    if (!url || !key) throw new Error('Greeting service configuration is incomplete.');
    const response = await fetch(`${url}/rest/v1/rpc/read_shared_greeting`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_share_code: code }) });
    if (!response.ok) return Response.json({ error: 'Could not open this greeting.' }, { status: 502, headers });
    const greeting = await response.json();
    if (!greeting) return Response.json({ error: 'This greeting has expired or the link is incorrect.' }, { status: 404, headers });
    return Response.json(greeting, { headers });
  } catch { return Response.json({ error: 'The greeting service is unavailable.' }, { status: 500, headers }); }
});