# Design Document

## Overview

The Image Compressor is a client-side web application built with vanilla JavaScript (ES6), HTML5, and CSS3. The application leverages the HTML5 Canvas API and File API to perform image compression entirely in the browser without requiring server-side processing. The architecture follows a modular approach with clear separation between UI management, file handling, and image processing logic.

## Architecture

The application follows a simple, event-driven architecture:

```
┌─────────────────────────────────────────────────────────┐
│                     User Interface                       │
│  (HTML + CSS + Event Handlers)                          │
└────────────┬────────────────────────────────────────────┘
             │
             ├──► File Input Handler
             ├──► Drag & Drop Handler  
             ├──► Clipboard Handler
             │
             ▼
┌─────────────────────────────────────────────────────────┐
│                  File Manager Module                     │
│  - Validate file types                                   │
│  - Manage file list state                               │
│  - Generate previews                                     │
└────────────┬────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────┐
│              Compression Pipeline Module                 │
│  - Load image from File                                  │
│  - Calculate dimensions (aspect ratio preserved)         │
│  - Draw to canvas with high quality                      │
│  - Generate compressed blob                              │
└────────────┬────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────┐
│                  Download Manager Module                 │
│  - Individual file downloads                             │
│  - Batch download (with optional JSZip)                  │
│  - Object URL lifecycle management                       │
└─────────────────────────────────────────────────────────┘
```

### Key Design Decisions

1. **No Framework Approach**: Using vanilla JavaScript ensures zero dependencies (except optional JSZip), minimal bundle size, and maximum browser compatibility.

2. **Canvas-Based Compression**: The HTML5 Canvas API provides native image manipulation capabilities with `toBlob()` supporting quality parameters for JPEG and WebP formats.

3. **Client-Side Only**: All processing occurs in the browser, ensuring user privacy and eliminating server costs.

4. **Progressive Enhancement**: Core functionality works without JSZip; ZIP download is an optional enhancement.

## Components and Interfaces

### 1. UI Controller

**Responsibilities:**
- Initialize event listeners for all user interactions
- Update UI state based on application state
- Manage control enable/disable states
- Display error messages and alerts

**Key Functions:**
```javascript
function initializeUI()
function updateControlsState(enabled)
function showError(message)
function updateProgress(current, total)
```

### 2. File Handler

**Responsibilities:**
- Accept files from multiple input sources
- Validate file types (PNG, JPEG, WebP)
- Generate thumbnail previews
- Maintain list of uploaded files

**Key Functions:**
```javascript
function handleFileSelect(event)
function handleDragOver(event)
function handleDrop(event)
function handlePaste(event)
function validateImageFile(file)
function createThumbnail(file)
```

**File Validation Logic:**
- Check MIME type against allowed list: `image/png`, `image/jpeg`, `image/jpg`, `image/webp`
- Reject files with invalid MIME types
- Display user-friendly error for rejected files

### 3. Compression Engine

**Responsibilities:**
- Load image files into Image elements
- Calculate target dimensions preserving aspect ratio
- Render images to canvas with high-quality smoothing
- Generate compressed blobs with specified parameters

**Key Functions:**
```javascript
function compressImage(file, options)
function calculateDimensions(originalWidth, originalHeight, maxWidth, maxHeight)
function imageToCanvas(image, width, height)
function canvasToBlob(canvas, format, quality)
```

**Dimension Calculation Algorithm:**
```javascript
// Preserve aspect ratio while fitting within max bounds
const aspectRatio = originalWidth / originalHeight;

if (maxWidth && maxHeight) {
  if (originalWidth / maxWidth > originalHeight / maxHeight) {
    // Width is the limiting factor
    targetWidth = Math.min(originalWidth, maxWidth);
    targetHeight = targetWidth / aspectRatio;
  } else {
    // Height is the limiting factor
    targetHeight = Math.min(originalHeight, maxHeight);
    targetWidth = targetHeight * aspectRatio;
  }
} else if (maxWidth) {
  targetWidth = Math.min(originalWidth, maxWidth);
  targetHeight = targetWidth / aspectRatio;
} else if (maxHeight) {
  targetHeight = Math.min(originalHeight, maxHeight);
  targetWidth = targetHeight * aspectRatio;
} else {
  // No constraints, use original dimensions
  targetWidth = originalWidth;
  targetHeight = originalHeight;
}
```

