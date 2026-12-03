const DEFAULT_TIMEZONE = "Asia/Kolkata"

export function formatSessionDate(
  isoOrDate: string | Date | null | undefined,
  timezone: string = DEFAULT_TIMEZONE
): string {
  if (!isoOrDate) return "To be announced"
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate
  if (Number.isNaN(date.getTime())) return "To be announced"

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: timezone,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date)
}

export function formatSessionTime(
  isoOrDate: string | Date | null | undefined,
  timezone: string = DEFAULT_TIMEZONE
): string {
  if (!isoOrDate) return "Time to be announced"
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate
  if (Number.isNaN(date.getTime())) return "Time to be announced"

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: timezone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date)
}

export function formatDateTimeIST(
  isoOrDate: string | Date | null | undefined,
  timezone: string = DEFAULT_TIMEZONE
): string {
  if (!isoOrDate) return "To be announced"
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate
  if (Number.isNaN(date.getTime())) return "To be announced"

  return `${new Intl.DateTimeFormat("en-IN", {
    timeZone: timezone,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date)} IST`
}
