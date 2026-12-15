import { describe, expect, it } from "vitest";
import { canStartUpiDonation } from "@/lib/donation-submission";

const validDonation = {
  name: "Meena Kumar",
  amount: "500",
};

describe("canStartUpiDonation", () => {
  it("requires only a donor name and a positive amount before opening UPI", () => {
    expect(canStartUpiDonation(validDonation)).toBe(true);
    expect(canStartUpiDonation({ ...validDonation, name: "" })).toBe(false);
    expect(canStartUpiDonation({ ...validDonation, amount: "" })).toBe(false);
  });
});