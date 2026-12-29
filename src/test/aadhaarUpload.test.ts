// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  MAX_AADHAAR_DATA_URL_LENGTH,
  MAX_AADHAAR_IMAGE_BYTES,
  MAX_AADHAAR_PDF_BYTES,
  prepareAadhaarDataUrl,
} from "../utils/aadhaarUpload";

describe("prepareAadhaarDataUrl", () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  const originalImage = globalThis.Image;
  const originalCreateElement = document.createElement.bind(document);

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => "blob:mock-aadhaar");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    globalThis.Image = originalImage;
    document.createElement = originalCreateElement;
  });

  it("rejects PDFs larger than 600KB to prevent Nginx 413/CORS failures", async () => {
    const bigPdf = new File([new Uint8Array(MAX_AADHAAR_PDF_BYTES + 1)], "aadhaar.pdf", {
      type: "application/pdf",
    });

    await expect(prepareAadhaarDataUrl(bigPdf)).rejects.toThrow(/600KB/i);
  });

  it("accepts PDFs within 600KB as data URLs", async () => {
    const smallPdf = new File(["%PDF-1.4"], "aadhaar.pdf", {
      type: "application/pdf",
    });

    const result = await prepareAadhaarDataUrl(smallPdf);
    expect(result.startsWith("data:application/pdf;base64,")).toBe(true);
  });

  it("rejects images larger than 5MB", async () => {
    const bigImg = new File([new Uint8Array(MAX_AADHAAR_IMAGE_BYTES + 1)], "aadhaar.png", {
      type: "image/png",
    });

    await expect(prepareAadhaarDataUrl(bigImg)).rejects.toThrow(/5MB/i);
  });

  it("rejects unsupported file types", async () => {
    const txt = new File(["hello"], "notes.txt", { type: "text/plain" });
    await expect(prepareAadhaarDataUrl(txt)).rejects.toThrow(/JPG, PNG, WebP/i);
  });

  it("compresses large PNG screenshots into compact JPEG data URLs", async () => {
    class MockImage {
      naturalWidth = 2400;
      naturalHeight = 1600;
      width = 2400;
      height = 1600;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_val: string) {
        setTimeout(() => this.onload?.(), 0);
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;

    const fillRect = vi.fn();
    const drawImage = vi.fn();
    const toDataURL = vi.fn((_mime: string, quality: number) => {
      // Simulate first attempt exceeding threshold, second attempt fitting cleanly
      const payloadSize = quality > 0.75 ? MAX_AADHAAR_DATA_URL_LENGTH + 5000 : 120_000;
      return "data:image/jpeg;base64," + "a".repeat(payloadSize);
    });

    document.createElement = ((tagName: string) => {
      if (tagName.toLowerCase() === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: () => ({ fillStyle: "", fillRect, drawImage }),
          toDataURL,
        } as unknown as HTMLCanvasElement;
      }
      return originalCreateElement(tagName);
    }) as typeof document.createElement;

    const pngFile = new File([new Uint8Array(2 * 1024 * 1024)], "Screenshot 2026-12-07 132848.png", {
      type: "image/png",
    });

    const result = await prepareAadhaarDataUrl(pngFile);
    expect(result.startsWith("data:image/jpeg;base64,")).toBe(true);
    expect(result.length).toBeLessThanOrEqual(MAX_AADHAAR_DATA_URL_LENGTH);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock-aadhaar");
  });
});
