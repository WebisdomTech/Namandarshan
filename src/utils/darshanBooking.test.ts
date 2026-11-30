import { describe, expect, it } from "vitest";
import { withDarshanBookingForm } from "./darshanBooking";

describe("withDarshanBookingForm", () => {
  it("adds the matching booking form to a Darshan route", () => {
    expect(withDarshanBookingForm("/darshan/kedarnath-dham-vipdarshan")).toBe(
      "/darshan/kedarnath-dham-vipdarshan?form=booking-darshan-kedarnath-dham-vipdarshan"
    );
  });

  it("preserves existing query parameters and hashes", () => {
    expect(
      withDarshanBookingForm("/darshan/somnath?tab=Timings#packages")
    ).toBe(
      "/darshan/somnath?tab=Timings&form=booking-darshan-somnath#packages"
    );
  });

  it("replaces an existing form parameter", () => {
    expect(
      withDarshanBookingForm("/darshan/somnath?form=old&tab=About")
    ).toBe(
      "/darshan/somnath?form=booking-darshan-somnath&tab=About"
    );
  });

  it("does not modify routes outside the Darshan pages", () => {
    expect(withDarshanBookingForm("/puja/somnath")).toBe("/puja/somnath");
    expect(withDarshanBookingForm("https://example.com/darshan/somnath")).toBe(
      "https://example.com/darshan/somnath"
    );
  });
});
