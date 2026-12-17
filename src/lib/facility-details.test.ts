import { describe, expect, it } from "vitest";
import { facilityDetails, getFacilityDetail } from "@/lib/facility-details";

describe("facility details", () => {
  it("keeps a distinct English detail record for each of the 12 facility cards", () => {
    expect(facilityDetails).toHaveLength(12);
    expect(new Set(facilityDetails.map((facility) => facility.slug)).size).toBe(12);

    for (const facility of facilityDetails) {
      expect(getFacilityDetail(facility.slug)).toEqual(facility);
      expect(facility.title).toMatch(/[A-Za-z]/);
      expect(facility.features).toHaveLength(5);
      expect(facility.features.every((feature) => feature.title.length > 0 && feature.description.length > 0)).toBe(true);
    }
  });
});