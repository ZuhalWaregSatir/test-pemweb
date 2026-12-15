const DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const DATETIME_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

const DAY_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  timeZone: "Asia/Jakarta",
});

const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const TIME_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export function formatTanggal(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return DATE_FORMATTER.format(date);
}

export function formatTanggalWaktu(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${DATETIME_FORMATTER.format(date)} WIB`;
}

export function formatAgendaParts(iso: string): {
  hari: string;
  bulanTahun: string;
  jam: string;
} {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { hari: "--", bulanTahun: "-", jam: "-" };
  }
  return {
    hari: DAY_FORMATTER.format(date),
    bulanTahun: MONTH_YEAR_FORMATTER.format(date),
    jam: `${TIME_FORMATTER.format(date)} WIB`,
  };
}

export function toDatetimeLocalValue(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

const TITLE_PREFIXES = new Set([
  "dr.",
  "drg.",
  "prof.",
  "h.",
  "hj.",
  "kh.",
  "drs.",
  "ir.",
  "plt.",
]);

export function getInitials(fullName: string): string {
  const beforeComma = fullName.split(",")[0] || fullName;
  const tokens = beforeComma
    .trim()
    .split(/\s+/)
    .filter((token) => !TITLE_PREFIXES.has(token.toLowerCase()));
  if (tokens.length === 0) return "PK";
  if (tokens.length === 1) return tokens[0].slice(0, 2).toUpperCase();
  return `${tokens[0][0]}${tokens[1][0]}`.toUpperCase();
}
