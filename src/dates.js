export function todayStamp() {
  return new Date().toISOString().slice(0, 10);
}

export function parseDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid date: ${value}`);
  return d;
}

export function isWithinRange(dateStr, since, until) {
  const d = parseDate(dateStr);
  if (since && d < parseDate(since)) return false;
  if (until && d > parseDate(until)) return false;
  return true;
}