### 4. Download Manager

**Responsibilities:**
- Generate download links for individual files
- Handle batch downloads (sequential or ZIP)
- Manage Object URL lifecycle to prevent memory leaks
- Generate appropriate filenames

**Key Functions:**
```javascript
function downloadFile(blob, filename)
function downloadAll(compressedFiles)
function createZipArchive(files) // Optional, requires JSZip
function revokeObjectURL(url)
```

**Filename Generation:**
- Original: `photo.jpg`
- Compressed: `photo-compressed.jpg`
- ZIP archive: `compressed-images-[timestamp].zip`

## Data Models

### FileItem
```javascript
{
  id: string,              // Unique identifier (timestamp + random)
  originalFile: File,      // Original File object
  originalSize: number,    // Size in bytes
  originalURL: string,     // Object URL for preview
  compressedBlob: Blob,    // Compressed result (null until processed)
  compressedSize: number,  // Compressed size in bytes (null until processed)
  compressedURL: string,   // Object URL for compressed preview
  percentSaved: number,    // Percentage reduction (null until processed)
  status: string,          // 'pending', 'processing', 'complete', 'error'
  error: string            // Error message if status is 'error'
}
```

### CompressionOptions
```javascript
{
  quality: number,         // 0.1 to 1.0
  maxWidth: number,        // Positive integer or null
  maxHeight: number,       // Positive integer or null
  format: string           // 'auto', 'image/jpeg', 'image/png', 'image/webp'
}
```

