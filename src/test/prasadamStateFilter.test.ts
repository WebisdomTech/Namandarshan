import { describe, expect, it } from "vitest";
import { extractIndianState, indianStates, resolvePrasadamState } from "../utils/indianStates";
import { prasadams } from "../pages/Prasadam/data";

describe("Prasadam state extraction and filtering", () => {
  it("resolves all static prasadam entries to canonical Indian states without city names", () => {
    const resolvedStates = prasadams.map((item) => resolvePrasadamState(item));

    expect(resolvedStates.every((s) => s !== null && indianStates.includes(s))).toBe(true);
    expect(resolvedStates).toContain("Uttar Pradesh");
    expect(resolvedStates).toContain("Andhra Pradesh");
    expect(resolvedStates).toContain("Madhya Pradesh");
    expect(resolvedStates).toContain("Jammu and Kashmir");
    expect(resolvedStates).toContain("Odisha");
    expect(resolvedStates).not.toContain("Ayodhya");
    expect(resolvedStates).not.toContain("Tirupati");
    expect(resolvedStates).not.toContain("Ujjain");
    expect(resolvedStates).not.toContain("Varanasi");
    expect(resolvedStates).not.toContain("Katra");
    expect(resolvedStates).not.toContain("Puri");
  });

  it("handles HTML tags, India suffixes, abbreviations, and invalid values safely", () => {
    expect(extractIndianState("<p>Prabhas Patan, Gujarat, India</p>")).toBe("Gujarat");
    expect(extractIndianState("Ayodhya, UP")).toBe("Uttar Pradesh");
    expect(extractIndianState("Uttarakhand, India")).toBe("Uttarakhand");
    expect(extractIndianState("India")).toBeNull();
    expect(extractIndianState("Unknown")).toBeNull();
    expect(extractIndianState("")).toBeNull();
  });

  it("falls back to matched temple location when prasadam location is missing or invalid", () => {
    const temples = [
      { name: "Somnath Jyotirlinga", slug: "shree-somnath-jyotirling-temple", location: "Prabhas Patan, Veraval, Gujarat, India" },
    ];

    expect(
      resolvePrasadamState(
        { title: "Magas Laddu", templeName: "Somnath Jyotirlinga", location: "" },
        temples
      )
    ).toBe("Gujarat");
  });
});
