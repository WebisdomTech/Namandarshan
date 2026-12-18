/**
 * Shared Frontend Validation Utilities for NamanDarshan
 *
 * Implements standard syntactic validation for:
 * - Strict 10-digit mobile numbers (`isValidMobileNumber`, `sanitizeMobileNumber`)
 * - International phone numbers (ITU-T E.164 compatible: 7-15 digits, optional '+', common formatting)
 * - Global email addresses (RFC 5322 compatible regex supporting modern TLDs without domain restrictions)
 * - Required / optional text and names
 * - Integers & numeric ranges (preventing NaN)
 * - Date ranges & ordering
 */

/**
 * Strips non-digit characters and limits mobile input to 10 digits.
 */
export function sanitizeMobileNumber(value: string): string {
  return value.replace(/\D/g, "").slice(0, 10);
}

/**
 * Normalizes a prefilled phone/mobile string (e.g. from user profile or saved address)
 * to a 10-digit mobile number by stripping country prefix (+91 / 0) when present.
 */
export function normalizePrefilledMobile(value?: string | null): string {
  if (!value) return "";
  const digits = String(value).replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits.slice(0, 10);
}

/**
 * Validates that a mobile number contains exactly 10 numeric digits.
 */
export function isValidMobileNumber(value?: string | null, required = true): boolean {
  if (value === undefined || value === null) {
    return !required;
  }

  const trimmed = typeof value === "string" ? value.trim() : String(value).trim();
  if (trimmed === "") {
    return !required;
  }

  return /^\d{10}$/.test(trimmed);
}

/**
 * Validates international phone numbers.
 *
 * Accepts:
 * - International numbers with or without country codes (e.g. +14155552671, +91 98765 43210, 9876543210, +44 20 7946 0919)
 * - Common formatting characters: spaces, hyphens, dots, parentheses
 * - E.164 standard length: 7 to 15 meaningful digits
 *
 * Rejects:
 * - Alphabetic characters or random symbols
 * - Numbers with fewer than 7 digits or more than 15 digits
 * - Empty string if required = true
 */
export function isValidPhoneNumber(value?: string | null, required = true): boolean {
  if (value === undefined || value === null) {
    return !required;
  }

  const trimmed = typeof value === "string" ? value.trim() : String(value).trim();
  if (trimmed === "") {
    return !required;
  }

  // Only allow an optional leading '+', followed by digits, spaces, hyphens, dots, or parentheses
  const phoneCharRegex = /^\+?[0-9\s\-().]+$/;
  if (!phoneCharRegex.test(trimmed)) {
    return false;
  }

  // Extract pure digits
  const digits = trimmed.replace(/\D/g, "");

  // International E.164 standard recommends maximum 15 digits; national numbers typically have at least 7 digits
  if (digits.length < 7 || digits.length > 15) {
    return false;
  }

  return true;
}

/**
 * Validates email addresses.
 *
 * Supports legitimate modern domains and TLDs (.com, .org, .co.uk, .dev, .in, .photography, etc.)
 * Does NOT whitelist or restrict specific domains or standard TLDs.
 *
 * Rejects:
 * - Whitespace anywhere in the string
 * - Multiple '@' characters
 * - Missing local part or domain part
 * - Missing or single-letter TLD
 * - Empty string if required = true
 */
export function isValidEmail(value?: string | null, required = true): boolean {
  if (value === undefined || value === null) {
    return !required;
  }

  const trimmed = typeof value === "string" ? value.trim() : String(value).trim();
  if (trimmed === "") {
    return !required;
  }

  // Reject any embedded whitespace
  if (/\s/.test(trimmed)) {
    return false;
  }

  // Must have exactly one '@'
  const parts = trimmed.split("@");
  if (parts.length !== 2) {
    return false;
  }

  const [localPart, domainPart] = parts;
  if (!localPart || !domainPart) {
    return false;
  }

  // Local part structure checks: no leading/trailing dots, no consecutive dots
  if (localPart.startsWith(".") || localPart.endsWith(".") || localPart.includes("..")) {
    return false;
  }

  // Domain structure checks
  if (
    domainPart.startsWith(".") ||
    domainPart.endsWith(".") ||
    domainPart.includes("..") ||
    domainPart.startsWith("-") ||
    domainPart.endsWith("-")
  ) {
    return false;
  }

  const domainLabels = domainPart.split(".");
  if (domainLabels.length < 2) {
    return false;
  }

  // TLD must be at least 2 alphabetic characters
  const tld = domainLabels[domainLabels.length - 1];
  if (!/^[a-zA-Z]{2,}$/.test(tld)) {
    return false;
  }

  // Standard email regex covering RFC 5322 syntax
  const standardEmailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return standardEmailRegex.test(trimmed);
}

