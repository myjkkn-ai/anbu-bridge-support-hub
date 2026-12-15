export type UpiDonationDetails = {
  name: string;
  amount: string;
};

export function canStartUpiDonation(details: UpiDonationDetails) {
  return Boolean(details.name.trim()) && Number(details.amount) > 0;
}