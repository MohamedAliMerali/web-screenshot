import { useState } from "react";
import { Download, Upload, X, Loader2 } from "lucide-react";
import { CaptureResult, uploadScreenshot } from "../utils/screenshotUtils";

interface ScreenshotPreviewProps {
  capture: CaptureResult;
  onClose: () => void;
  onUploadComplete?: (response: Response) => void;
}

export default function ScreenshotPreview({
  capture,
  onClose,
  onUploadComplete,
}: ScreenshotPreviewProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = capture.dataUrl;
    link.download = `screenshot-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpload = async () => {
    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(false);

    try {
      const response = await uploadScreenshot(capture.blob);
      setUploadSuccess(true);

      if (onUploadComplete) {
        onUploadComplete(response);
      }

      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Failed to upload screenshot"
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-black bg-opacity-75 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Screenshot Preview
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {capture.width} × {capture.height} pixels (
              {(capture.blob.size / 1024).toFixed(1)} KB)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={isUploading}
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 bg-gray-50">
          <div className="flex items-center justify-center">
            <img
              src={capture.dataUrl}
              alt="Screenshot preview"
              className="max-w-full h-auto rounded-lg shadow-lg border border-gray-200"
              style={{ maxHeight: "calc(90vh - 250px)" }}
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t bg-gray-50 flex items-center justify-between gap-4">
          {uploadError && (
            <div className="flex-1 text-sm text-red-600 bg-red-50 px-4 py-2 rounded">
              {uploadError}
            </div>
          )}

          {uploadSuccess && (
            <div className="flex-1 text-sm text-green-600 bg-green-50 px-4 py-2 rounded">
              Upload successful!
            </div>
          )}

          {!uploadError && !uploadSuccess && <div className="flex-1"></div>}

          <div className="flex gap-3">
            <button
              onClick={handleDownload}
              disabled={isUploading}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2 font-medium disabled:opacity-50"
            >
              <Download size={18} />
              Download
            </button>
            <button
              onClick={handleUpload}
              disabled={isUploading || uploadSuccess}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-medium disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Upload
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
