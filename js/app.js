import { EDITION } from './config.js';
import { getCountdown, getEditionState } from './date-engine.js';
import { personalizedGreeting, shareText } from './greeting-engine.js';
import { read, write } from './storage.js';
import { initNavigation } from './navigation.js';
import { openShareWindow, socialShareUrl } from './sharing.js';

initNavigation();
const $ = selector => document.querySelector(selector);
const toast = $('#toast');
const celebrationAudio = $('#celebration-audio');
const soundToggle = $('#sound-toggle');
celebrationAudio.loop = true;
let celebrationChecked = false;
let soundArmed = false;
let toastTimer;
function notify(message) {
  toast.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function setSoundButton(label, pressed) {
  $('.sound-text').textContent = label;
  soundToggle.setAttribute('aria-pressed', String(pressed));
  soundToggle.setAttribute('aria-label', pressed ? 'Stop celebration chime' : 'Play New Year celebration chime');
}
function playChime() {
  const request = celebrationAudio.play();
  if (request) request.catch(() => { soundArmed = false; setSoundButton('PLAY SOUND', false); });
}
celebrationAudio.pause();
setSoundButton('PLAY SOUND', false);
soundToggle.addEventListener('click', () => {
  if (!celebrationAudio.paused && !celebrationAudio.ended) {
    celebrationAudio.pause(); celebrationAudio.currentTime = 0; soundArmed = false; setSoundButton('PLAY SOUND', false);
  } else {
    soundArmed = true; setSoundButton('STOP SOUND', true); playChime();
  }
});
function setGreeting(message) { $('#official-message').textContent = message; }
function runCelebration() {
  document.body.classList.add('celebrate');
  const host = $('#fireworks');
  for (let i = 0; i < 9; i++) {
    const spark = document.createElement('i'); spark.className = 'firework';
    spark.style.setProperty('--x', `${12 + Math.random() * 76}%`);
    spark.style.setProperty('--y', `${12 + Math.random() * 58}%`);
    spark.style.setProperty('--dx', `${Math.random() * 70 - 35}px`);
    spark.style.setProperty('--dy', `${Math.random() * 65 - 32}px`);
    spark.style.setProperty('--c', i % 2 ? '#E8D4A8' : '#9875EF'); host.append(spark);
  }
  setTimeout(() => { host.replaceChildren(); document.body.classList.remove('celebrate'); }, 1900);
}
function updateMode() {
  const active = getEditionState() === 'active';
  $('#countdown-wrap').hidden = active;
  $('#active-banner').hidden = !active;
  $('#lock-state').textContent = active ? 'AVAILABLE NOW' : 'SEALED UNTIL 2027';
  $('#seal').hidden = active;
  $('#locked-note').hidden = active;
  $('#official-message').hidden = !active;
  $('#wish-heading').textContent = active ? 'A wish for the year ahead.' : 'A message, held\nfor the right moment.';
  $('#wish-heading').style.whiteSpace = 'pre-line';
  $('#hero-title').textContent = active ? EDITION.activeTitle : 'A new year,\nfull of possibility.';
  $('#hero-title').style.whiteSpace = 'pre-line';
  $('#hero-lede').textContent = active ? EDITION.activeIntro : 'A wish prepared before the year. Ready to meet you when 2027 begins.';
  $('#status-label').textContent = active ? 'THE WISH IS NOW OPEN' : 'PREPARED IN ADVANCE';
  $('#topbar-state').textContent = active ? '2027 · WISH UNLOCKED' : 'PRE-LAUNCH · 2027';
  $('#hero-cta').textContent = active ? 'Open the official wish ↗' : 'Create your own greeting ↗';
  $('#hero-cta').href = active ? '#official' : '#create-greeting';
  $('#footer-state').textContent = active ? '2027 ACTIVE EDITION' : 'PRE-LAUNCH EDITION';
  $('#generator-hint').textContent = active ? 'Your greeting is ready to make and share.' : 'Create a personal New Year greeting for someone you care about.';
  setGreeting(EDITION.officialGreeting);
  if (active && !celebrationChecked) {
    celebrationChecked = true;
    try {
      const key = `sg-ny-celebrated-${EDITION.year}`;
      if (!localStorage.getItem(key)) { runCelebration(); if (soundArmed) { playChime(); setSoundButton('STOP SOUND', true); } localStorage.setItem(key, 'yes'); }
    } catch { runCelebration(); if (soundArmed) { playChime(); setSoundButton('STOP SOUND', true); } }
  }
}
function updateCountdown() {
  if (getEditionState() === 'active') { updateMode(); return; }
  const time = getCountdown();
  for (const key of ['days', 'hours', 'minutes', 'seconds']) $(`#${key}`).textContent = String(time[key]).padStart(2, '0');
}
updateMode(); updateCountdown(); setInterval(updateCountdown, 1000);

$('#theme-toggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  const light = next === 'light';
  $('#theme-toggle').setAttribute('aria-label', `Switch to ${light ? 'dark' : 'light'} theme`);
  $('.theme-text').textContent = light ? 'DARK' : 'LIGHT';
  $('.theme-icon').textContent = light ? '☾' : '☼';
  document.querySelector('meta[name="theme-color"]').content = light ? '#F4F2FA' : '#080D20';
  try { localStorage.setItem('sg-ny-theme', next); } catch { notify('Theme changed for this visit. Browser storage is unavailable.'); }
});
const savedTheme = document.documentElement.dataset.theme === 'light';
$('#theme-toggle').setAttribute('aria-label', `Switch to ${savedTheme ? 'dark' : 'light'} theme`);
$('.theme-text').textContent = savedTheme ? 'DARK' : 'LIGHT';
$('.theme-icon').textContent = savedTheme ? '☾' : '☼';

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in-view'); revealObserver.unobserve(entry.target); }
  }), { threshold: .08 });
  document.querySelectorAll('.wish-layout,.feature-strip,.personal-grid,.section-heading,.planner-card,.reflection-grid,.future-grid').forEach((element, index) => {
    element.classList.add('reveal'); element.style.transitionDelay = `${Math.min(index % 3, 2) * 70}ms`; revealObserver.observe(element);
  });
}

