import ScreenshotCapture from "./components/ScreenshotCapture";
import { Image, Zap, Shield, Monitor } from "lucide-react";

function App() {
  const handleUploadComplete = async (response: Response) => {
    try {
      const data = await response.json();
      console.log("Upload successful:", data);
    } catch (error) {
      console.log("Upload response received (non-JSON)");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <div className="p-3 bg-blue-600 rounded-xl shadow-lg">
                <Image size={32} className="text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-3">
              Partial Screenshot Capture
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Select any area of the page to capture, preview, and upload as an
              image. Perfect for bug reports, documentation, and feedback.
            </p>
          </div>

          {/* Screenshot part */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <Zap size={20} className="text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Drag to Select
                  </h3>
                  <p className="text-sm text-gray-600">
                    Click and drag to select any region of the page
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-50 rounded-lg">
                  <Monitor size={20} className="text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    High-DPI Ready
                  </h3>
                  <p className="text-sm text-gray-600">
                    Handles retina displays and different pixel densities
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <Shield size={20} className="text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Preview & Upload
                  </h3>
                  <p className="text-sm text-gray-600">
                    Review before uploading or downloading
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <ScreenshotCapture onUploadComplete={handleUploadComplete} />
            </div>
          </div>

          {/* Demo part */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Demo Content</h2>

            <div className="space-y-6">
              <div className="border-l-4 border-blue-600 pl-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  How It Works
                </h3>
                <ol className="text-gray-700 space-y-2">
                  <li>1. Click the "Take Screenshot" button above</li>
                  <li>2. Click and drag to select the area you want to capture</li>
                  <li>3. Release the mouse and click "Capture"</li>
                  <li>4. Preview your screenshot</li>
                  <li>5. Download or upload to your server</li>
                </ol>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Feature A</h4>
                  <p className="text-sm text-blue-700">
                    This is sample content you can capture. Try selecting this box!
                  </p>
                </div>
                <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">Feature B</h4>
                  <p className="text-sm text-green-700">
                    Or capture multiple elements together in one screenshot.
                  </p>
                </div>
              </div>

              <div className="p-6 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200">
                <h4 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
                  <Zap size={18} className="text-amber-600" />
                  Pro Tip
                </h4>
                <p className="text-sm text-amber-800">
                  Press ESC at any time to cancel the selection. The selection
                  overlay adapts to scrolling and works across different screen sizes
                  and resolutions.
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="font-mono text-sm font-semibold text-gray-900 mb-3">
                  Technical Specifications
                </h4>
                <ul className="text-sm text-gray-700 space-y-1 font-mono">
                  <li>• Format: PNG with transparency support</li>
                  <li>• DPI: Automatic scaling for high-DPI displays</li>
                  <li>• Upload: multipart/form-data</li>
                  <li>• Min Selection: 10×10 pixels</li>
                  <li>• Library: html2canvas</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
