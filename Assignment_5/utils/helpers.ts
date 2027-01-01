/**
 * Extracts a numeric PKR price from Daraz price text such as "Rs. 1,499" or "Rs.2,500".
 * Returns null if no valid number can be parsed.
 */
export function parsePricePkr(priceText: string): number | null {
  const cleaned = priceText.replace(/,/g, '').match(/\d+(?:\.\d+)?/);
  if (!cleaned) return null;
  const value = Number.parseFloat(cleaned[0]);
  return Number.isFinite(value) ? value : null;
}

/**
 * Checks whether a numeric price falls within [min, max] inclusive.
 */
export function isPriceWithinRange(price: number, min: number, max: number): boolean {
  return price >= min && price <= max;
}