let currentGreeting = '';
$('#greeting-form').addEventListener('submit', event => {
  event.preventDefault();
  try {
    currentGreeting = personalizedGreeting($('#recipient').value);
    $('#generated-message').textContent = currentGreeting;
    $('#copy-greeting').disabled = false; $('#share-greeting').disabled = false; $('#download-card').disabled = false;
  } catch (error) { notify(error.message); }
});
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); notify('Copied to clipboard.'); }
  catch {
    const area = document.createElement('textarea'); area.value = text; area.style.position = 'fixed'; area.style.opacity = '0';
    document.body.append(area); area.select();
    try { document.execCommand('copy'); notify('Copied to clipboard.'); } catch { notify('Copy is unavailable in this browser.'); }
    area.remove();
  }
}
$('#copy-greeting').addEventListener('click', () => currentGreeting && copyText(currentGreeting));
async function share(message) {
  const text = shareText(message);
  const url = new URL('/', location.href).href;
  if (navigator.share) {
    try { await navigator.share({ title: `A New Year wish from ${EDITION.creator}`, text, url }); }
    catch (error) { if (error.name !== 'AbortError') notify('Sharing is unavailable right now.'); }
  } else await copyText(`${text}\n\n${url}`);
}
$('#share-greeting').addEventListener('click', () => currentGreeting && share(currentGreeting));
$('#download-card').addEventListener('click', () => {
  if (!currentGreeting) return;
  const escapeXml = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);
  const cardBody = currentGreeting.replace(/^Dear .+?,\s*/, '').replace(/\s*Wished by Stephen Njenga\.$/, '').trim();
  const words = cardBody.split(/\s+/); const lines = []; let line = '';
  for (const word of words) {
    if (line && `${line} ${word}`.length > 35) { lines.push(line); line = word; }
    else line += `${line ? ' ' : ''}${word}`;
  }
  if (line) lines.push(line);
  const textLines = lines.map((part, index) => `<text x="90" y="${435 + index * 46}" class="message">${escapeXml(part)}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="#080D20"/><rect x="34" y="34" width="1012" height="1282" rx="4" fill="none" stroke="#9875EF" stroke-opacity=".65"/><text x="90" y="150" class="small">A NEW YEAR WISH · 2027</text><text x="90" y="270" class="title">Dear ${escapeXml($('#recipient').value.trim())},</text><text x="90" y="365" class="small">MAY THE YEAR AHEAD BRING YOU</text>${textLines}<text x="90" y="1120" class="small">PREPARED BEFORE THE YEAR. SHARED AS THE YEAR BEGINS.</text><text x="90" y="1210" class="sign">Wished by Stephen Njenga.</text><text x="925" y="1250" class="star">✳</text><style>.title,.sign{font-family:Georgia,serif;fill:#FFFFFF}.title{font-size:58px}.sign{font-size:34px}.message{font-family:Georgia,serif;font-size:31px;fill:#D9DCE8}.small{font-family:Arial,sans-serif;font-size:17px;letter-spacing:4px;fill:#E8D4A8}.star{font-size:60px;fill:#E8D4A8}</style></svg>`;
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }); const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = `new-year-${EDITION.year}-greeting.svg`; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$('#share-official').addEventListener('click', () => {
  share(`${EDITION.officialGreeting}\n\n${EDITION.signature}`);
});
$('#share-website').addEventListener('click', async () => {
  const url = new URL('/', location.href).href;
  if (navigator.share) {
    try { await navigator.share({ title: 'Stephen Genz New Year Experience 2027', text: 'Create and share a personal New Year greeting.', url }); }
    catch (error) { if (error.name !== 'AbortError') notify('Sharing is unavailable right now.'); }
  } else {
    try { await copyText(url); }
    catch { notify('Copy is unavailable in this browser.'); }
  }
});
$('#copy-site-link').addEventListener('click', () => copyText(new URL('/', location.href).href));
for (const platform of ['whatsapp', 'telegram', 'facebook']) {
  $(`#share-${platform}`).addEventListener('click', async () => {
    const url = new URL('/', location.href).href;
    const text = 'Create and share a personal New Year greeting.';
    try {
      const opened = await openShareWindow(socialShareUrl(platform, url, text), `${text}\n${url}`);
      notify(opened ? `Opening ${platform[0].toUpperCase()}${platform.slice(1)}…` : 'Website link copied.');
    } catch { notify('Sharing is unavailable right now.'); }
  });
}

