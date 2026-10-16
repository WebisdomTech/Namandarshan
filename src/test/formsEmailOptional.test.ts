import { describe, it, expect } from "vitest";
import { isValidEmail, isValidPhoneNumber, normalizeDevoteeEmail } from "../utils/validation";

describe("Optional Email vs Required Email Validation Suites", () => {
  describe("Core Email Utility Specification", () => {
    it("allows empty, whitespace, null, and undefined when required = false", () => {
      expect(isValidEmail("", false)).toBe(true);
      expect(isValidEmail("   ", false)).toBe(true);
      expect(isValidEmail(null, false)).toBe(true);
      expect(isValidEmail(undefined, false)).toBe(true);
    });

    it("rejects empty, whitespace, null, and undefined when required = true (auth flows)", () => {
      expect(isValidEmail("", true)).toBe(false);
      expect(isValidEmail("   ", true)).toBe(false);
      expect(isValidEmail(null, true)).toBe(false);
      expect(isValidEmail(undefined, true)).toBe(false);
    });

    it("accepts valid email addresses regardless of required flag", () => {
      const validEmails = [
        "devotee@example.com",
        "naman.darshan@pilgrim.travel",
        "contact@temple.org",
        "user123@sub.domain.co.in",
        "bhakt+seva@mandir.net"
      ];
      validEmails.forEach((email) => {
        expect(isValidEmail(email, false)).toBe(true);
        expect(isValidEmail(email, true)).toBe(true);
      });
    });

    it("rejects malformed non-empty emails even when required = false", () => {
      const malformedEmails = [
        "notanemail",
        "user@",
        "@domain.com",
        "user@domain",
        "user..name@domain.com",
        "user@domain .com",
        "user @domain.com",
        "user@@domain.com"
      ];
      malformedEmails.forEach((email) => {
        expect(isValidEmail(email, false)).toBe(false);
        expect(isValidEmail(email, true)).toBe(false);
      });
    });
  });

  describe("Representative Non-Auth Forms Validation Logic", () => {
    // Helper to simulate standard form validation logic used across modals
    const validateFormSubmission = (formData: { name: string; mobile: string; email: string }) => {
      const errors: string[] = [];
      if (!formData.name.trim()) errors.push("Name required");
      if (!isValidPhoneNumber(formData.mobile, true)) errors.push("Valid mobile required");
      if (!isValidEmail(formData.email, false)) errors.push("Invalid email format");
      return {
        isValid: errors.length === 0,
        errors
      };
    };

    it("allows submission when email is empty and all other required fields are valid", () => {
      const result = validateFormSubmission({
        name: "Aaditya Sharma",
        mobile: "9876543210",
        email: ""
      });
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("allows submission when email is whitespace-only", () => {
      const result = validateFormSubmission({
        name: "Aaditya Sharma",
        mobile: "9876543210",
        email: "   "
      });
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("allows submission when a valid email is provided", () => {
      const result = validateFormSubmission({
        name: "Aaditya Sharma",
        mobile: "9876543210",
        email: "aaditya.sharma@example.com"
      });
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("rejects submission when non-empty email has invalid syntax", () => {
      const result = validateFormSubmission({
        name: "Aaditya Sharma",
        mobile: "9876543210",
        email: "aaditya-invalid-email"
      });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Invalid email format");
    });

    it("rejects submission when required fields (name, phone) are missing even if email is valid", () => {
      const resultMissingName = validateFormSubmission({
        name: "",
        mobile: "9876543210",
        email: "aaditya@example.com"
      });
      expect(resultMissingName.isValid).toBe(false);
      expect(resultMissingName.errors).toContain("Name required");

      const resultMissingPhone = validateFormSubmission({
        name: "Aaditya Sharma",
        mobile: "",
        email: "aaditya@example.com"
      });
      expect(resultMissingPhone.isValid).toBe(false);
      expect(resultMissingPhone.errors).toContain("Valid mobile required");
    });
  });

  describe("Authentication Forms (Login / Signup) Invariance", () => {
    const validateAuthCredentials = (credentials: { email: string; password?: string }) => {
      const errors: string[] = [];
      const trimmedEmail = credentials.email.trim();
      if (!isValidEmail(trimmedEmail, true)) {
        errors.push("Valid email is required for authentication");
      }
      if (credentials.password !== undefined && !credentials.password.trim()) {
        errors.push("Password required");
      }
      return {
        isValid: errors.length === 0,
        errors
      };
    };

    it("strictly requires email for login / authentication", () => {
      expect(validateAuthCredentials({ email: "" }).isValid).toBe(false);
      expect(validateAuthCredentials({ email: "   " }).isValid).toBe(false);
      expect(validateAuthCredentials({ email: "not-an-email" }).isValid).toBe(false);
      expect(validateAuthCredentials({ email: "user@namandarshan.com", password: "secure" }).isValid).toBe(true);
    });
  });

  describe("Backend Contract Compatibility via normalizeDevoteeEmail", () => {
    it("returns user email trimmed when provided", () => {
      expect(normalizeDevoteeEmail("devotee@example.com", "9876543210")).toBe("devotee@example.com");
      expect(normalizeDevoteeEmail("  bhakt@temple.org  ", "+91 98765 43210")).toBe("bhakt@temple.org");
    });

    it("generates synthetic devotee email when email is empty, whitespace, null, or undefined", () => {
      expect(normalizeDevoteeEmail("", "9876543210")).toBe("9876543210@devotee.namandarshan.com");
      expect(normalizeDevoteeEmail("   ", "+91 98765-43210")).toBe("919876543210@devotee.namandarshan.com");
      expect(normalizeDevoteeEmail(null, "8796973199")).toBe("8796973199@devotee.namandarshan.com");
      expect(normalizeDevoteeEmail(undefined, "")).toBe("devotee@devotee.namandarshan.com");
      expect(normalizeDevoteeEmail("", null)).toBe("devotee@devotee.namandarshan.com");
    });

    it("ensures all booking form payloads satisfy the backend /api/bookings requirement (!details.userDetails.email)", () => {
      // Backend validation rule from api/routes/bookings.js:
      const validateBackendRule = (payload: { type: string; userDetails: { email: string } }) => {
        return Boolean(payload.type && payload.userDetails && payload.userDetails.email);
      };

      // 1. BookingModal (Darshan / General)
      const bookingModalPayload = {
        type: "darshan",
        userDetails: {
          name: "Sunita Devi",
          whatsapp: "9876543210",
          email: normalizeDevoteeEmail("", "9876543210")
        }
      };
      expect(validateBackendRule(bookingModalPayload)).toBe(true);
      expect(bookingModalPayload.userDetails.email).toBe("9876543210@devotee.namandarshan.com");

      // 2. PujaBookingModal
      const pujaPayload = {
        type: "puja",
        userDetails: {
          name: "Ramesh Kumar",
          whatsapp: "9876543210",
          email: normalizeDevoteeEmail("", "9876543210")
        }
      };
      expect(validateBackendRule(pujaPayload)).toBe(true);

      // 3. AccommodationBookingModal
      const accommodationPayload = {
        type: "accommodation",
        userDetails: {
          name: "Vijay Sharma",
          mobile: "9876543210",
          email: normalizeDevoteeEmail("", "9876543210")
        }
      };
      expect(validateBackendRule(accommodationPayload)).toBe(true);

      // 4. YatraBookingModal
      const yatraPayload = {
        type: "yatra",
        userDetails: {
          name: "Kavita Rao",
          mobile: "9876543210",
          email: normalizeDevoteeEmail("", "9876543210")
        }
      };
      expect(validateBackendRule(yatraPayload)).toBe(true);

      // 5. AstroBookingModal
      const astroPayload = {
        type: "astro",
        userDetails: {
          name: "Amit Patel",
          mobile: "9876543210",
          email: normalizeDevoteeEmail("", "9876543210")
        }
      };
      expect(validateBackendRule(astroPayload)).toBe(true);

      // 6. RequestServiceModal
      const servicePayload = {
        type: "chadhava",
        userDetails: {
          name: "Deepa Verma",
          mobile: "9876543210",
          email: normalizeDevoteeEmail("", "9876543210")
        }
      };
      expect(validateBackendRule(servicePayload)).toBe(true);

      // 7. Chadhava BookingModal
      const chadhavaPayload = {
        type: "chadhava",
        userDetails: {
          name: "Nikhil Joshi",
          whatsapp: "9876543210",
          email: normalizeDevoteeEmail("", "9876543210")
        }
      };
      expect(validateBackendRule(chadhavaPayload)).toBe(true);

      // 8. Checkout (Commerce)
      const checkoutPayload = {
        type: "prasadam",
        userDetails: {
          name: "Priya Singh",
          mobile: "9876543210",
          email: normalizeDevoteeEmail("", "9876543210")
        }
      };
      expect(validateBackendRule(checkoutPayload)).toBe(true);

      // 9. PrasadamDetails
      const prasadamPayload = {
        type: "prasadam",
        userDetails: {
          name: "Manoj Tiwari",
          mobile: "9876543210",
          email: normalizeDevoteeEmail("", "9876543210")
        }
      };
      expect(validateBackendRule(prasadamPayload)).toBe(true);
    });

    it("passes devotee custom email untouched when entered", () => {
      const customEmail = "devotee.actual@gmail.com";
      const payload = {
        type: "darshan",
        userDetails: {
          name: "Sunita Devi",
          whatsapp: "9876543210",
          email: normalizeDevoteeEmail(customEmail, "9876543210")
        }
      };
      expect(payload.userDetails.email).toBe("devotee.actual@gmail.com");
    });
  });
});
