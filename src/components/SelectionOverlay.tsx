import { useState, useEffect, useCallback, useRef } from "react";
import { X } from "lucide-react";
import { SelectionArea, getSelectionDimensions } from "../utils/screenshotUtils";

interface SelectionOverlayProps {
  onConfirm: (selection: SelectionArea) => void;
  onCancel: () => void;
}

export default function SelectionOverlay({
  onConfirm,
  onCancel,
  mode = "fullscreen",
}: SelectionOverlayProps & { mode?: "fullscreen" | "contained" }) {
  const [isSelecting, setIsSelecting] = useState(false);
  const [selection, setSelection] = useState<SelectionArea | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;

    const x = e.clientX;
    const y = e.clientY;
    console.log("🚀 ~ SelectionOverlay :", ` ${x}, ${y}`);

    setIsSelecting(true);
    setSelection({
      startX: x,
      startY: y,
      endX: x,
      endY: y,
    });
  }, []);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isSelecting) return;

      let clientX = e.clientX;
      let clientY = e.clientY;

      // Constrain selection to the container bounds if in 'contained' mode
      if (mode === "contained" && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        clientX = Math.max(rect.left, Math.min(clientX, rect.right));
        clientY = Math.max(rect.top, Math.min(clientY, rect.bottom));
      }

      setSelection((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          endX: clientX,
          endY: clientY,
        };
      });
    },
    [isSelecting, mode]
  );

  const handleMouseUp = useCallback(() => {
    setIsSelecting(false);
  }, []);

  const handleConfirm = () => {
    if (selection) {
      const dimensions = getSelectionDimensions(selection);
      if (dimensions.width >= 10 && dimensions.height >= 10) {
        onConfirm(selection);
      }
    }
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCancel();
      }
    },
    [onCancel]
  );

  useEffect(() => {
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("keydown", handleKeyDown);

    document.body.style.userSelect = "none";
    document.body.style.cursor = "crosshair";

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("keydown", handleKeyDown);

      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };
  }, [handleMouseMove, handleMouseUp, handleKeyDown]);

  const dimensions = selection ? getSelectionDimensions(selection) : null;
  const hasValidSelection =
    dimensions && dimensions.width >= 10 && dimensions.height >= 10;

  return (
    <div
      ref={containerRef}
      className={
        mode === "contained"
          ? "absolute inset-0 z-50 cursor-crosshair"
          : "fixed inset-0 z-[9999] cursor-crosshair"
      }
      onMouseDown={handleMouseDown}
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.3)",
      }}
      data-html2canvas-ignore="true"
    >
      {mode === "fullscreen" && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg px-6 py-3 flex items-center gap-4">
          <p className="text-sm font-medium text-gray-700">
            Drag to select an area to capture
          </p>
          <button
            onClick={onCancel}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            title="Cancel (Esc)"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {selection && dimensions && (
        <>
          <div
            className="fixed border-2 border-blue-500 bg-blue-500 bg-opacity-10 pointer-events-none"
            style={{
              left: `${dimensions.x}px`,
              top: `${dimensions.y}px`,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              zIndex: 10000,
            }}
          >
            <div className="absolute -top-8 left-0 bg-blue-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
              {dimensions.width} × {dimensions.height}
            </div>

            <div className="absolute top-0 left-0 w-2 h-2 bg-blue-500 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute top-0 right-0 w-2 h-2 bg-blue-500 rounded-full translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 left-0 w-2 h-2 bg-blue-500 rounded-full -translate-x-1/2 translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 bg-blue-500 rounded-full translate-x-1/2 translate-y-1/2"></div>
          </div>

          {!isSelecting && hasValidSelection && (
            <div
              className="fixed bg-white rounded-lg shadow-lg px-4 py-2 flex gap-2"
              style={{
                left: `${dimensions.x + dimensions.width / 2}px`,
                top: `${dimensions.y + dimensions.height + 12}px`,
                transform: "translateX(-50%)",
                zIndex: 10001,
              }}
            >
              <button
                onClick={handleConfirm}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition-colors"
              >
                Capture
              </button>
              <button
                onClick={onCancel}
                className="px-4 py-2 bg-gray-200 text-gray-700 text-sm font-medium rounded hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
