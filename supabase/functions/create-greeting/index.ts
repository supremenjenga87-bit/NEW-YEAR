const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' };
const themes = new Set(['midnight-purple','golden-celebration','elegant-midnight','cosmic-dreams']);
function serviceKey() {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  try { return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || ''; } catch { return ''; }
}
Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers });
  if (request.method !== 'POST') return Response.json({ error: 'Method not allowed.' }, { status: 405, headers });
  try {
    const body = await request.json();
    const sender = String(body.sender_name ?? '').trim(); const recipient = String(body.recipient_name ?? '').trim();
    const message = String(body.message ?? '').trim(); const signature = String(body.signature ?? '').trim(); const theme = String(body.theme ?? '');
    if (sender.length < 1 || sender.length > 60 || recipient.length < 1 || recipient.length > 60 || message.length < 1 || message.length > 500 || signature.length > 60 || !themes.has(theme)) {
      return Response.json({ error: 'Check the names, message length, and selected theme.' }, { status: 400, headers });
    }
    const url = Deno.env.get('SUPABASE_URL'); const key = serviceKey();
    if (!url || !key) throw new Error('Greeting service configuration is incomplete.');
    const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const result = await fetch(`${url}/rest/v1/rpc/create_shared_greeting`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_sender_name: sender, p_recipient_name: recipient, p_message: message, p_signature: signature, p_theme: theme, p_visitor_ip: ip }) });
    const data = await result.json().catch(() => null);
    if (!result.ok) return Response.json({ error: result.status === 400 ? 'Too many greetings. Please try again later.' : 'Could not save this greeting.' }, { status: result.status === 400 ? 429 : 502, headers });
    return Response.json(data, { headers });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : 'Could not save this greeting.' }, { status: 500, headers }); }
});