import { describe, it, expect } from "vitest";
import {
  isValidPhoneNumber,
  isValidMobileNumber,
  sanitizeMobileNumber,
  normalizePrefilledMobile,
  isValidEmail,
  isValidText,
  isValidInteger,
  isDateAfter,
  isValidCalendarDate,
  addYearsClamped,
  formatDateToYYYYMMDD,
  validateBirthDateAndTime,
  validateAppointmentDate,
} from "./validation";

describe("Validation Utility Tests", () => {
  describe("Email Validation", () => {
    it("fails when required email is empty or whitespace", () => {
      expect(isValidEmail("", true)).toBe(false);
      expect(isValidEmail("   ", true)).toBe(false);
      expect(isValidEmail(null, true)).toBe(false);
      expect(isValidEmail(undefined, true)).toBe(false);
    });

    it("passes when optional email is empty", () => {
      expect(isValidEmail("", false)).toBe(true);
      expect(isValidEmail("   ", false)).toBe(true);
      expect(isValidEmail(null, false)).toBe(true);
      expect(isValidEmail(undefined, false)).toBe(true);
    });

    it("validates legitimate email addresses across modern domains and TLDs", () => {
      expect(isValidEmail("user@gmail.com")).toBe(true);
      expect(isValidEmail("user@example.co.uk")).toBe(true);
      expect(isValidEmail("user@domain.dev")).toBe(true);
      expect(isValidEmail("user@domain.in")).toBe(true);
      expect(isValidEmail("naman.darshan@pilgrim.travel")).toBe(true);
      expect(isValidEmail("devotee+blessing@temple.org")).toBe(true);
    });

    it("rejects malformed email formats and whitespace", () => {
      expect(isValidEmail("invalid-email")).toBe(false);
      expect(isValidEmail("user@")).toBe(false);
      expect(isValidEmail("@domain.com")).toBe(false);
      expect(isValidEmail("user @domain.com")).toBe(false);
      expect(isValidEmail("user@domain .com")).toBe(false);
      expect(isValidEmail("user@@domain.com")).toBe(false);
      expect(isValidEmail("user@domain")).toBe(false);
      expect(isValidEmail("user@domain.c")).toBe(false); // Single-char TLD invalid
      expect(isValidEmail("user..name@domain.com")).toBe(false);
    });
  });

  describe("10-Digit Mobile Number Validation", () => {
    it("fails when required mobile is empty", () => {
      expect(isValidMobileNumber("", true)).toBe(false);
      expect(isValidMobileNumber("   ", true)).toBe(false);
      expect(isValidMobileNumber(null, true)).toBe(false);
      expect(isValidMobileNumber(undefined, true)).toBe(false);
    });

    it("passes when optional mobile is empty", () => {
      expect(isValidMobileNumber("", false)).toBe(true);
      expect(isValidMobileNumber("   ", false)).toBe(true);
      expect(isValidMobileNumber(null, false)).toBe(true);
      expect(isValidMobileNumber(undefined, false)).toBe(true);
    });

    it("accepts strictly 10 numeric digits", () => {
      expect(isValidMobileNumber("9876543210")).toBe(true);
      expect(isValidMobileNumber("0123456789")).toBe(true);
      expect(isValidMobileNumber(" 9876543210 ")).toBe(true);
    });

    it("rejects numbers shorter or longer than 10 digits or with non-digits", () => {
      expect(isValidMobileNumber("123456789")).toBe(false); // 9 digits
      expect(isValidMobileNumber("12345678901")).toBe(false); // 11 digits
      expect(isValidMobileNumber("+919876543210")).toBe(false); // country code
      expect(isValidMobileNumber("98765 43210")).toBe(false); // spaces
      expect(isValidMobileNumber("98765-43210")).toBe(false); // hyphens
      expect(isValidMobileNumber("98765abc10")).toBe(false); // letters
    });

    it("sanitizes mobile input to at most 10 digits", () => {
      expect(sanitizeMobileNumber("98765abc43210")).toBe("9876543210");
      expect(sanitizeMobileNumber("987654321099")).toBe("9876543210");
      expect(sanitizeMobileNumber("123-45")).toBe("12345");
    });

    it("normalizes prefilled mobile numbers by stripping +91 or leading 0", () => {
      expect(normalizePrefilledMobile("+91 98765 43210")).toBe("9876543210");
      expect(normalizePrefilledMobile("09876543210")).toBe("9876543210");
      expect(normalizePrefilledMobile("9876543210")).toBe("9876543210");
      expect(normalizePrefilledMobile(null)).toBe("");
    });
  });

  describe("International Phone Validation", () => {
    it("fails when required phone is empty", () => {
      expect(isValidPhoneNumber("", true)).toBe(false);
      expect(isValidPhoneNumber("   ", true)).toBe(false);
      expect(isValidPhoneNumber(null, true)).toBe(false);
      expect(isValidPhoneNumber(undefined, true)).toBe(false);
    });

    it("passes when optional phone is empty", () => {
      expect(isValidPhoneNumber("", false)).toBe(true);
      expect(isValidPhoneNumber("   ", false)).toBe(true);
      expect(isValidPhoneNumber(null, false)).toBe(true);
      expect(isValidPhoneNumber(undefined, false)).toBe(true);
    });

    it("accepts valid international and national numbers", () => {
      expect(isValidPhoneNumber("+14155552671")).toBe(true);
      expect(isValidPhoneNumber("+91 98765 43210")).toBe(true);
      expect(isValidPhoneNumber("9876543210")).toBe(true);
      expect(isValidPhoneNumber("+44 20 7946 0919")).toBe(true);
      expect(isValidPhoneNumber("+61 (2) 9876-5432")).toBe(true);
      expect(isValidPhoneNumber("020 7946 0919")).toBe(true);
    });

    it("rejects invalid, alphabetic, or out-of-range phone numbers", () => {
      expect(isValidPhoneNumber("abc")).toBe(false);
      expect(isValidPhoneNumber("123")).toBe(false); // Too short (< 7 digits)
      expect(isValidPhoneNumber("+91 123")).toBe(false);
      expect(isValidPhoneNumber("phone1234567")).toBe(false);
      expect(isValidPhoneNumber("1234567890123456")).toBe(false); // > 15 digits
      expect(isValidPhoneNumber("++919876543210")).toBe(false);
    });
  });

  describe("Text & Name Validation", () => {
    it("enforces required, trimmed, and minimum length", () => {
      expect(isValidText("", { required: true })).toBe(false);
      expect(isValidText("   ", { required: true })).toBe(false);
      expect(isValidText("A", { required: true, minLength: 2 })).toBe(false);
      expect(isValidText("John Doe", { required: true, minLength: 2 })).toBe(true);
      expect(isValidText("", { required: false })).toBe(true);
    });

    it("enforces maximum length bounds", () => {
      expect(isValidText("a".repeat(501), { maxLength: 500 })).toBe(false);
      expect(isValidText("a".repeat(500), { maxLength: 500 })).toBe(true);
      expect(isValidText("", 1000)).toBe(true);
      expect(isValidText("hello", 1000)).toBe(true);
      expect(isValidText("a".repeat(1001), 1000)).toBe(false);
    });
  });

  describe("Integer Validation (Preventing NaN)", () => {
    it("correctly checks integer ranges and blocks NaN", () => {
      expect(isValidInteger("", { required: true })).toBe(false);
      expect(isValidInteger(NaN, { required: true })).toBe(false);
      expect(isValidInteger("abc", { required: true })).toBe(false);
      expect(isValidInteger(0, { min: 1, max: 10 })).toBe(false);
      expect(isValidInteger(1, { min: 1, max: 10 })).toBe(true);
      expect(isValidInteger(10, { min: 1, max: 10 })).toBe(true);
      expect(isValidInteger(11, { min: 1, max: 10 })).toBe(false);
      expect(isValidInteger("5", { min: 1, max: 10 })).toBe(true);
      expect(isValidInteger(2.5, { min: 1, max: 10 })).toBe(false); // Non-integer
      expect(isValidInteger("", { required: false })).toBe(true);
    });
  });

  describe("Date Ordering (Accommodation Check-in / Check-out)", () => {
    it("ensures checkout is strictly after checkin", () => {
      expect(isDateAfter("2026-10-02", "2026-10-01")).toBe(true);
      expect(isDateAfter("2026-10-01", "2026-10-01")).toBe(false); // Equal
      expect(isDateAfter("2026-09-30", "2026-10-01")).toBe(false); // Inverted
      expect(isDateAfter("", "2026-10-01")).toBe(false);
      expect(isDateAfter("2026-10-02", "")).toBe(false);
    });
  });

  describe("Astro Birth Date/Time & Appointment Date Validation", () => {
    const fixedNow = new Date(2026, 11, 2, 16, 55); // 2026-12-02 16:55

    it("rejects non-existent calendar dates", () => {
      expect(isValidCalendarDate("2026-02-30")).toBe(false);
      expect(isValidCalendarDate("2026-13-01")).toBe(false);
      expect(isValidCalendarDate("2024-02-29")).toBe(true);
    });

    it("accepts birth dates and times up to current date and time only", () => {
      expect(validateBirthDateAndTime("1995-05-15", "23:59", fixedNow)).toBeNull();
      expect(validateBirthDateAndTime("2026-12-02", "16:55", fixedNow)).toBeNull();
      expect(validateBirthDateAndTime("2026-12-02", "09:30", fixedNow)).toBeNull();

      expect(validateBirthDateAndTime("2026-12-03", "10:00", fixedNow)).toBe(
        "Birth date cannot be in the future."
      );
      expect(validateBirthDateAndTime("2026-12-02", "16:56", fixedNow)).toBe(
        "Birth time cannot be in the future."
      );
      expect(validateBirthDateAndTime("2026-02-30", "10:00", fixedNow)).toBe(
        "Please enter a valid birth date."
      );
      expect(validateBirthDateAndTime("1899-12-31", "10:00", fixedNow)).toBe(
        "Please enter a valid birth date."
      );
      expect(validateBirthDateAndTime("2000-01-01", "25:00", fixedNow)).toBe(
        "Please enter a valid birth time."
      );
    });

    it("accepts appointment dates from current date up to 1 year ahead", () => {
      expect(validateAppointmentDate("2026-12-02", fixedNow)).toBeNull();
      expect(validateAppointmentDate("2027-12-02", fixedNow)).toBeNull();

      expect(validateAppointmentDate("2026-12-01", fixedNow)).toBe(
        "Appointment date cannot be in the past."
      );
      expect(validateAppointmentDate("2027-12-03", fixedNow)).toBe(
        "Appointment date must be within 1 year from today."
      );
      expect(validateAppointmentDate("2026-02-30", fixedNow)).toBe(
        "Please enter a valid appointment date."
      );
    });

    it("clamps leap day Feb 29 when adding 1 year", () => {
      const leapDay = new Date(2024, 1, 29);
      expect(formatDateToYYYYMMDD(addYearsClamped(leapDay, 1))).toBe("2025-02-28");
    });
  });
});
