import { describe, expect, it } from "vitest";
import { indianStates, resolveLocationState } from "../utils/indianStates";
import { offerings } from "../pages/Chadhava/data";

describe("Chadhava state extraction and filtering", () => {
  it("prioritizes explicit location from Chadhava admin console", () => {
    const resolved = resolveLocationState({
      name: "Brahmin-Panda Seva",
      templeName: "Moksha Teerth",
      location: "Varanasi, Uttar Pradesh",
    });

    expect(resolved).toBe("Uttar Pradesh");
  });

  it("falls back to matched temple location or pilgrimage city when location is absent", () => {
    const temples = [
      { name: "Kashi Vishwanath Temple", slug: "kashi-vishwanath", location: "Varanasi, Uttar Pradesh" },
    ];

    expect(
      resolveLocationState(
        { name: "Special Seva", templeName: "Kashi Vishwanath Temple" },
        temples
      )
    ).toBe("Uttar Pradesh");

    expect(
      resolveLocationState({ name: "Mangalnath Mahadev", templeName: "Mangalnath Temple, Ujjain" })
    ).toBe("Madhya Pradesh");

    expect(
      resolveLocationState({ name: "Maghi Purnima Snan", templeName: "Triveni Sangam, Prayagraj" })
    ).toBe("Uttar Pradesh");

    expect(
      resolveLocationState({ name: "Khatu Shyam Aaradhana", templeName: "Khatu Shyam Ji Temple" })
    ).toBe("Rajasthan");
  });

  it("only emits valid Indian states for static offerings and ignores unresolved/empty entries", () => {
    const states = Array.from(
      new Set(
        offerings
          .map((o) => resolveLocationState(o))
          .filter((state): state is string => Boolean(state))
      )
    ).sort();

    expect(states.length).toBeGreaterThan(0);
    expect(states.every((s) => indianStates.includes(s))).toBe(true);
    expect(states).not.toContain("Moksha Teerth");
    expect(states).not.toContain("Pashupatinath Temple");
    expect(states).not.toContain("");
  });
});