/**
 * Normalizes an optional devotee email for backend API contracts (e.g. /api/bookings)
 * that require a non-empty userDetails.email string.
 *
 * If a devotee enters an email, returns the trimmed email.
 * If empty, whitespace, null, or undefined, generates a deterministic synthetic devotee
 * email using the devotee's phone number or fallback identifier to satisfy the backend contract.
 */
export function normalizeDevoteeEmail(email?: string | null, phoneOrIdentifier?: string | null): string {
  const trimmed = typeof email === "string" ? email.trim() : "";
  if (trimmed) return trimmed;
  const digits = typeof phoneOrIdentifier === "string" ? phoneOrIdentifier.replace(/\D/g, "") : "";
  return `${digits || "devotee"}@devotee.namandarshan.com`;
}

/**
 * Validates text fields (names, comments, descriptions).
 */
export function isValidText(
  value?: string | null,
  options?:
    | number
    | {
        required?: boolean;
        minLength?: number;
        maxLength?: number;
      }
): boolean {
  const opts =
    typeof options === "number"
      ? { maxLength: options, required: false }
      : options || {};
  const { required = true, minLength = 1, maxLength = 1000 } = opts;

  if (value === undefined || value === null) {
    return !required;
  }

  const trimmed = typeof value === "string" ? value.trim() : String(value).trim();
  if (trimmed === "") {
    return !required;
  }

  if (trimmed.length < minLength) {
    return false;
  }

  if (trimmed.length > maxLength) {
    return false;
  }

  return true;
}

/**
 * Validates an integer within an inclusive range, guarding against NaN.
 */
export function isValidInteger(
  value: any,
  options?: {
    required?: boolean;
    min?: number;
    max?: number;
  }
): boolean {
  const { required = true, min = 1, max = Number.MAX_SAFE_INTEGER } = options || {};

  if (value === undefined || value === null || value === "") {
    return !required;
  }

  const num = typeof value === "number" ? value : Number(value);
  if (isNaN(num) || !Number.isInteger(num)) {
    return false;
  }

  if (num < min || num > max) {
    return false;
  }

  return true;
}

/**
 * Validates that afterDate is strictly after beforeDate.
 * Expects YYYY-MM-DD or parseable date strings.
 */
export function isDateAfter(afterDateStr?: string | null, beforeDateStr?: string | null): boolean {
  if (!afterDateStr || !beforeDateStr) {
    return false;
  }

  const afterTime = new Date(afterDateStr).getTime();
  const beforeTime = new Date(beforeDateStr).getTime();

  if (isNaN(afterTime) || isNaN(beforeTime)) {
    return false;
  }

  return afterTime > beforeTime;
}

export const MIN_BIRTH_DATE = "1900-01-01";

export function formatDateToYYYYMMDD(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatTimeToHHMM(d: Date): string {
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function addYearsClamped(date: Date, years: number): Date {
  const result = new Date(date.getFullYear() + years, date.getMonth(), date.getDate());
  if (result.getMonth() !== date.getMonth()) {
    result.setDate(0);
  }
  return result;
}

export function isValidCalendarDate(dateStr?: string | null): boolean {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function isValidTimeHHMM(timeStr?: string | null): boolean {
  return Boolean(timeStr && /^([01]\d|2[0-3]):[0-5]\d$/.test(timeStr));
}

export function validateBirthDateAndTime(
  birthDate?: string | null,
  birthTime?: string | null,
  now: Date = new Date()
): string | null {
  if (!isValidCalendarDate(birthDate) || (birthDate as string) < MIN_BIRTH_DATE) {
    return "Please enter a valid birth date.";
  }

  const todayStr = formatDateToYYYYMMDD(now);
  if ((birthDate as string) > todayStr) {
    return "Birth date cannot be in the future.";
  }

  if (!isValidTimeHHMM(birthTime)) {
    return "Please enter a valid birth time.";
  }

  if (birthDate === todayStr && (birthTime as string) > formatTimeToHHMM(now)) {
    return "Birth time cannot be in the future.";
  }

  return null;
}

export function validateAppointmentDate(
  appointmentDate?: string | null,
  now: Date = new Date()
): string | null {
  if (!isValidCalendarDate(appointmentDate)) {
    return "Please enter a valid appointment date.";
  }

  const minDate = formatDateToYYYYMMDD(now);
  const maxDate = formatDateToYYYYMMDD(addYearsClamped(now, 1));

  if ((appointmentDate as string) < minDate) {
    return "Appointment date cannot be in the past.";
  }

  if ((appointmentDate as string) > maxDate) {
    return "Appointment date must be within 1 year from today.";
  }

  return null;
}
