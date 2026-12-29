import { EDITION } from './config.js';

// Convert a wall-clock time in the configured IANA zone to a UTC instant. The
// launch boundary is calculated independently of the visitor's local timezone.
function zonedWallTimeToUtc(wallTime, timeZone) {
  const [date, time] = wallTime.split('T');
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute, second] = time.split(':').map(Number);
  const wanted = Date.UTC(year, month - 1, day, hour, minute, second || 0);
  let candidate = wanted;
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  for (let i = 0; i < 4; i++) {
    const parts = Object.fromEntries(formatter.formatToParts(new Date(candidate)).map(p => [p.type, p.value]));
    const seen = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
    const delta = wanted - seen;
    candidate += delta;
    if (delta === 0) break;
  }
  return candidate;
}

export const launchInstant = zonedWallTimeToUtc(EDITION.launchDate, EDITION.timezone);
export function getEditionState(now = Date.now()) {
  return now >= launchInstant ? 'active' : 'prelaunch';
}
export function getCountdown(now = Date.now()) {
  const remaining = Math.max(0, launchInstant - now);
  const totalSeconds = Math.floor(remaining / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    remaining
  };
}