function renderList(listName) {
  const list = read(`list-${listName}`, []);
  const root = $(`#list-${listName}`); root.replaceChildren();
  list.forEach((item, index) => {
    const li = document.createElement('li'); if (item.done) li.classList.add('done');
    const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = Boolean(item.done); checkbox.setAttribute('aria-label', `Mark ${item.text} complete`);
    checkbox.addEventListener('change', () => { item.done = checkbox.checked; write(`list-${listName}`, list); renderList(listName); });
    const label = document.createElement('span'); label.textContent = item.text;
    const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', `Remove ${item.text}`);
    remove.addEventListener('click', () => { list.splice(index, 1); write(`list-${listName}`, list); renderList(listName); });
    li.append(checkbox, label, remove); root.append(li);
  });
}
['goals', 'bucket', 'milestones'].forEach(name => {
  renderList(name);
  document.querySelector(`[data-list="${name}"]`).addEventListener('submit', event => {
    event.preventDefault(); const input = event.currentTarget.querySelector('input'); const text = input.value.trim(); if (!text) return;
    const list = read(`list-${name}`, []); list.push({ text, done: false });
    if (!write(`list-${name}`, list)) return notify('Could not save. Browser storage may be unavailable.');
    input.value = ''; renderList(name);
  });
});

const reflection = $('#reflection-text');
reflection.value = read('reflection', '');
$('#reflection-form').addEventListener('submit', event => {
  event.preventDefault();
  $('#reflection-status').textContent = write('reflection', reflection.value) ? 'Saved on this device only' : 'Browser storage unavailable';
  notify($('#reflection-status').textContent);
});

const letter = $('#future-letter'); const date = $('#future-date');
letter.value = read('future-letter', ''); date.value = read('future-date', '');
function refreshLetterReminder() {
  const reminder = $('#letter-reminder');
  if (date.value && new Date(`${date.value}T00:00:00`) <= new Date()) {
    reminder.hidden = false; reminder.textContent = 'Your revisit date has arrived. This reminder appears when you open this page; it does not send a notification.';
  } else reminder.hidden = true;
}
refreshLetterReminder();
$('#future-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!date.value || !letter.value.trim()) return notify('Add a date and write a note before saving.');
  const okA = write('future-date', date.value); const okB = write('future-letter', letter.value);
  if (!okA || !okB) return notify('Could not save. Browser storage may be unavailable.');
  refreshLetterReminder(); notify('Your private letter is saved on this device.');
});
