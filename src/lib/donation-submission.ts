export type DonationSubmissionDetails = {
  name: string;
  phone: string;
  email: string;
  address: string;
  donationType: string;
  amount: string;
  hasDonorPhoto: boolean;
  hasConsent: boolean;
};

export function canSubmitDonation(details: DonationSubmissionDetails) {
  const hasRequiredDetails = Boolean(
    details.name.trim()
    && details.phone.trim()
    && details.email.trim()
    && details.address.trim()
    && details.donationType
  );
  const hasMoneyAmount = details.donationType !== "money" || Number(details.amount) > 0;

  return hasRequiredDetails && hasMoneyAmount && details.hasDonorPhoto && details.hasConsent;
}