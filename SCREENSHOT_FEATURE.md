# Partial Webpage Screenshot Feature Documentation

## Overview

A production-ready React feature that allows users to select and capture specific regions of a webpage, preview the screenshot, and upload it to a backend server.

## Architecture

### Component Structure

```
src/
├── components/
│   ├── ScreenshotCapture.tsx      # Main component with trigger button
│   ├── SelectionOverlay.tsx       # Drag-to-select UI overlay
│   └── ScreenshotPreview.tsx      # Preview modal with upload/download
└── utils/
    └── screenshotUtils.ts         # Core capture logic and utilities
```

### Data Flow

1. User clicks "Take Screenshot" button
2. `SelectionOverlay` renders with semi-transparent backdrop
3. User drags to select area (coordinates tracked in real-time)
4. On confirm, coordinates passed to `captureSelectedArea()`
5. html2canvas captures the selected region
6. Result shown in `ScreenshotPreview` modal
7. User can download locally or upload via multipart/form-data

## Implementation Details

### 1. Selection Overlay (`SelectionOverlay.tsx`)

**Features:**
- Semi-transparent dark overlay (30% opacity)
- Real-time selection box with blue border and corner handles
- Live dimension display (width × height)
- Keyboard support (ESC to cancel)
- Cursor changes to crosshair during selection
- Capture/Cancel buttons appear after selection

**Coordinate Tracking:**
```typescript
const handleMouseDown = (e: React.MouseEvent) => {
  setSelection({
    startX: e.clientX,
    startY: e.clientY,
    endX: e.clientX,
    endY: e.clientY,
  });
};
```

**Key Implementation Details:**
- Uses `clientX/clientY` for viewport coordinates
- Prevents text selection with `userSelect: 'none'`
- z-index: 9999 to appear above all content
- Minimum selection size: 10×10 pixels

### 2. Screenshot Capture (`screenshotUtils.ts`)

**Core Function:**
```typescript
export const captureSelectedArea = async (
  selection: SelectionArea
): Promise<CaptureResult>
```

**High-DPI Handling:**
```typescript
const dpr = window.devicePixelRatio || 1;

const canvas = await html2canvas(document.body, {
  scale: dpr,  // Automatically scales for retina displays
  useCORS: true,
  allowTaint: false,
  // ...
});
```

**Scroll Offset Correction:**
```typescript
x: window.scrollX + x,  // Add scroll position
y: window.scrollY + y,
```

**Output Formats:**
- Blob (for upload)
- Data URL (for preview/download)
- Dimensions (for display)

### 3. Preview Modal (`ScreenshotPreview.tsx`)

**Features:**
- Large preview with scroll support
- File size and dimensions display
- Download button (triggers browser download)
- Upload button with loading state
- Success/error feedback
- Auto-close after successful upload

### 4. Upload Implementation

**Multipart Form Data:**
```typescript
export const uploadScreenshot = async (
  blob: Blob,
  endpoint: string = '/api/upload-screenshot'
): Promise<Response> => {
  const formData = new FormData();
  formData.append('screenshot', blob, `screenshot-${Date.now()}.png`);
  formData.append('timestamp', new Date().toISOString());

  return fetch(endpoint, {
    method: 'POST',
    body: formData,
  });
};
```

## Backend Integration

### Expected Request Format

```http
POST /api/upload-screenshot
Content-Type: multipart/form-data

--boundary
Content-Disposition: form-data; name="screenshot"; filename="screenshot-1234567890.png"
Content-Type: image/png

[binary PNG data]
--boundary
Content-Disposition: form-data; name="timestamp"

2024-01-15T10:30:00.000Z
--boundary--
```

### Example Backend (Node.js/Express)

```javascript
const multer = require('multer');
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, `screenshot-${Date.now()}.png`);
  }
});
const upload = multer({ storage });

app.post('/api/upload-screenshot', upload.single('screenshot'), (req, res) => {
  const { filename, size } = req.file;
  const { timestamp } = req.body;

  res.json({
    success: true,
    filename,
    size,
    timestamp,
    url: `/uploads/${filename}`
  });
});
```

### Example Backend (Supabase Edge Function)

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

serve(async (req: Request) => {
  const formData = await req.formData();
  const screenshot = formData.get('screenshot') as File;

  const bytes = await screenshot.arrayBuffer();

  // Store in Supabase Storage
  const { data, error } = await supabase.storage
    .from('screenshots')
    .upload(`screenshot-${Date.now()}.png`, bytes, {
      contentType: 'image/png'
    });

  return new Response(JSON.stringify({ success: true, path: data.path }));
});
```

## Usage Examples

### Basic Usage

```tsx
import ScreenshotCapture from './components/ScreenshotCapture';

function MyComponent() {
  return (
    <ScreenshotCapture
      uploadEndpoint="/api/upload-screenshot"
      onUploadComplete={(response) => {
        console.log('Upload successful:', response);
      }}
    />
  );
}
```

### Custom Styling

```tsx
<ScreenshotCapture
  buttonClassName="px-4 py-2 bg-green-500 text-white rounded"
  buttonText="Capture Bug Report"
  uploadEndpoint="/api/bug-reports/screenshot"
  onUploadComplete={async (response) => {
    const data = await response.json();
    showNotification(`Screenshot uploaded: ${data.url}`);
  }}
