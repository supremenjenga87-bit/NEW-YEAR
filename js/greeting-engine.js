import { EDITION } from './config.js';

export function personalizedGreeting(name) {
  const recipient = name.trim().replace(/\s+/g, ' ');
  if (!recipient) throw new Error('Add a name to create a greeting.');
  return `Dear ${recipient},

As we step into ${EDITION.year}, I hope this year brings you fresh hope, genuine happiness, good health, and opportunities that help you grow. May you find the courage to start what matters, the patience to keep going when things get difficult, and the wisdom to appreciate how far you have come. May your days be filled with people who support you, laughter that makes the hard moments lighter, and experiences that remind you how much life has to offer. I hope you achieve goals that once felt distant, discover new strengths, and create memories you will look back on with a smile. If challenges come, may they make you wiser without taking away your confidence; if good things come, may you receive them with gratitude and share your joy generously. Remember that you do not need to have everything figured out at once. Take each day as it comes, celebrate the small wins, learn from the setbacks, and keep moving towards the life you want to build. May ${EDITION.year} be a meaningful chapter filled with peace, progress, purpose, and moments worth remembering.

Happy New Year!
${EDITION.signature}`;
}
export function shareText(message) { return `${message}\n\n${EDITION.preparedLine}`; }
