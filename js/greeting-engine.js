import { EDITION } from './config.js';

export function personalizedGreeting(name) {
  const recipient = name.trim().replace(/\s+/g, ' ');
  if (!recipient) throw new Error('Add a name to create a greeting.');
  return `Dear ${recipient},\n\nMay ${EDITION.year} bring you hope, happiness, room to grow, and exciting new opportunities. May you keep becoming the person you want to be, feel grateful for the good around you, and find success in the experiences that matter most.\n\nHappy New Year!\n${EDITION.signature}`;
}
export function shareText(message) { return `${message}\n\n${EDITION.preparedLine}`; }
