/**
 * Enquiry references are generated, never sequential: a sequential number
 * would leak how many enquiries exist and hand an attacker a working guess.
 * Format is `AGA-YYMM-XXXX` (blueprint 6.3). The month is UTC so the reference
 * does not change with the server's timezone.
 *
 * The alphabet omits 0/O and 1/I. Thirty-two symbols over four positions is
 * 1,048,576 values per month, far more than an enquiry volume can exhaust.
 */
export const referenceAlphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function referenceMonth(now: Date): string {
  const year = String(now.getUTCFullYear()).slice(-2);
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${year}${month}`;
}

/**
 * `random` is injected so tests are deterministic; production passes
 * `() => randomInt(0, referenceAlphabet.length) / referenceAlphabet.length`.
 */
export function createEnquiryReference(now: Date, random: () => number): string {
  let suffix = "";
  for (let index = 0; index < 4; index += 1) {
    const raw = random();
    const position = Number.isFinite(raw) ? Math.min(referenceAlphabet.length - 1, Math.floor(raw * referenceAlphabet.length)) : 0;
    suffix += referenceAlphabet[Math.max(0, position)];
  }
  return `AGA-${referenceMonth(now)}-${suffix}`;
}
