export const MAX_AADHAAR_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_AADHAAR_PDF_BYTES = 600 * 1024;
// Keep the data URL well under Nginx's default 1MB request body limit and Express's 2MB JSON limit.
export const MAX_AADHAAR_DATA_URL_LENGTH = 450 * 1024;

const readAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to read file."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });

const loadImageFromFile = (file: File): Promise<{ img: HTMLImageElement; cleanup: () => void }> =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    const cleanup = () => URL.revokeObjectURL(objectUrl);
    img.onload = () => resolve({ img, cleanup });
    img.onerror = () => {
      cleanup();
      reject(new Error("Invalid or unreadable image file."));
    };
    img.src = objectUrl;
  });

const renderScaledJpeg = (img: HTMLImageElement, maxDimension: number, quality: number): string => {
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  // Fill white so transparent PNG screenshots don't turn black when saved as JPEG.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  return canvas.toDataURL("image/jpeg", quality);
};

/**
 * Validates and prepares an Aadhaar card file as a compact Data URL so the
 * checkout JSON payload stays safely below reverse-proxy body size limits.
 */
export async function prepareAadhaarDataUrl(file: File): Promise<string> {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (isPdf) {
    if (file.size > MAX_AADHAAR_PDF_BYTES) {
      throw new Error("PDF files must be smaller than 600KB. Please upload a JPG or PNG image (up to 5MB).");
    }
    return readAsDataUrl(file);
  }

  if (file.size > MAX_AADHAAR_IMAGE_BYTES) {
    throw new Error("Aadhaar card file must be smaller than 5MB");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Please upload a JPG, PNG, WebP image or a PDF under 600KB.");
  }

  const { img, cleanup } = await loadImageFromFile(file);
  try {
    const attempts: Array<[number, number]> = [
      [1400, 0.82],
      [1400, 0.68],
      [1200, 0.56],
      [1000, 0.48],
      [800, 0.42],
    ];

    let compressed = "";
    for (const [maxDim, quality] of attempts) {
      compressed = renderScaledJpeg(img, maxDim, quality);
      if (compressed.length <= MAX_AADHAAR_DATA_URL_LENGTH) {
        return compressed;
      }
    }

    if (compressed.length <= MAX_AADHAAR_PDF_BYTES * 1.35) {
      return compressed;
    }

    throw new Error("Image is still too large after compression. Please choose a smaller image.");
  } finally {
    cleanup();
  }
}