/>
```

### Without Upload (Download Only)

```tsx
<ScreenshotCapture
  uploadEndpoint=""
  onUploadComplete={() => {}}
/>
```

## Edge Cases & Solutions

### 1. High-DPI Displays (Retina, 4K)

**Problem:** Screenshots appear blurry on high-DPI screens
**Solution:** Detect and apply device pixel ratio
```typescript
const dpr = window.devicePixelRatio || 1;
scale: dpr  // html2canvas option
```

### 2. Scrolled Pages

**Problem:** Selection coordinates don't match captured content
**Solution:** Add scroll offsets to coordinates
```typescript
x: window.scrollX + x,
y: window.scrollY + y,
```

### 3. Cross-Origin Images

**Problem:** Canvas taints when capturing external images
**Solution:**
- Use `useCORS: true` in html2canvas
- Ensure images have CORS headers
- Fallback to proxy for unconfigured images

### 4. Very Large Selections

**Problem:** Memory issues with large captures
**Solution:**
- No hard limit, but warn users for selections > 5000px
- Consider chunking for extremely large areas
- Monitor blob size before upload

### 5. Dynamic Content (Animations, Videos)

**Problem:** html2canvas captures static snapshot
**Solution:**
- Pause animations before capture (100ms delay)
- Videos show as static frame
- SVG animations may not render

### 6. Transformed Elements (CSS transforms)

**Problem:** Rotated/scaled elements may misalign
**Solution:** html2canvas handles most transforms automatically

### 7. Fixed/Sticky Elements

**Problem:** Fixed headers/footers appear in wrong positions
**Solution:** html2canvas repositions fixed elements correctly

## Performance Considerations

### Optimization Strategies

1. **Debounce Mouse Move Events**
   - Already implemented via React state batching
   - Smooth selection without lag

2. **Async Capture with Loading State**
   ```typescript
   setIsCapturing(true);
   await new Promise(resolve => setTimeout(resolve, 100)); // Let UI settle
   const result = await captureSelectedArea(selection);
   ```

3. **Canvas Cleanup**
   - html2canvas automatically cleans up temporary canvases
   - Blob/DataURL garbage collected after upload

4. **Bundle Size**
   - html2canvas: ~90KB gzipped
   - Total feature: ~15KB (components + utils)

### Memory Usage

- Small selection (500×500px): ~1MB
- Medium selection (1920×1080px): ~8MB
- Large selection (3840×2160px): ~32MB

Memory is released after upload/download completes.

## Browser Support

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome 90+ | Full | Recommended |
| Firefox 88+ | Full | Excellent |
| Safari 14+ | Full | Good |
| Edge 90+ | Full | Chromium-based |
| Mobile Safari | Partial | Touch events need adaptation |
| Mobile Chrome | Partial | Touch events need adaptation |

### Mobile Considerations

Current implementation uses mouse events. For mobile support, add touch handlers:

```typescript
const handleTouchStart = (e: React.TouchEvent) => {
  const touch = e.touches[0];
  handleMouseDown({
    clientX: touch.clientX,
    clientY: touch.clientY,
    button: 0
  } as React.MouseEvent);
};
```

## Testing Checklist

- [ ] Standard selection (drag left-to-right, top-to-bottom)
- [ ] Reverse selection (drag right-to-left, bottom-to-top)
- [ ] Minimum size validation (< 10×10 pixels)
- [ ] ESC key cancellation
- [ ] Scrolled page capture
- [ ] High-DPI display (2x, 3x)
- [ ] Multiple captures in one session
- [ ] Upload success/failure handling
- [ ] Download functionality
- [ ] Network error handling
- [ ] Cross-origin images
- [ ] Dynamic content (animations paused)

## Future Enhancements

1. **Touch Support** - Add mobile device compatibility
2. **Annotation Tools** - Draw arrows, add text before upload
3. **Multiple Formats** - Support JPEG, WebP with quality selector
4. **Compression** - Client-side image optimization
5. **Batch Capture** - Multiple selections in one session
6. **Hotkey Trigger** - Keyboard shortcut to start capture
7. **Auto-Upload** - Skip preview for faster workflow
8. **Cloud Storage** - Direct upload to S3, Cloudinary, etc.

## Security Considerations

1. **File Size Limits** - Implement server-side validation
2. **File Type Validation** - Verify PNG/JPEG on server
3. **Rate Limiting** - Prevent upload spam
4. **Authentication** - Require auth token for upload endpoint
5. **Sanitization** - Scan uploaded files for malware
6. **CORS** - Configure proper CORS headers on backend

## Troubleshooting

### Issue: Blurry Screenshots
**Cause:** Not accounting for device pixel ratio
**Fix:** Verify `scale: dpr` is set in html2canvas options

### Issue: Selection Box Misaligned
**Cause:** CSS transforms on parent elements
**Fix:** Ensure overlay uses fixed positioning with inset-0

### Issue: Upload Fails
**Cause:** Missing CORS headers or incorrect endpoint
**Fix:** Check network tab, verify FormData structure

### Issue: Slow Capture
**Cause:** Large DOM or complex styling
**Fix:** Optimize page before capture, consider smaller selections

## License & Credits

- **html2canvas** - MIT License
- **lucide-react** - ISC License
