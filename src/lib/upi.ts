export const UPI_RECIPIENT_ID = "4795@kotakbank";

export function createUpiPaymentUrl(amount?: string) {
  const params = new URLSearchParams({
    pa: UPI_RECIPIENT_ID,
    cu: "INR",
  });

  const normalizedAmount = amount?.trim();
  if (normalizedAmount && Number(normalizedAmount) > 0) {
    params.set("am", normalizedAmount);
  }

  return `upi://pay?${params.toString()}`;
}