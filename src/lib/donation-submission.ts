import { normalizeUpiAmount } from "@/lib/upi";

export type UpiDonationDetails = {
  name: string;
  amount: string;
};

export function canStartUpiDonation(details: UpiDonationDetails) {
  return Boolean(details.name.trim()) && Boolean(normalizeUpiAmount(details.amount));
}