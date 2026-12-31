import { createGreeting, getGreeting } from './supabase.js';
import { downloadGreetingCard } from './greeting-card.js';
import { shareGreeting, copyText, openShareWindow, socialShareUrl } from './sharing.js';

const form = document.querySelector('#creator-form');
if (form) {
  const byId = id => document.getElementById(id);
  const preview = byId('creator-preview');
  const status = byId('creator-status');
  let savedUrl = '';
  let activeGreeting = null;
  const themeNames = { 'midnight-purple': 'Midnight Purple', 'golden-celebration': 'Golden Celebration', 'elegant-midnight': 'Elegant Midnight', 'cosmic-dreams': 'Cosmic Dreams' };
  const formData = () => ({ sender_name: byId('sender-name').value.trim(), recipient_name: byId('recipient-name').value.trim(), message: byId('personal-message').value.trim(), signature: byId('signature-name').value.trim(), theme: form.elements['card-theme'].value });
  const kenyaDateTime = () => new Intl.DateTimeFormat('en-KE', { timeZone: 'Africa/Nairobi', dateStyle: 'full', timeStyle: 'medium' }).format(new Date());
  function updateClock() { for (const clock of document.querySelectorAll('[data-kenya-clock]')) clock.textContent = `Kenya · ${kenyaDateTime()}`; }
  function updatePreview() {
    const greeting = formData();
    byId('preview-recipient').textContent = greeting.recipient_name || 'someone special';
    byId('preview-message').textContent = greeting.message || 'May the year ahead bring you joy, courage, and beautiful new beginnings.';
    byId('preview-from').innerHTML = 'With warm wishes,<br><strong></strong>';
    byId('preview-from').querySelector('strong').textContent = greeting.signature || greeting.sender_name || 'Your friend';
    byId('message-count').textContent = `${byId('personal-message').value.length} / 500`;
    preview.className = `creator-preview theme-${greeting.theme}`;
  }
  function showGreeting(greeting) {
    byId('preview-recipient').textContent = greeting.recipient_name;
    byId('preview-message').textContent = greeting.message;
    byId('preview-from').innerHTML = 'With warm wishes,<br><strong></strong>';
    byId('preview-from').querySelector('strong').textContent = greeting.signature || greeting.sender_name;
    preview.className = `creator-preview theme-${greeting.theme}`;
    byId('greeting-actions').hidden = false;
  }
  for (const input of form.querySelectorAll('input,textarea')) input.addEventListener('input', updatePreview);
  for (const input of form.querySelectorAll('input[type=radio]')) input.addEventListener('change', updatePreview);
  form.addEventListener('submit', async event => {
    event.preventDefault(); if (!form.reportValidity()) return;
    const button = byId('create-card-button'); button.disabled = true; button.textContent = 'Creating…'; status.textContent = 'Saving your greeting…';
    try {
      const greeting = formData(); const result = await createGreeting(greeting);
      activeGreeting = greeting;
      savedUrl = new URL(`/g/${encodeURIComponent(result.share_code)}`, location.origin).href;
      showGreeting(greeting); status.textContent = `Your ${themeNames[greeting.theme]} link is ready to share.`;
      for (const id of ['copy-link','whatsapp-share','telegram-share','facebook-share','native-share']) byId(id).disabled = false;
    } catch (error) { status.textContent = error.message; }
    finally { button.disabled = false; button.textContent = 'Create greeting link'; }
  });
  byId('copy-link').addEventListener('click', async () => { try { await copyText(savedUrl); status.textContent = 'Greeting link copied.'; } catch (e) { status.textContent = e.message; } });
  byId('native-share').addEventListener('click', async () => {
    try { await shareGreeting(savedUrl, 'A New Year wish for 2027', `A personal greeting from ${activeGreeting?.sender_name || formData().sender_name}.`); status.textContent = navigator.share ? 'Choose an app to share your greeting.' : 'Greeting link copied.'; }
    catch (error) { if (error.name !== 'AbortError') status.textContent = error.message || 'Sharing is unavailable right now.'; }
  });
  for (const platform of ['whatsapp', 'telegram', 'facebook']) {
    byId(`${platform}-share`).addEventListener('click', async () => {
      const text = 'A New Year wish for you ✨';
      try {
        const opened = await openShareWindow(socialShareUrl(platform, savedUrl, text), `${text}\n${savedUrl}`);
        status.textContent = opened ? `Opening ${platform[0].toUpperCase()}${platform.slice(1)}…` : 'Greeting link copied.';
      } catch (error) { status.textContent = error.message || 'Sharing is unavailable right now.'; }
    });
  }
  byId('download-png').addEventListener('click', () => { try { downloadGreetingCard(activeGreeting || formData(), form.elements['card-format'].value); } catch (e) { status.textContent = e.message; } });
  byId('download-shared-png').addEventListener('click', () => { try { downloadGreetingCard(activeGreeting || formData(), form.elements['card-format'].value); } catch (e) { status.textContent = e.message; } });
  byId('create-another').addEventListener('click', () => {
    document.body.classList.remove('greeting-view'); form.hidden = false; form.reset(); savedUrl = ''; activeGreeting = null;
    byId('greeting-actions').hidden = true;
    updatePreview(); status.textContent = 'Create a personal greeting for someone special.';
    document.title = 'Welcome, 2027 — Stephen Njenga';
    document.querySelector('.creator-heading h2').innerHTML = 'Make the new year<br><em>feel like theirs.</em>';
    history.replaceState({}, '', `${location.origin}/#create-greeting`);
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  updatePreview(); updateClock(); setInterval(updateClock, 1000);
  const match = location.pathname.match(/^\/g\/([a-f0-9]{24})\/?$/i);
  if (match) {
    document.body.classList.add('greeting-view'); status.textContent = 'Opening this personal greeting…';
    getGreeting(match[1]).then(greeting => {
      if (!greeting?.id) throw new Error('This greeting has expired or the link is incorrect.');
      activeGreeting = greeting;
      showGreeting(greeting); savedUrl = location.href; status.textContent = `A personal wish from ${greeting.sender_name}.`;
      for (const id of ['copy-link','whatsapp-share','telegram-share','facebook-share','native-share']) byId(id).disabled = false;
      document.title = `A New Year wish for ${greeting.recipient_name} · Stephen Genz`;
      document.querySelector('meta[name="description"]').content = `A personal New Year greeting from ${greeting.sender_name} for ${greeting.recipient_name}.`;
      byId('creator-form').hidden = true; document.querySelector('.creator-heading h2').textContent = `A wish from ${greeting.sender_name}`;
    }).catch(error => { status.textContent = error.message; });
  }
}
