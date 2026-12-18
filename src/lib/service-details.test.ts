import { describe, expect, it } from "vitest";
import { getServiceDetail, serviceDetails } from "@/lib/service-details";

describe("service details", () => {
  it("keeps a distinct detail record for each of the six service cards", () => {
    expect(serviceDetails).toHaveLength(6);
    expect(new Set(serviceDetails.map((service) => service.slug)).size).toBe(6);

    for (const service of serviceDetails) {
      expect(getServiceDetail(service.slug)).toEqual(service);
      expect(service.title.en).toMatch(/[A-Za-z]/);
      expect(service.title.ta).toMatch(/[\u0B80-\u0BFF]/);
      expect(service.topics.length).toBeGreaterThanOrEqual(9);
      expect(service.topics.every((item) => item.description.en.length > 40 && item.description.ta.length > 20)).toBe(true);
    }
  });
});