
export function addCalendarDays(
  date: string,
  days: number
): string {
  const [year, month, day] = date.split("-").map(Number);

  const result = new Date(
    Date.UTC(year, month - 1, day + days)
  );

  return [
    result.getUTCFullYear(),
    String(result.getUTCMonth() + 1).padStart(2, "0"),
    String(result.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

export function getBusinessDate(
  date: Date,
  timezone: string
): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function getLocalDateTimeParts(
  date: Date,
  timezone: string
) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  return Object.fromEntries(
    parts.map((part) => [part.type, Number(part.value)])
  );
}

// Convert a shop's local midnight into an actual UTC instant.
export function localMidnightToUTC(
  date: string,
  timezone: string
): Date {
  const [year, month, day] = date.split("-").map(Number);

  const target = Date.UTC(year, month - 1, day);

  let guess = target;

  for (let i = 0; i < 4; i++) {
    const parts = getLocalDateTimeParts(
      new Date(guess),
      timezone
    );

    const representedAsUTC = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second
    );

    const difference = target - representedAsUTC;

    guess += difference;

    if (difference === 0) break;
  }

  const result = new Date(guess);

  // Reject unusual invalid/nonexistent local midnight cases
  // instead of silently calculating incorrect business boundaries.
  const parts = getLocalDateTimeParts(result, timezone);

  if (
    parts.year !== year ||
    parts.month !== month ||
    parts.day !== day ||
    parts.hour !== 0 ||
    parts.minute !== 0
  ) {
    throw new Error(
      `Unable to resolve midnight for ${date} in ${timezone}`
    );
  }

  return result;
}

export function getBusinessDayRange(
  date: string,
  timezone: string
) {
  const start = localMidnightToUTC(date, timezone);

  const nextDate = addCalendarDays(date, 1);

  const end = localMidnightToUTC(nextDate, timezone);

  return {
    start,
    end,
  };
}
