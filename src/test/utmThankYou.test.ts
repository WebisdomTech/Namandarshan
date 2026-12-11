// @vitest-environment jsdom
// @vitest-environment-options { "url": "https://namandarshan.com/" }
import { beforeEach, describe, expect, it } from "vitest";
import {
  appendUtmToPath,
  buildThankYouNavigation,
  getStoredUtmQueryParams,
} from "../utils/utm";
import { cleanUrl } from "../seo/schema/buildPageSchema";
import { canonicalUrlFor } from "../../ssr/path";

const createMemoryStorage = (): Storage => {
  let store: Record<string, string> = {};
  return {
    get length() {
      return Object.keys(store).length;
    },
    clear() {
      store = {};
    },
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    key(index: number) {
      return Object.keys(store)[index] ?? null;
    },
    removeItem(key: string) {
      delete store[key];
    },
    setItem(key: string, value: string) {
      store[key] = String(value);
    },
  };
};

describe("UTM persistence and Thank-You navigation", () => {
  beforeEach(() => {
    Object.defineProperty(window, "localStorage", {
      value: createMemoryStorage(),
      configurable: true,
    });
    window.history.replaceState({}, "", "/");
  });

  it("extracts UTMs and gclid from the landing URL and forwards them to the thank-you URL and state without form param", () => {
    window.history.replaceState(
      {},
      "",
      "/temples?form=booking-temple-vaishno-devi-temple&utm_source=google&utm_medium=cpc&utm_campaign=vip_special_entry&utm_term={keyword}&utm_content={creative}&gclid=CjwKCAiA12345"
    );

    const { url, utm } = buildThankYouNavigation("/temples", "vaishno-devi-temple");

    expect(utm).toEqual({
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "vip_special_entry",
      utm_term: "{keyword}",
      utm_content: "{creative}",
      gclid: "CjwKCAiA12345",
    });

    const parsed = new URL(url, "https://namandarshan.com");
    expect(parsed.pathname).toBe("/temples/vaishno-devi-temple/thank-you");
    expect(parsed.searchParams.get("form")).toBeNull();
    expect(parsed.searchParams.get("utm_source")).toBe("google");
    expect(parsed.searchParams.get("utm_medium")).toBe("cpc");
    expect(parsed.searchParams.get("utm_campaign")).toBe("vip_special_entry");
    expect(parsed.searchParams.get("utm_term")).toBe("{keyword}");
    expect(parsed.searchParams.get("utm_content")).toBe("{creative}");
    expect(parsed.searchParams.get("gclid")).toBe("CjwKCAiA12345");
  });

  it("falls back to stored localStorage UTMs and gclid when submitting on a subsequent page without URL params", () => {
    window.localStorage.setItem("utm_source", "google");
    window.localStorage.setItem("utm_medium", "cpc");
    window.localStorage.setItem("utm_campaign", "vip_special_entry");
    window.localStorage.setItem("utm_term", "{keyword}");
    window.localStorage.setItem("utm_content", "{creative}");
    window.localStorage.setItem("gclid", "CjwKCAiA99999");

    window.history.replaceState({}, "", "/temples/vaishno-devi-temple");

    const stored = getStoredUtmQueryParams();
    expect(stored.utm_source).toBe("google");
    expect(stored.gclid).toBe("CjwKCAiA99999");

    const { url, utm } = buildThankYouNavigation(
      "/temples/vaishno-devi-temple",
      "vaishno-devi-temple"
    );
    expect(utm.utm_campaign).toBe("vip_special_entry");
    expect(utm.gclid).toBe("CjwKCAiA99999");

    const parsed = new URL(url, "https://namandarshan.com");
    expect(parsed.pathname).toBe("/temples/vaishno-devi-temple/thank-you");
    expect(parsed.searchParams.get("utm_source")).toBe("google");
    expect(parsed.searchParams.get("utm_content")).toBe("{creative}");
    expect(parsed.searchParams.get("gclid")).toBe("CjwKCAiA99999");
  });

  it("preserves existing non-UTM query params while appending UTM params", () => {
    const out = appendUtmToPath("/thank-you?ref=abc", {
      utm_source: "google",
      utm_medium: "cpc",
      gclid: "TestGclid123",
    });
    expect(out).toBe("/thank-you?ref=abc&utm_source=google&utm_medium=cpc&gclid=TestGclid123");
  });

  it("keeps canonical URL free of UTM and gclid query parameters on thank-you pages", () => {
    const thankYouWithUtm =
      "https://namandarshan.com/temples/vaishno-devi-temple/thank-you?utm_source=google&utm_medium=cpc&utm_campaign=vip_special_entry&utm_term={keyword}&utm_content={creative}&gclid=CjwKCAiA12345";
    expect(cleanUrl(thankYouWithUtm)).toBe(
      "https://namandarshan.com/temples/vaishno-devi-temple/thank-you"
    );
    expect(canonicalUrlFor("/temples/vaishno-devi-temple/thank-you")).toBe(
      "https://namandarshan.com/temples/vaishno-devi-temple/thank-you"
    );
  });
});
