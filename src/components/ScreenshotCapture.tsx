import { useState, useRef } from "react";
import { Camera, Loader2 } from "lucide-react";
import SelectionOverlay from "./SelectionOverlay";
import ScreenshotPreview from "./ScreenshotPreview";
import {
  SelectionArea,
  CaptureResult,
  captureSelectedArea,
} from "../utils/screenshotUtils";

interface ScreenshotCaptureProps {
  onUploadComplete?: (response: Response) => void;
  buttonClassName?: string;
  buttonText?: string;
}

export default function ScreenshotCapture({
  onUploadComplete,
  buttonClassName,
  buttonText = "Take Screenshot",
}: ScreenshotCaptureProps) {
  const [isSelecting, setIsSelecting] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureResult, setCaptureResult] = useState<CaptureResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const captureRef = useRef<HTMLDivElement>(null);

  const handleStartSelection = () => {
    setIsSelecting(true);
    setError(null);
  };

  const handleCancelSelection = () => {
    setIsSelecting(false);
  };

  const handleConfirmSelection = async (selection: SelectionArea) => {
    setIsSelecting(false);
    setIsCapturing(true);
    setError(null);

    // Clear any text selection to avoid capturing selection highlights
    window.getSelection()?.removeAllRanges();

    try {
      await new Promise((resolve) => setTimeout(resolve, 100));

      const result = await captureSelectedArea(
        selection,
        captureRef.current || undefined
      );
      setCaptureResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to capture screenshot");
      console.error("Screenshot capture error:", err);
    } finally {
      setIsCapturing(false);
    }
  };

  const handleClosePreview = () => {
    setCaptureResult(null);
  };

  const defaultButtonClass =
    "px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-medium shadow-lg hover:shadow-xl disabled:opacity-50";

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto p-6">
      <button
        onClick={handleStartSelection}
        disabled={isCapturing || isSelecting}
        className={buttonClassName || defaultButtonClass}
      >
        {isCapturing ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            Capturing...
          </>
        ) : (
          <>
            <Camera size={20} />
            {buttonText}
          </>
        )}
      </button>

      {error && (
        <div className="mt-3 text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">
          {error}
        </div>
      )}

      {/* Capture Zone */}
      <div
        ref={captureRef}
        className="relative w-full mt-8 bg-white rounded-xl p-8 overflow-hidden"
      >
        <div className="absolute inset-0 bg-slate-50 opacity-50 patterned-bg -z-10" />

        <div className="flex flex-col items-center justify-center text-center space-y-6 py-12">
          <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mb-2">
            <Camera className="text-indigo-500 w-10 h-10" />
          </div>
          <div className="max-w-md space-y-2">
            <h3 className="text-xl font-semibold text-slate-900">Capture Zone</h3>
            <p className="text-slate-500">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Laudantium
              consequatur fugiat iste commodi nostrum ratione, ducimus quae ex porro
              modi.
            </p>
            <p className="text-slate-500">
              This is the dedicated area for taking screenshots. Click the button
              above to start selecting a region within this box.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full max-w-md mt-6">
            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
              <div className="w-8 h-8 bg-indigo-100 rounded-full mb-2" />
              <div className="h-2 w-20 bg-indigo-200 rounded mb-1" />
              <div className="h-2 w-12 bg-indigo-200 rounded" />
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
              <div className="w-8 h-8 bg-purple-100 rounded-full mb-2" />
              <div className="h-2 w-20 bg-purple-200 rounded mb-1" />
              <div className="h-2 w-12 bg-purple-200 rounded" />
            </div>
          </div>
        </div>

        {isSelecting && (
          <SelectionOverlay
            mode="contained"
            onConfirm={handleConfirmSelection}
            onCancel={handleCancelSelection}
          />
        )}
      </div>

      {captureResult && (
        <ScreenshotPreview
          capture={captureResult}
          onClose={handleClosePreview}
          onUploadComplete={onUploadComplete}
        />
      )}
    </div>
  );
}
