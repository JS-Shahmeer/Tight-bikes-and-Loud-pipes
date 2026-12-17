/** Platform commission taken from each ride's gross fare. */
export const PLATFORM_COMMISSION = 0.1;

/** "$45" for whole amounts, "$22.50" otherwise. */
export function usd(amount: number): string {
  const text =
    amount % 1 === 0
      ? amount.toLocaleString('en-US')
      : amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return '$' + text;
}

/** Always two decimals, e.g. "$18.93". */
export function money(amount: number): string {
  return '$' + amount.toFixed(2);
}

/** Rider's take-home after the platform commission. */
export function riderNet(gross: number): number {
  return Math.round(gross * (1 - PLATFORM_COMMISSION) * 100) / 100;
}

/** Hourly booking fare in cents: rider's rate × estimated hours. */
export function fareCents(hourlyRateCents: number, hours: number): number {
  return Math.round(hourlyRateCents * hours);
}

/** Platform's cut of a fare, in cents. Tips are not commissioned. */
export function commissionCents(fare: number): number {
  return Math.round(fare * PLATFORM_COMMISSION);
}
