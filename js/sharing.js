export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return; }
  } catch { /* Continue with the selection-based fallback in browsers without clipboard permission. */ }
  const field = document.createElement('textarea'); field.value = text; field.style.position = 'fixed'; field.style.opacity = '0'; field.setAttribute('readonly', ''); document.body.append(field); field.select();
  const copied = document.execCommand('copy'); field.remove(); if (!copied) throw new Error('Copy was blocked by this browser.');
}

export async function shareGreeting(url, title, text) {
  if (navigator.share) { await navigator.share({ title, text, url }); return; }
  await copyText(url);
}

export async function openShareWindow(targetUrl, fallbackText) {
  const popup = window.open('about:blank', '_blank');
  if (!popup) { await copyText(fallbackText); return false; }
  popup.opener = null;
  popup.location.replace(targetUrl);
  return true;
}

export function socialShareUrl(platform, url, text) {
  const message = `${text}\n${url}`;
  if (platform === 'whatsapp') return `https://wa.me/?text=${encodeURIComponent(message)}`;
  if (platform === 'telegram') return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
  if (platform === 'facebook') return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  throw new Error('Unsupported sharing platform.');
}
