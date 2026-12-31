function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

export async function onRequest({ params, env, request, next }) {
  const code = String(params.code || '');
  if (!/^[a-f0-9]{24}$/i.test(code)) return next();
  const html = await next();
  const [markup, supabaseUrl, anonKey] = await Promise.all([html.text(), env.SUPABASE_URL, env.SUPABASE_ANON_KEY]);
  let title = 'A personal New Year wish · Stephen Genz';
  let description = 'A personal New Year greeting for 2027. Open your wish and create one of your own.';
  let image = new URL('/assets/new-year-card.svg', request.url).href;
  if (supabaseUrl && anonKey) {
    try {
      const response = await fetch(`${supabaseUrl.replace(/\/$/, '')}/functions/v1/get-greeting?code=${encodeURIComponent(code)}`, { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` } });
      if (response.ok) {
        const greeting = await response.json();
        title = `${greeting.sender_name} sent a New Year wish to ${greeting.recipient_name}`;
        description = greeting.message.slice(0, 190);
      }
    } catch { /* Render useful generic metadata when Supabase is temporarily unavailable. */ }
  }
  const metadata = `<meta property="og:type" content="website"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:image" content="${escapeHtml(image)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(description)}">`;
  const updated = markup.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`).replace(/<meta property="og:type"[^>]*>(?:\s*<meta property="og:title"[^>]*>)?(?:\s*<meta property="og:description"[^>]*>)?(?:\s*<meta property="og:image"[^>]*>)?(?:\s*<meta name="twitter:card"[^>]*>)?/i, metadata);
  return new Response(updated, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=60' } });
}
