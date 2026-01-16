import { useState, useRef, useEffect } from "react";
import SelectionOverlay from "./SelectionOverlay";
import ScreenshotPreview from "./ScreenshotPreview";
import {
  SelectionArea,
  CaptureResult,
  captureSelectedArea,
} from "../utils/screenshotUtils";

import axios from "axios";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import { pageNavigationPlugin } from "@react-pdf-viewer/page-navigation";
import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/page-navigation/lib/styles/index.css";

import { Camera, Loader2 } from "lucide-react";
interface ScreenshotCaptureProps {
  onUploadComplete?: (response: Response) => void;
  buttonClassName?: string;
  buttonText?: string;
}

export default function ScreenshotCapture({
  onUploadComplete,
  buttonClassName,
  buttonText = "",
}: ScreenshotCaptureProps) {
  const [isSelecting, setIsSelecting] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureResult, setCaptureResult] = useState<CaptureResult | null>(null);
  const [error, setError] = useState(false);
  const captureRef = useRef<HTMLDivElement>(null);

  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const pageNavigationPluginInstance = pageNavigationPlugin({
    onCurrentPageChanged: (e) => setCurrentPage(e.currentPage),
  });

  // 10.29.253.135

  const handleStartSelection = () => {
    setIsSelecting(true);
    setError(false);
  };

  const handleCancelSelection = () => {
    setIsSelecting(false);
  };

  const handleConfirmSelection = async (selection: SelectionArea) => {
    setIsSelecting(false);
    setIsCapturing(true);
    setError(false);

    // Clear any text selection to avoid capturing selection highlights
    window.getSelection()?.removeAllRanges();

    try {
      await new Promise((resolve) => setTimeout(resolve, 100)); // waiting a moment to allow UI to update

      // Find the currently visible page element using the tracked current page
      const pageElement = captureRef.current?.querySelector(
        `[data-page-number="${currentPage}"]`
      ) as HTMLElement;
      let adjustedSelection = selection;

      if (pageElement && captureRef.current) {
        const rect = pageElement.getBoundingClientRect();
        const containerRect = captureRef.current.getBoundingClientRect();
        // Adjust selection coordinates to be relative to the page element
        adjustedSelection = {
          startX: selection.startX - (rect.left - containerRect.left),
          startY: selection.startY - (rect.top - containerRect.top),
          endX: selection.endX - (rect.left - containerRect.left),
          endY: selection.endY - (rect.top - containerRect.top),
        };
      }

      const elementToCapture = pageElement || captureRef.current || undefined;

      const result = await captureSelectedArea(adjustedSelection, elementToCapture);
      setCaptureResult(result);
    } catch (err) {
      setError(true);
      // setError("Failed to capture screenshot");
    } finally {
      setIsCapturing(false);
    }
  };

  const handleClosePreview = () => {
    setCaptureResult(null);
  };

  const defaultButtonClass =
    "px-2 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-medium shadow-lg hover:shadow-xl disabled:opacity-50";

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
          </>
        ) : (
          <>
            <Camera size={20} />
            Scan
            {buttonText}
          </>
        )}
      </button>

      {error && (
        <div className="mt-3 text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">
          {error}
        </div>
      )}

      {/* Capture Zone - captureRef */}
      <div
        ref={captureRef}
        className="relative w-full bg-white rounded-xl overflow-hidden"
      >
        {/* Page Navigation */}
        <div className="flex items-center justify-between p-4 bg-gray-50 border-b">
          <div className="flex items-center gap-2">
            <pageNavigationPluginInstance.GoToPreviousPage>
              {(props) => (
                <button
                  onClick={props.onClick}
                  disabled={props.isDisabled}
                  className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
              )}
            </pageNavigationPluginInstance.GoToPreviousPage>
            <pageNavigationPluginInstance.GoToNextPage>
              {(props) => (
                <button
                  onClick={props.onClick}
                  disabled={props.isDisabled}
                  className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              )}
            </pageNavigationPluginInstance.GoToNextPage>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <pageNavigationPluginInstance.CurrentPageLabel />
            <span>of</span>
            <pageNavigationPluginInstance.NumberOfPages />
          </div>
        </div>

        <div style={{ height: "calc(100vh - 80px)" }}>
          <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.4.120/build/pdf.worker.min.js">
            {true ? (
              <Viewer
                fileUrl={"src/public/Specs list.pdf"}
                // fileUrl={pdfData}
                plugins={[pageNavigationPluginInstance]}
              />
            ) : (
              <div>Loading PDF...</div>
            )}
          </Worker>
        </div>

        {/* <p className="text-slate-500 p-5">
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Laudantium
          consequatur fugiat iste commodi nostrum ratione, ducimus quae ex porro
          modi.
        </p>
        <div className="absolute inset-0 bg-slate-50 opacity-50 patterned-bg -z-10" />

        <div className="flex flex-col items-center justify-center text-center space-y-6 py-12">
          <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mb-2">
            <Camera className="text-indigo-500 w-10 h-10" />
          </div>
          <div className="max-w-md space-y-2">
            <h3 className="text-xl font-semibold text-slate-900">Capture Zone</h3>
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
        </div> */}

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
