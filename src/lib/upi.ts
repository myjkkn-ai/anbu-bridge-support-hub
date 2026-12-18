export const UPI_RECIPIENT_ID = "9655604795@kotakbank";
export const MAX_UPI_DONATION_AMOUNT = 10_000_000;

export function normalizeUpiAmount(amount?: string) {
  const value = amount?.trim() ?? "";

  if (!/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(value)) return null;

  const numericAmount = Number(value);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > MAX_UPI_DONATION_AMOUNT) return null;

  return numericAmount.toFixed(2).replace(/\.00$/, "");
}

export function createUpiPaymentUrl(amount?: string) {
  const params = new URLSearchParams({
    pa: UPI_RECIPIENT_ID,
    cu: "INR",
  });

  const normalizedAmount = normalizeUpiAmount(amount);
  if (normalizedAmount) {
    params.set("am", normalizedAmount);
  }

  return `upi://pay?${params.toString()}`;
}