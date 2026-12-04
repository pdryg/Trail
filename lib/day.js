// Trail's day runs from 4am to 4am, so a 12:30am reflection still counts for the evening before.
export const RESET_HOUR = 4;
export const MORNING_CLOSES = 14; // 2pm
export const EVENING_OPENS = 17; // 5pm

export function trailDay(now = new Date()) {
  const shifted = new Date(now.getTime() - RESET_HOUR * 3600000);
  const y = shifted.getFullYear();
  const m = String(shifted.getMonth() + 1).padStart(2, '0');
  const d = String(shifted.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Which part of the day it is: 'morning' (4am–2pm), 'between' (2pm–5pm) or 'evening' (5pm–4am).
export function phase(now = new Date()) {
  const h = now.getHours();
  if (h >= RESET_HOUR && h < MORNING_CLOSES) return 'morning';
  if (h >= MORNING_CLOSES && h < EVENING_OPENS) return 'between';
  return 'evening';
}

export function prettyDate(now = new Date()) {
  const shifted = new Date(now.getTime() - RESET_HOUR * 3600000);
  return shifted.toLocaleDateString('en-CA', { weekday: 'long', month: 'short', day: 'numeric' });
}
