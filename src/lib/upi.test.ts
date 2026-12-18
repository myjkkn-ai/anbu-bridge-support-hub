import { describe, expect, it } from "vitest";
import { createUpiPaymentUrl, normalizeUpiAmount } from "@/lib/upi";

describe("createUpiPaymentUrl", () => {
  it("includes a ₹1 donation amount for the selected UPI app", () => {
    const paymentUrl = new URL(createUpiPaymentUrl("1"));

    expect(paymentUrl.searchParams.get("am")).toBe("1");
    expect(paymentUrl.searchParams.get("pa")).toBe("9655604795@kotakbank");
  });

  it("sends a donation amount only to the verified UPI recipient", () => {
    const paymentUrl = new URL(createUpiPaymentUrl("500"));

    expect(paymentUrl.protocol).toBe("upi:");
    expect(paymentUrl.searchParams.get("pa")).toBe("9655604795@kotakbank");
    expect(paymentUrl.searchParams.get("am")).toBe("500");
    expect(paymentUrl.searchParams.get("cu")).toBe("INR");
  });

  it("does not include malformed, excessive, or non-positive amounts", () => {
    for (const amount of ["0", "-10", "1e3", "10.999", "10000000.01"]) {
      expect(new URL(createUpiPaymentUrl(amount)).searchParams.get("am")).toBeNull();
    }
  });

  it("normalizes valid rupee amounts without changing their value", () => {
    expect(normalizeUpiAmount("500.50")).toBe("500.50");
    expect(normalizeUpiAmount("500.00")).toBe("500");
  });
});