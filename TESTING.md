# Testing Checklist

## File Upload Methods

### File Input
- [ ] Click "Choose Files" button opens file dialog
- [ ] Selecting single image adds it to the list
- [ ] Selecting multiple images adds all to the list
- [ ] Only PNG, JPEG, and WebP files are accepted
- [ ] Non-image files show error alert

### Drag and Drop
- [ ] Dragging files over drop zone shows visual feedback
- [ ] Dropping files adds them to the list
- [ ] Visual feedback is removed after drop
- [ ] Multiple files can be dropped at once
- [ ] Invalid files show error alert

### Clipboard Paste
- [ ] Copying an image and pressing Ctrl+V (Cmd+V) adds it to the list
- [ ] Pasting non-image content is ignored
- [ ] Multiple images can be pasted if supported by clipboard

## Compression Settings

### Quality Control
- [ ] Quality slider ranges from 0.1 to 1.0
- [ ] Current quality value is displayed
- [ ] Quality value updates as slider moves
- [ ] Lower quality produces smaller files

### Dimension Controls
- [ ] Max width accepts positive integers
- [ ] Max height accepts positive integers
- [ ] Empty fields use original dimensions
- [ ] Aspect ratio is preserved when resizing
- [ ] Images are not upscaled beyond original size

### Format Selection
- [ ] Auto option keeps original format
- [ ] JPEG option converts to JPEG
- [ ] PNG option converts to PNG
- [ ] WebP option converts to WebP

## Compression Process

### Basic Compression
- [ ] "Compress Images" button is disabled when no files uploaded
- [ ] Clicking "Compress Images" processes all files
- [ ] Status changes from "Ready to compress" to "Compressing..." to "Complete"
- [ ] Compressed file size is displayed
- [ ] Percentage saved is calculated and displayed
- [ ] Controls are disabled during compression

### Batch Processing
- [ ] Multiple files are processed sequentially
- [ ] Each file shows individual progress
- [ ] If one file fails, others continue processing
- [ ] Error messages are displayed for failed files

### Results Display
- [ ] Original file size is shown
- [ ] Compressed file size is shown
- [ ] Percentage saved is shown
- [ ] Download button appears for completed files
- [ ] Compressed preview thumbnail is displayed

## Download Functionality

### Single File Download
- [ ] Download button appears after compression
- [ ] Clicking download triggers file download
- [ ] Filename includes "-compressed" suffix
- [ ] File extension matches output format

### Download All
- [ ] "Download All" button is disabled by default
- [ ] Button enables when at least one file is compressed
- [ ] Without JSZip: Files download sequentially with delays
- [ ] With JSZip: Single ZIP file is downloaded
- [ ] ZIP filename includes timestamp

## Error Handling

### File Loading Errors
- [ ] Corrupted images show error message
- [ ] Error message identifies the problematic file
- [ ] Other files continue processing

### Large Files
- [ ] Very large images (>10MB) are handled
- [ ] Memory usage is reasonable
- [ ] No browser crashes or freezes

### Edge Cases
- [ ] Empty file list is handled gracefully
- [ ] Zero-byte files are rejected
- [ ] Very small images (<100px) work correctly
- [ ] Very large images (>5000px) work correctly

## Accessibility

### Keyboard Navigation
- [ ] All buttons are keyboard focusable
- [ ] Tab order is logical
- [ ] Drop zone is keyboard accessible (Enter/Space to open file dialog)
- [ ] All controls can be operated with keyboard only

### Screen Reader
- [ ] File input has appropriate aria-label
- [ ] Drop zone has descriptive aria-label
- [ ] Controls have aria-describedby for hints
- [ ] File list has aria-live for updates
- [ ] Image thumbnails have alt text

### Visual Accessibility
- [ ] Focus indicators are visible on all interactive elements
- [ ] Color contrast meets WCAG guidelines
- [ ] Text is readable at different zoom levels
- [ ] UI works in high contrast mode

## Browser Compatibility

### Chrome/Edge
- [ ] All features work correctly
- [ ] WebP format is supported
- [ ] Clipboard paste works

### Firefox
- [ ] All features work correctly
- [ ] WebP format is supported
- [ ] Clipboard paste works

### Safari
- [ ] All features work correctly
- [ ] WebP format support (may vary by version)
- [ ] Clipboard paste works

## Responsive Design

### Desktop
- [ ] Layout is clean and organized
- [ ] All controls are easily accessible
- [ ] File list displays properly

### Tablet
- [ ] Layout adapts to smaller screen
- [ ] Touch interactions work
- [ ] Controls remain accessible

### Mobile
- [ ] Layout is single column
- [ ] Touch targets are large enough
- [ ] File input works on mobile
- [ ] Drag and drop may not work (expected)

## Performance

### Speed
- [ ] Small images (<1MB) compress quickly
- [ ] Medium images (1-5MB) compress in reasonable time
- [ ] Large images (>5MB) compress without freezing UI

### Memory
- [ ] Object URLs are revoked after use
- [ ] No memory leaks after multiple compressions
- [ ] Browser remains responsive

## Privacy

- [ ] No network requests are made during compression
- [ ] Files are not uploaded anywhere
- [ ] All processing is client-side

## Deployment

### GitHub Pages
- [ ] App works when served from subdirectory
- [ ] All relative paths work correctly
- [ ] No 404 errors for resources
- [ ] App functions identically to local version
