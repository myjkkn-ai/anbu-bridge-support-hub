import { describe, expect, it } from "vitest";
import { createUpiPaymentUrl } from "@/lib/upi";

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
});