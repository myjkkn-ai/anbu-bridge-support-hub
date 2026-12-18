import { describe, expect, it } from "vitest";
import { facilityDetails, getFacilityDetail } from "@/lib/facility-details";

describe("facility details", () => {
  it("keeps a distinct English detail record for each of the 12 facility cards", () => {
    expect(facilityDetails).toHaveLength(12);
    expect(new Set(facilityDetails.map((facility) => facility.slug)).size).toBe(12);

    for (const facility of facilityDetails) {
      expect(getFacilityDetail(facility.slug)).toEqual(facility);
      expect(facility.title.en).toMatch(/[A-Za-z]/);
      expect(facility.title.ta).toMatch(/[\u0B80-\u0BFF]/);
      expect(facility.title.hi).toMatch(/[\u0900-\u097F]/);
      expect(facility.features).toHaveLength(5);
      expect(facility.features.every((feature) => feature.en.length > 0 && feature.ta.length > 0 && feature.hi.length > 0)).toBe(true);
      expect(facility.gallery).toHaveLength(2);
      expect(new Set(facility.gallery).size).toBe(2);
      expect(facility.gallery?.every((image) => image.startsWith("/__l5e/assets-v1/"))).toBe(true);
    }
  });
});