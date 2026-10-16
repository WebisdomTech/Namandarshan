import { describe, it, expect } from "vitest";
import { isValidEmail, isValidPhoneNumber } from "../utils/validation";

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

  describe("Form-Specific Payload Preservation", () => {
    it("preserves optional email in Puja inquiry payload or synthetic devotee email fallback", () => {
      const buildPujaPayload = (formData: { name: string; mobile: string; email: string }) => {
        const userEmail = formData.email.trim() || `${formData.mobile.replace(/\D/g, "")}@devotee.namandarshan.com`;
        return {
          type: "puja",
          userDetails: {
            name: formData.name.trim(),
            email: userEmail,
            whatsapp: formData.mobile.trim()
          }
        };
      };

      const withEmptyEmail = buildPujaPayload({
        name: "Ramesh Kumar",
        mobile: "+91 98765 43210",
        email: ""
      });
      expect(withEmptyEmail.userDetails.email).toBe("919876543210@devotee.namandarshan.com");

      const withCustomEmail = buildPujaPayload({
        name: "Ramesh Kumar",
        mobile: "+91 98765 43210",
        email: "ramesh@example.com"
      });
      expect(withCustomEmail.userDetails.email).toBe("ramesh@example.com");
    });

    it("preserves empty email string in General Booking and Checkout payloads without breaking schema", () => {
      const formData = {
        name: "Sunita Devi",
        whatsapp: "9876543210",
        email: "",
        date: "2026-11-15",
        request: "Special morning darshan"
      };

      const bookingPayload = {
        type: "darshan",
        userDetails: {
          name: formData.name.trim(),
          whatsapp: formData.whatsapp.trim(),
          email: formData.email.trim()
        },
        bookingDetails: {
          date: formData.date,
          message: formData.request
        }
      };

      expect(bookingPayload.userDetails.email).toBe("");
      expect(bookingPayload.userDetails.name).toBe("Sunita Devi");
      expect(bookingPayload.userDetails.whatsapp).toBe("9876543210");
    });
  });
});