### ApplicationState
```javascript
{
  files: FileItem[],
  isProcessing: boolean,
  options: CompressionOptions
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: File type validation rejects non-images
*For any* file with a MIME type that is not `image/png`, `image/jpeg`, `image/jpg`, or `image/webp`, the validation function should return false and the file should not be added to the file list.
**Validates: Requirements 1.5**

### Property 2: All uploaded valid images appear in file list
*For any* set of valid image files uploaded through any input method (file select, drag-drop, paste), all files should appear in the displayed file list with the count matching the number of uploaded files.
**Validates: Requirements 1.3, 2.1**

### Property 3: File display order preservation
*For any* sequence of uploaded files, the display order in the file list should match the upload sequence order.
**Validates: Requirements 2.5**

### Property 4: Complete file information display
*For any* uploaded file in the list, the display should include the original filename, a thumbnail preview with valid image source, and the original file size in human-readable format.
**Validates: Requirements 2.2, 2.3, 2.4**

### Property 5: Aspect ratio preservation with constraints
*For any* image with original dimensions and any combination of maxWidth and maxHeight constraints, the calculated output dimensions should maintain the original aspect ratio (within floating-point tolerance) and fit within the specified constraints.
**Validates: Requirements 4.3, 4.4**

### Property 6: Dimension calculation bounds compliance
*For any* image dimensions and specified maxWidth/maxHeight constraints, the output dimensions should not exceed the maximum width constraint and should not exceed the maximum height constraint.
**Validates: Requirements 4.4**

### Property 7: Compression size reduction calculation
*For any* original file size and compressed blob size, the calculated percentage saved should equal `((originalSize - compressedSize) / originalSize) * 100`, rounded to a reasonable precision.
**Validates: Requirements 5.4**

### Property 8: Complete compression results display
*For any* successfully compressed file, the display should show the compressed preview thumbnail, original size, compressed size, percentage saved, and an enabled download button.
**Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5**

### Property 9: Error isolation during batch processing
*For any* batch of files where one file fails to compress, all other files in the batch should still be processed successfully and reach the complete state.
**Validates: Requirements 7.3**

### Property 10: Object URL lifecycle management
*For any* Object URL created during the application lifecycle, the URL should be revoked using `URL.revokeObjectURL()` after it is no longer needed to prevent memory leaks.
**Validates: Requirements 7.4**

### Property 11: UI controls disabled during processing
*For any* compression operation in progress, all compression control elements (quality slider, dimension inputs, format selector, compress button) should be in a disabled state until processing completes.
**Validates: Requirements 7.5**

### Property 12: Keyboard accessibility for all controls
*For any* interactive control element in the application, the element should be keyboard focusable either naturally (button, input, select) or via explicit tabindex attribute.
**Validates: Requirements 8.1**

### Property 13: Image elements have alt text
*For any* image element in the DOM, the element should have an alt attribute with descriptive text.
**Validates: Requirements 8.3**

### Property 14: Drag-over visual feedback
*For any* dragover event on the drop zone, the drop zone element should have a visual indicator class or style applied, and this indicator should be removed when the drag leaves or completes.
**Validates: Requirements 1.2**

### Property 15: Download filename generation
*For any* compressed file download, the generated filename should be based on the original filename with "-compressed" inserted before the file extension.
**Validates: Requirements 6.1**

### Property 16: Subdirectory path compatibility
*For any* resource reference in the HTML, CSS, or JavaScript, the paths should be relative (not absolute from root) to ensure the application functions correctly when served from a subdirectory.
**Validates: Requirements 11.4**

## Error Handling

### Error Categories

1. **File Loading Errors**
   - Image fails to load from File object
   - Corrupted image data
   - Unsupported image format despite correct MIME type

2. **Canvas Errors**
   - Canvas creation fails
   - Drawing operation fails
   - toBlob() fails or returns null

3. **Memory Errors**
   - Large images exceed browser memory limits
   - Too many files processed simultaneously

4. **User Input Errors**
   - Invalid dimension values (negative, non-numeric)
   - Invalid quality values outside range

### Error Handling Strategy

**Graceful Degradation:**
- Display user-friendly error messages
- Log detailed errors to console for debugging
- Continue processing other files when one fails
- Maintain application state consistency

**Error Message Format:**
```javascript
{
  type: 'error' | 'warning',
  message: string,
  fileName: string,
  timestamp: Date
}
```

**Resource Cleanup:**
- Always revoke Object URLs in finally blocks
- Clear canvas contexts after use
- Remove event listeners when components unmount

**User Feedback:**
- Show error icon/badge on failed file items
- Display error message in UI
- Provide retry option for failed compressions
- Disable download for failed items

## Testing Strategy

### Unit Testing Approach

The application will use a lightweight testing approach focused on critical logic:

**Core Functions to Test:**
1. `validateImageFile(file)` - Test with various MIME types
2. `calculateDimensions(w, h, maxW, maxH)` - Test aspect ratio preservation
3. `formatFileSize(bytes)` - Test human-readable formatting
4. `calculatePercentSaved(original, compressed)` - Test percentage calculation
5. `generateFilename(original, format)` - Test filename generation

**Example Test Cases:**
- Empty file list handling
- Single file upload
- Multiple file upload
- Invalid file rejection
- Dimension calculation edge cases (very wide, very tall, square images)
- Zero or null dimension constraints
- Quality parameter boundary values (0.1, 1.0)

### Property-Based Testing Approach

Property-based testing will verify universal properties across many randomly generated inputs using **fast-check** library for JavaScript.

**Configuration:**
- Minimum 100 iterations per property test
- Use appropriate generators for image dimensions, quality values, file sizes
- Tag each test with the property number from this design document

**Property Test Format:**
```javascript
// Feature: image-compressor, Property 5: Aspect ratio preservation with constraints
// Validates: Requirements 4.3, 4.4
fc.assert(
  fc.property(
    fc.integer({min: 1, max: 10000}), // original width
    fc.integer({min: 1, max: 10000}), // original height
    fc.option(fc.integer({min: 100, max: 5000})), // maxWidth
    fc.option(fc.integer({min: 100, max: 5000})), // maxHeight
    (origW, origH, maxW, maxH) => {
      const result = calculateDimensions(origW, origH, maxW, maxH);
      const originalRatio = origW / origH;
      const resultRatio = result.width / result.height;
      return Math.abs(originalRatio - resultRatio) < 0.001;
    }
  ),
  { numRuns: 100 }
);
```

**Properties to Test:**
1. File type validation (Property 1)
2. Aspect ratio preservation (Property 5)
3. Dimension bounds compliance (Property 6)
4. Size reduction calculation (Property 7)
5. Filename generation (Property 15)

**Test Utilities:**
- Mock File objects with controlled MIME types
- Mock Image objects with controlled dimensions
- Mock canvas context for testing without actual rendering
- Generators for valid/invalid file types
- Generators for various image dimensions

### Integration Testing

**Manual Test Scenarios:**
1. Upload single image and compress
2. Upload multiple images and compress all
3. Test drag-and-drop functionality
4. Test clipboard paste
5. Test with various image formats (PNG, JPEG, WebP)
6. Test with very large images (>10MB)
7. Test with very small images (<1KB)
8. Test dimension constraints
9. Test quality slider at various values
10. Test download individual and download all
11. Test with JSZip enabled and disabled
12. Test keyboard navigation
13. Test with screen reader (basic verification)

### Browser Compatibility Testing

**Target Browsers:**
- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)

**Key Features to Verify:**
- Canvas API support
- File API support
- Drag and drop API
- Clipboard API
- Blob download support
- WebP format support (may not work in older Safari)

## Performance Considerations

### Optimization Strategies

1. **Lazy Thumbnail Generation**: Generate thumbnails only when files are added, not on every render
2. **Canvas Reuse**: Reuse single canvas element for all compressions rather than creating new ones
3. **Batch Processing**: Process files sequentially to avoid memory spikes
4. **Progressive UI Updates**: Update UI after each file completes rather than waiting for all
5. **Object URL Cleanup**: Immediately revoke URLs after downloads complete

### Memory Management

- Limit concurrent processing to one file at a time
- Revoke Object URLs as soon as they're no longer needed
- Clear canvas between operations
- Consider file size warnings for very large images (>50MB)

### User Experience

- Show progress indicator during compression
- Disable controls during processing to prevent confusion
- Provide estimated time for large batches
- Allow cancellation of batch operations (future enhancement)

## Deployment

### Static Hosting Requirements

The application requires only static file hosting with no server-side processing:

- HTML, CSS, and JavaScript files
- No build step required
- No server-side APIs needed
- No database required

### GitHub Pages Deployment

1. Initialize Git repository
2. Commit all files
3. Push to GitHub
4. Enable GitHub Pages in repository settings
5. Select main branch and root directory
6. Application will be available at `https://username.github.io/repository-name/`

### File Structure

```
/
├── index.html
├── styles.css
├── app.js
├── README.md
├── LICENSE
├── TESTING.md
├── aws-blog-draft.md
├── .kiro/
│   └── kiro-evidence.txt
└── lib/ (optional)
    └── jszip.min.js
```

## Future Enhancements

Potential improvements outside the current scope:

1. **Batch Format Conversion**: Convert all images to a single target format
2. **EXIF Data Preservation**: Maintain photo metadata in compressed images
3. **Comparison View**: Side-by-side before/after comparison
4. **Preset Profiles**: Quick presets for common use cases (web, email, print)
5. **Undo/Redo**: Allow users to revert compression settings
6. **Cloud Storage Integration**: Direct upload to cloud services
7. **Advanced Filters**: Apply filters, rotation, cropping before compression
8. **Progressive Web App**: Offline support and installability
