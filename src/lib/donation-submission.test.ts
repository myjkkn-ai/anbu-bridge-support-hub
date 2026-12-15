import { describe, expect, it } from "vitest";
import { canSubmitDonation } from "@/lib/donation-submission";

const validDonation = {
  name: "Meena Kumar",
  phone: "9876543210",
  email: "meena@example.com",
  address: "Erode, Tamil Nadu",
  donationType: "money",
  amount: "500",
  hasDonorPhoto: true,
  hasConsent: true,
};

describe("canSubmitDonation", () => {
  it("requires donor details, a personal photo, consent, and an amount for money donations", () => {
    expect(canSubmitDonation(validDonation)).toBe(true);
    expect(canSubmitDonation({ ...validDonation, hasConsent: false })).toBe(false);
    expect(canSubmitDonation({ ...validDonation, hasDonorPhoto: false })).toBe(false);
    expect(canSubmitDonation({ ...validDonation, amount: "" })).toBe(false);
  });
});