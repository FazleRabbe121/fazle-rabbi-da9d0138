import { describe, expect, it } from "vitest";
import { storedEnquiryType } from "./ContactForm";

describe("Contact enquiry compatibility", () => {
  it("saves the Event booking choice using the existing accepted value", () => {
    expect(storedEnquiryType("Event booking")).toBe("Event Booking");
  });
  it("preserves Recruitment enquiries", () => {
    expect(storedEnquiryType("Recruitment")).toBe("Recruitment");
  });
});