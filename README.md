# Image Compressor

A lightweight, browser-only image compression tool that works entirely client-side. No server required, no data leaves your device.

## Features

- **Multiple Upload Methods**: Choose files, drag-and-drop, or paste from clipboard
- **Flexible Compression**: Adjust quality, resize dimensions, and change formats
- **Batch Processing**: Compress multiple images at once
- **Privacy First**: All processing happens in your browser
- **No Dependencies**: Pure JavaScript (ES6), no frameworks or build tools required
- **Accessible**: Keyboard navigable with screen reader support
- **Responsive Design**: Works on desktop and mobile devices

## Supported Formats

- PNG
- JPEG/JPG
- WebP

## How to Run

1. Clone or download this repository
2. Open `index.html` in a modern web browser
3. That's it! No installation or build process needed

Alternatively, you can serve it with any static file server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js http-server
npx http-server
```

Then open `http://localhost:8000` in your browser.

## How to Use

1. **Upload Images**: Click "Choose Files", drag and drop images onto the drop zone, or paste images from your clipboard (Ctrl+V / Cmd+V)

2. **Adjust Settings**:
   - **Quality**: Lower values = smaller file size but lower quality (0.1 to 1.0)
   - **Max Width/Height**: Optionally resize images while preserving aspect ratio
   - **Output Format**: Keep original format or convert to JPEG, PNG, or WebP

3. **Compress**: Click "Compress Images" to process all uploaded files

4. **Download**: Download individual files or use "Download All" to get all compressed images

## Compression Controls

- **Quality Slider**: Controls the compression quality (0.1 = maximum compression, 1.0 = best quality)
- **Max Width**: Set maximum width in pixels (aspect ratio preserved)
- **Max Height**: Set maximum height in pixels (aspect ratio preserved)
- **Output Format**: Choose output format or keep original

## Optional: ZIP Download

To enable downloading all images as a single ZIP file:

1. Uncomment the JSZip script tag in `index.html`:
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
```

2. Refresh the page

Without JSZip, "Download All" will download files sequentially.

## Browser Compatibility

Works in all modern browsers that support:
- HTML5 Canvas API
- File API
- Drag and Drop API
- Clipboard API

Tested on:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Deployment to GitHub Pages

1. Initialize a Git repository:
```bash
git init
git add .
git commit -m "Initial commit"
```

2. Create a new repository on GitHub

3. Push your code:
```bash
git remote add origin https://github.com/yourusername/image-compressor.git
git branch -M main
git push -u origin main
```

4. Enable GitHub Pages:
   - Go to repository Settings
   - Navigate to Pages section
   - Select "main" branch and "/" (root) directory
   - Click Save

5. Your app will be available at: `https://yourusername.github.io/image-compressor/`

## Technical Details

- **No Backend**: All compression happens client-side using HTML5 Canvas API
- **Memory Efficient**: Files are processed sequentially to manage memory usage
- **High Quality**: Uses `imageSmoothingQuality = 'high'` for best results
- **Aspect Ratio Preservation**: Automatic aspect ratio calculation when resizing

## Privacy

All image processing happens entirely in your browser. No images are uploaded to any server. Your files never leave your device.

## License

MIT License - See LICENSE file for details

## Development

This project uses vanilla JavaScript (ES6) with no build tools or dependencies (except optional JSZip for ZIP downloads).

File structure:
```
/
├── index.html          # Main HTML structure
├── styles.css          # Styling and responsive design
├── app.js              # Application logic
├── README.md           # This file
├── LICENSE             # MIT License
├── TESTING.md          # Test checklist
├── aws-blog-draft.md   # Blog post draft
└── .kiro/              # Development artifacts
    └── kiro-evidence.txt
```

## Contributing

This is a simple, self-contained project. Feel free to fork and modify for your needs!
