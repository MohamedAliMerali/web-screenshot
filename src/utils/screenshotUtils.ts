import { toCanvas } from "html-to-image";

export interface SelectionArea {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export interface CaptureResult {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}

/**
 * Captures a screenshot of the selected area on the page.
 *
 * @param selection - The coordinates of the selected area (startX, startY, endX, endY).
 * @param element - Optional element to capture (defaults to document.documentElement).
 * @returns A Promise that resolves to a CaptureResult object containing the blob, dataUrl, width, and height of the captured image.
 * @throws Will throw an error if the selected area width or height is less than 10 pixels.
 */
export const captureSelectedArea = async (
  selection: SelectionArea,
  element: HTMLElement = document.documentElement
): Promise<CaptureResult> => {
  const { startX, startY, endX, endY } = selection;

  // 1. Calculate the Normalized Selection Rectangle (Viewport Coordinates)
  const rect = {
    x: Math.min(startX, endX),
    y: Math.min(startY, endY),
    width: Math.abs(endX - startX),
    height: Math.abs(endY - startY),
  };

  if (rect.width < 10 || rect.height < 10) {
    throw new Error("Selection area too small. Please select a larger area.");
  }

  // Strategy: Capture the specified element, then crop the selected area
  // Root cause of Y-offset bug: Selection coordinates are relative to the element's border box,
  // but the visual selection area starts from the padding edge. html-to-image captures the element
  // including padding, so cropping y-coordinate needs to be adjusted by adding paddingTop to align
  // the cropped area with the visual selection.
  // Fix: Add paddingTop to the y-coordinate to shift cropping down to the correct position.
  const dpr = window.devicePixelRatio || 1;
  const scrollX = window.scrollX || window.pageXOffset;
  const scrollY = window.scrollY || window.pageYOffset;

  // Get the element's bounding rectangle for coordinate adjustment
  const elementRect = element.getBoundingClientRect();
  const elementScrollX = scrollX + elementRect.left;
  const elementScrollY = scrollY + elementRect.top;

  // Get the element's padding to adjust coordinates relative to content box
  const style = window.getComputedStyle(element);
  const paddingTop = parseFloat(style.paddingTop) || 0;

  // Capture the specified element
  const documentCanvas = await toCanvas(element, {
    pixelRatio: dpr,
    filter: (el) =>
      !(el instanceof Element) || !el.hasAttribute("data-html2canvas-ignore"),
  });

  // Convert selection from viewport coordinates to coordinates relative to the element's content box
  const documentRect = {
    x: scrollX + rect.x - elementScrollX,
    y: scrollY + rect.y - elementScrollY + paddingTop,
    width: rect.width,
    height: rect.height,
  };

  // Crop the selection from the document canvas
  const cropCanvas = document.createElement("canvas");
  cropCanvas.width = Math.round(documentRect.width * dpr);
  cropCanvas.height = Math.round(documentRect.height * dpr);

  const ctx = cropCanvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get 2D context for crop canvas");
  }

  ctx.drawImage(
    documentCanvas,
    Math.round(documentRect.x * dpr),
    Math.round(documentRect.y * dpr),
    Math.round(documentRect.width * dpr),
    Math.round(documentRect.height * dpr),
    0,
    0,
    Math.round(documentRect.width * dpr),
    Math.round(documentRect.height * dpr)
  );

  const dataUrl = cropCanvas.toDataURL("image/png", 1.0);

  const blob = await new Promise<Blob>((resolve, reject) => {
    cropCanvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Failed to create blob from canvas"));
        }
      },
      "image/png",
      1.0
    );
  });

  return {
    blob,
    dataUrl,
    width: rect.width,
    height: rect.height,
  };
};

/**
 * Uploads a screenshot blob to the specified server endpoint.
 *
 * @param blob - The image blob to upload.
 * @param endpoint - The API endpoint to upload to (default: "/api/upload-screenshot").
 * @returns A Promise that resolves to the Response object from the server.
 * @throws Will throw an error if the upload fails (response is not ok).
 */
export const uploadScreenshot = async (
  blob: Blob,
  params: Record<string, any> = {}
): Promise<Response> => {
  // Use the proxy path defined in vite.config.ts to avoid CORS errors
  // http://10.29.253.135:9000/v1/ocr // it changes depend on the OCR server
  const endpoint = "/v1/ocr";

  const formData = new FormData();
  formData.append("img", blob, "screenshot.png");

  // Append any optional parameters
  Object.entries(params).forEach(([key, value]) => {
    formData.append(key, String(value));
  });

  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
    // Do NOT set Content-Type header manually for FormData
  });

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.statusText}`);
  }

  return response;
};

/**
 * Normalizes a selection area so that (startX, startY) is always the top-left corner
 * and (endX, endY) is always the bottom-right corner.
 *
 * @param selection - The raw selection area with potentially swapped coordinates.
 * @returns The normalized SelectionArea object.
 */
export const normalizeSelectionArea = (selection: SelectionArea): SelectionArea => {
  return {
    startX: Math.min(selection.startX, selection.endX),
    startY: Math.min(selection.startY, selection.endY),
    endX: Math.max(selection.startX, selection.endX),
    endY: Math.max(selection.startY, selection.endY),
  };
};

/**
 * Calculates the dimensions and top-left position of the selection area.
 *
 * @param selection - The selection area to calculate dimensions for.
 * @returns An object containing `x`, `y`, `width`, and `height` of the selection.
 */
export const getSelectionDimensions = (selection: SelectionArea) => {
  const normalized = normalizeSelectionArea(selection);
  return {
    x: normalized.startX,
    y: normalized.startY,
    width: normalized.endX - normalized.startX,
    height: normalized.endY - normalized.startY,
  };
};
