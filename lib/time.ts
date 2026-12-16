/** All church times are Lagos local time (WAT, UTC+1, no daylight saving). */
export const CHURCH_TZ = "Africa/Lagos";

/** Offset (ms) of a timezone from UTC at a given instant. */
function tzOffset(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const v = Object.fromEntries(parts.map((p) => [p.type, Number(p.value)]));
  const asUtc = Date.UTC(v.year, v.month - 1, v.day, v.hour, v.minute, v.second);
  return asUtc - date.getTime();
}

/** "2026-12-20T17:00" (church local) -> Date (UTC instant). */
export function churchLocalToDate(local: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local);
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  const first = guess - tzOffset(new Date(guess), CHURCH_TZ);
  return new Date(guess - tzOffset(new Date(first), CHURCH_TZ));
}

/** Date -> "2026-12-20T17:00" in church local time (for <input type="datetime-local">). */
export function dateToChurchLocal(date: Date): string {
  const shifted = new Date(date.getTime() + tzOffset(date, CHURCH_TZ));
  return shifted.toISOString().slice(0, 16);
}

export function formatEventDate(iso: string) {
  const d = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleString("en-US", { ...o, timeZone: CHURCH_TZ });
  return {
    day: f({ day: "2-digit" }),
    month: f({ month: "short" }),
    full: f({ weekday: "long", month: "long", day: "numeric", year: "numeric" }),
    time: f({ hour: "numeric", minute: "2-digit" }),
  };
}

/** "18:30" -> "6:30 PM" */
export function formatClock(hhmm: string) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!m) return hhmm;
  const h = +m[1];
  return `${((h + 11) % 12) + 1}:${m[2]} ${h < 12 ? "AM" : "PM"}`;
}

/** Current time helpers (kept out of components so render stays pure for the linter). */
export function now() {
  return new Date();
}

export function daysAgo(n: number) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}
