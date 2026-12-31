export async function copyText(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  const field = document.createElement('textarea'); field.value = text; field.style.position = 'fixed'; field.style.opacity = '0'; document.body.append(field); field.select();
  const copied = document.execCommand('copy'); field.remove(); if (!copied) throw new Error('Copy was blocked by this browser.');
}

export async function shareGreeting(url, title, text) {
  if (navigator.share) { await navigator.share({ title, text, url }); return; }
  await copyText(url);
}

export function openShareWindow(base, url, text) {
  const target = `${base}${encodeURIComponent(text)}${base.includes('?') ? '&' : '?'}url=${encodeURIComponent(url)}`;
  window.open(target, '_blank', 'noopener,noreferrer');
}
