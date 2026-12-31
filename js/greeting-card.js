const palettes = {
  'midnight-purple': ['#111323', '#42205f', '#d6b5ff', '#fff7ee'],
  'golden-celebration': ['#251927', '#65452e', '#ffd28a', '#fff8e9'],
  'elegant-midnight': ['#081321', '#18334a', '#b7d5e8', '#f5f7fa'],
  'cosmic-dreams': ['#11102b', '#36205d', '#a4e4ff', '#fff6ff']
};

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/); const lines = []; let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > maxWidth) { lines.push(line); line = word; } else line = candidate;
  }
  if (line) lines.push(line); return lines;
}

export function downloadGreetingCard(greeting, format = 'portrait') {
  const canvas = document.createElement('canvas'); const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot create a card image.');
  canvas.width = format === 'square' ? 1080 : 1080; canvas.height = format === 'square' ? 1080 : 1920;
  const [top, bottom, accent, ink] = palettes[greeting.theme] || palettes['midnight-purple'];
  const w = canvas.width, h = canvas.height; const gradient = ctx.createLinearGradient(0, 0, w, h); gradient.addColorStop(0, top); gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w * .72, h * .2, 10, w * .72, h * .2, w * .72); glow.addColorStop(0, `${accent}55`); glow.addColorStop(1, `${accent}00`); ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = `${accent}88`; ctx.lineWidth = 2; ctx.strokeRect(42, 42, w - 84, h - 84);
  const center = w / 2; const baseScale = h / 1920;
  ctx.textAlign = 'center'; ctx.fillStyle = accent; ctx.font = `600 ${24 * baseScale}px Arial`; ctx.letterSpacing = '5px'; ctx.fillText('A NEW YEAR WISH', center, h * .14); ctx.letterSpacing = '0px';
  ctx.font = `600 ${188 * baseScale}px Georgia`; ctx.fillText('2027', center, h * .29);
  ctx.fillStyle = ink; ctx.font = `500 ${45 * baseScale}px Georgia`; ctx.fillText(`Dear ${greeting.recipient_name},`, center, h * .39, w * .82);
  ctx.font = `400 ${36 * baseScale}px Arial`; const lines = wrapLines(ctx, greeting.message, w * .76); const compact = lines.length > 10; ctx.font = `400 ${(compact ? 27 : 36) * baseScale}px Arial`; let y = h * .46;
  for (const line of lines) { ctx.fillText(line, center, y); y += (compact ? 38 : 54) * baseScale; }
  y += 48 * baseScale; ctx.font = `400 ${30 * baseScale}px Georgia`; ctx.fillText('With warm wishes,', center, y); y += 53 * baseScale; ctx.font = `600 ${38 * baseScale}px Georgia`; ctx.fillText(greeting.signature || greeting.sender_name, center, y, w * .78);
  const clock = new Intl.DateTimeFormat('en-KE', { timeZone: 'Africa/Nairobi', dateStyle: 'medium', timeStyle: 'short' }).format(new Date());
  ctx.fillStyle = `${ink}cc`; ctx.font = `400 ${20 * baseScale}px Arial`; ctx.fillText(`KENYA TIME · ${clock}`, center, h * .88); ctx.fillStyle = accent; ctx.font = `600 ${17 * baseScale}px Arial`; ctx.letterSpacing = '3px'; ctx.fillText('STEPHEN GENZ · NEW YEAR EXPERIENCE', center, h * .94); ctx.letterSpacing = '0px';
  const link = document.createElement('a'); link.download = `new-year-2027-for-${greeting.recipient_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`; link.href = canvas.toDataURL('image/png'); link.click();
}
