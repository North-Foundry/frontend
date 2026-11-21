const romeDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Rome',
  month: 'numeric',
  day: 'numeric',
});

/**
 * Includes 8 December through 6 January in Rome, regardless of the browser's time zone.
 */
export function isChristmasSeason(now: Date): boolean {
  const date = romeDate.formatToParts(now);
  const month = Number(date.find((part) => part.type === 'month')?.value);
  const day = Number(date.find((part) => part.type === 'day')?.value);
  return (month === 12 && day >= 8) || (month === 1 && day <= 6);
}
