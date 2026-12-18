import {
  helpApplicationStatuses,
  isHelpApplicationStatus,
  manualHelpApplicationStatusOptions,
} from "./help-application-status";

describe("help application status safeguards", () => {
  it("starts with all supported progress states", () => {
    expect(helpApplicationStatuses).toEqual(["pending", "otp_sent", "confirmed", "completed"]);
  });

  it("does not allow staff to manually mark an OTP as sent", () => {
    expect(manualHelpApplicationStatusOptions).toEqual(["pending", "confirmed", "completed"]);
    expect(manualHelpApplicationStatusOptions).not.toContain("otp_sent");
  });

  it("recognises only supported stored statuses", () => {
    expect(isHelpApplicationStatus("confirmed")).toBe(true);
    expect(isHelpApplicationStatus("declined")).toBe(false);
  });
});