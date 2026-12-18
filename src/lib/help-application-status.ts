export const helpApplicationStatuses = ["pending", "otp_sent", "confirmed", "completed"] as const;

export type HelpApplicationStatus = (typeof helpApplicationStatuses)[number];
export type ManualHelpApplicationStatus = Exclude<HelpApplicationStatus, "otp_sent">;

export const manualHelpApplicationStatusOptions: ManualHelpApplicationStatus[] = ["pending", "confirmed", "completed"];

export const helpApplicationStatusLabels: Record<HelpApplicationStatus, string> = {
  pending: "நிலுவையில் · Pending",
  otp_sent: "OTP அனுப்பப்பட்டது · OTP sent",
  confirmed: "உறுதிப்படுத்தப்பட்டது · Confirmed",
  completed: "முடிந்தது · Completed",
};

export const helpApplicationStatusColors: Record<HelpApplicationStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  otp_sent: "bg-blue-100 text-blue-800",
  confirmed: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
};

export const isHelpApplicationStatus = (value: string): value is HelpApplicationStatus =>
  helpApplicationStatuses.includes(value as HelpApplicationStatus);