const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export function lastShipLabel(row: { lastShip?: { title?: string } | null; example?: boolean }) {
  if (row.lastShip?.title) return row.lastShip.title;
  if (row.example) return "live example";
  return "no public release yet";
}

export function activityLabel(row: { activity?: string; lastShip?: { title?: string } | null; example?: boolean }) {
  if (row.lastShip?.title || row.activity === "release read") return "release read";
  if (row.example || row.activity === "live example") return "live example";
  if (row.activity === "source read") return "source read";
  return "unread";
}

export function formatShipDate(value: string | null | undefined) {
  if (!value) return "unread";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "unread";
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}
