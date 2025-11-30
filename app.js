/**
 * Image Compressor Application
 * A client-side image compression tool using HTML5 Canvas API
 */

// Application State
const state = {
    files: [],
    isProcessing: false,
    options: {
        quality: 0.8,
        maxWidth: null,
        maxHeight: null,
        format: 'auto'
    }
};

// DOM Elements
let elements = {};

/**
 * Initialize the application
 */
function initializeApp() {
    // Cache DOM elements
    elements = {
        fileInput: document.getElementById('fileInput'),
        dropZone: document.getElementById('dropZone'),
        qualitySlider: document.getElementById('qualitySlider'),
        qualityValue: document.getElementById('qualityValue'),
        maxWidth: document.getElementById('maxWidth'),
        maxHeight: document.getElementById('maxHeight'),
        formatSelect: document.getElementById('formatSelect'),
        compressBtn: document.getElementById('compressBtn'),
        downloadAllBtn: document.getElementById('downloadAllBtn'),
        fileList: document.getElementById('fileList')
    };

    // Set up event listeners
    setupEventListeners();

    console.log('Image Compressor initialized');
}

/**
 * Set up all event listeners
 */
function setupEventListeners() {
    // File input
    elements.fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop
    elements.dropZone.addEventListener('dragover', handleDragOver);
    elements.dropZone.addEventListener('dragleave', handleDragLeave);
    elements.dropZone.addEventListener('drop', handleDrop);

    // Keyboard accessibility for drop zone
    elements.dropZone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            elements.fileInput.click();
        }
    });

    // Clipboard paste
    document.addEventListener('paste', handlePaste);

    // Compression controls
    elements.qualitySlider.addEventListener('input', handleQualityChange);
    elements.maxWidth.addEventListener('input', handleDimensionChange);
    elements.maxHeight.addEventListener('input', handleDimensionChange);
    elements.formatSelect.addEventListener('change', handleFormatChange);

    // Action buttons
    elements.compressBtn.addEventListener('click', handleCompressClick);
    elements.downloadAllBtn.addEventListener('click', handleDownloadAllClick);
}

/**
 * Validate if a file is an allowed image type
 * @param {File} file - The file to validate
 * @returns {boolean} - True if file is a valid image type
 */
function validateImageFile(file) {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    return allowedTypes.includes(file.type);
}

/**
 * Handle file selection from file input
 */
function handleFileSelect(event) {
    const files = Array.from(event.target.files);
    console.log(`File input: ${files.length} files selected`);
    processFiles(files);
}

/**
 * Process and validate uploaded files
 * @param {File[]} files - Array of files to process
 */
function processFiles(files) {
    const validFiles = [];
    const invalidFiles = [];

    files.forEach(file => {
        if (validateImageFile(file)) {
            validFiles.push(file);
        } else {
            invalidFiles.push(file.name);
        }
    });

    if (invalidFiles.length > 0) {
        alert(`The following files were rejected (only PNG, JPEG, and WebP are supported):\n${invalidFiles.join('\n')}`);
    }

    if (validFiles.length > 0) {
        addFiles(validFiles);
    }
}

/**
 * Create thumbnail preview for a file
 * @param {File} file - The image file
 * @returns {Promise<string>} - Promise resolving to Object URL
 */
function createThumbnail(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            const img = new Image();

            img.onload = () => {
                // Create Object URL for the original file
                const url = URL.createObjectURL(file);
                resolve(url);
            };

            img.onerror = () => {
                reject(new Error(`Failed to load image: ${file.name}`));
            };

            img.src = e.target.result;
        };

        reader.onerror = () => {
            reject(new Error(`Failed to read file: ${file.name}`));
        };

        reader.readAsDataURL(file);
    });
}

/**
 * Add files to the application state
 * @param {File[]} files - Array of valid files to add
 */
async function addFiles(files) {
    for (const file of files) {
        const fileItem = {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            originalFile: file,
            originalSize: file.size,
            originalURL: null,
            compressedBlob: null,
            compressedSize: null,
            compressedURL: null,
            percentSaved: null,
            status: 'pending',
            error: null
        };

        try {
            fileItem.originalURL = await createThumbnail(file);
        } catch (error) {
            console.error(`Error creating thumbnail for ${file.name}:`, error);
            fileItem.error = error.message;
            fileItem.status = 'error';
        }

        state.files.push(fileItem);
    }

    console.log(`Added ${files.length} files. Total files: ${state.files.length}`);
    renderFileList();
    updateUIState();
}

/**
 * Handle drag over event
 */
function handleDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    elements.dropZone.classList.add('drag-over');
}

/**
 * Handle drag leave event
 */
function handleDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();
    elements.dropZone.classList.remove('drag-over');
}

/**
 * Handle drop event
 */
function handleDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    elements.dropZone.classList.remove('drag-over');

    const files = Array.from(event.dataTransfer.files);
    console.log(`Drop: ${files.length} files dropped`);
    processFiles(files);
}

/**
 * Handle clipboard paste event
 */
function handlePaste(event) {
    const items = Array.from(event.clipboardData.items);
    console.log(`Paste: ${items.length} items in clipboard`);

    const files = [];
    items.forEach(item => {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) {
                files.push(file);
            }
        }
    });

    if (files.length > 0) {
        processFiles(files);
    }
}

/**
 * Handle quality slider change
 */
function handleQualityChange(event) {
    const value = parseFloat(event.target.value);
    state.options.quality = value;
    elements.qualityValue.textContent = value.toFixed(2);
    console.log(`Quality changed to: ${value}`);
}

/**
 * Handle dimension input change
 */
function handleDimensionChange(event) {
    const field = event.target.id;
    const value = event.target.value ? parseInt(event.target.value, 10) : null;

    if (field === 'maxWidth') {
        state.options.maxWidth = value;
    } else if (field === 'maxHeight') {
        state.options.maxHeight = value;
    }

    console.log(`Dimension changed: ${field} = ${value}`);
}

/**
 * Handle format selection change
 */
function handleFormatChange(event) {
    state.options.format = event.target.value;
    console.log(`Format changed to: ${state.options.format}`);
}

/**
 * Calculate target dimensions while preserving aspect ratio
 * @param {number} originalWidth - Original image width
 * @param {number} originalHeight - Original image height
 * @param {number|null} maxWidth - Maximum width constraint
 * @param {number|null} maxHeight - Maximum height constraint
 * @returns {{width: number, height: number}} - Target dimensions
 */
function calculateDimensions(originalWidth, originalHeight, maxWidth, maxHeight) {
    const aspectRatio = originalWidth / originalHeight;
    let targetWidth = originalWidth;
    let targetHeight = originalHeight;

    if (maxWidth && maxHeight) {
        // Both constraints specified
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
        // Only width constraint
        targetWidth = Math.min(originalWidth, maxWidth);
        targetHeight = targetWidth / aspectRatio;
    } else if (maxHeight) {
        // Only height constraint
        targetHeight = Math.min(originalHeight, maxHeight);
        targetWidth = targetHeight * aspectRatio;
    }
    // If no constraints, use original dimensions

    return {
        width: Math.round(targetWidth),
        height: Math.round(targetHeight)
    };
}

/**
 * Load image from file
 * This function reads a File object and creates an HTMLImageElement
 * @param {File} file - The image file to load
 * @returns {Promise<HTMLImageElement>} - Promise resolving to loaded image
 */
function loadImage(file) {
    return new Promise((resolve, reject) => {
        // Use FileReader to read the file as a data URL
        const reader = new FileReader();

        reader.onload = (e) => {
            // Create a new Image element
            const img = new Image();

            // Set up load handler - resolves when image is fully loaded
            img.onload = () => {
                resolve(img);
            };

            // Set up error handler - rejects if image fails to load
            img.onerror = () => {
                reject(new Error(`Failed to load image: ${file.name}`));
            };

            // Set the image source to the data URL from FileReader
            img.src = e.target.result;
        };

        reader.onerror = () => {
            reject(new Error(`Failed to read file: ${file.name}`));
        };

        // Start reading the file as a data URL
        reader.readAsDataURL(file);
    });
}

/**
 * Compress an image using canvas
 * @param {File} file - The image file to compress
 * @param {Object} options - Compression options
 * @returns {Promise<Blob>} - Promise resolving to compressed image blob
 */
async function compressImage(file, options) {
    try {
        // Load the image from the file
        const img = await loadImage(file);

        // Calculate target dimensions based on constraints
        // This preserves aspect ratio while fitting within max bounds
        const dimensions = calculateDimensions(
            img.width,
            img.height,
            options.maxWidth,
            options.maxHeight
        );

        // Create a canvas element with the target dimensions
        const canvas = document.createElement('canvas');
        canvas.width = dimensions.width;
        canvas.height = dimensions.height;

        // Get 2D rendering context
        const ctx = canvas.getContext('2d');

        // Set high quality image smoothing for better results
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Draw the image to the canvas with the calculated dimensions
        // This performs the actual resizing operation
        ctx.drawImage(img, 0, 0, dimensions.width, dimensions.height);

        // Determine output format
        let outputFormat = options.format;
        if (outputFormat === 'auto') {
            // Keep original format
            outputFormat = file.type;
        }

        // Convert canvas to blob with specified quality and format
        return new Promise((resolve, reject) => {
            canvas.toBlob(
                (blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('Failed to create blob from canvas'));
                    }
                },
                outputFormat,
                options.quality
            );
        });
    } catch (error) {
        throw new Error(`Compression failed for ${file.name}: ${error.message}`);
    }
}

/**
 * Compress all files in the state
 */
async function compressAllFiles() {
    // Set processing state to true
    state.isProcessing = true;
    updateUIState();

    // Process files sequentially to manage memory
    for (const fileItem of state.files) {
        if (fileItem.status === 'complete') {
            continue; // Skip already compressed files
        }

        try {
            // Update status to processing
            fileItem.status = 'processing';
            renderFileList();

            // Compress the file
            const compressedBlob = await compressImage(fileItem.originalFile, state.options);

            // Handle successful compression
            handleCompressionComplete(fileItem.id, compressedBlob);

        } catch (error) {
            // Handle compression error
            handleCompressionError(fileItem.id, error);
        }
    }

    // Set processing state to false when complete
    state.isProcessing = false;
    updateUIState();
    updateDownloadAllButton();
}

/**
 * Handle successful compression
 * @param {string} fileId - The file item ID
 * @param {Blob} blob - The compressed blob
 */
function handleCompressionComplete(fileId, blob) {
    const fileItem = state.files.find(f => f.id === fileId);
    if (!fileItem) return;

    // Generate Object URL for compressed blob
    fileItem.compressedBlob = blob;
    fileItem.compressedURL = URL.createObjectURL(blob);
    fileItem.compressedSize = blob.size;

    // Calculate percentage saved
    fileItem.percentSaved = ((fileItem.originalSize - fileItem.compressedSize) / fileItem.originalSize) * 100;

    // Update status
    fileItem.status = 'complete';

    // Re-render file list
    renderFileList();
}

/**
 * Handle compression error
 * @param {string} fileId - The file item ID
 * @param {Error} error - The error object
 */
function handleCompressionError(fileId, error) {
    const fileItem = state.files.find(f => f.id === fileId);
    if (!fileItem) return;

    // Set error status
    fileItem.status = 'error';
    fileItem.error = error.message;

    // Log error to console
    console.error(`Compression error for ${fileItem.originalFile.name}:`, error);

    // Re-render file list
    renderFileList();
}

/**
 * Handle compress button click
 */
function handleCompressClick() {
    console.log('Compress button clicked');
    compressAllFiles();
}

/**
 * Generate filename for compressed file
 * @param {string} originalName - Original filename
 * @param {string} format - Output format (MIME type)
 * @returns {string} - Generated filename
 */
function generateCompressedFilename(originalName, format) {
    const lastDotIndex = originalName.lastIndexOf('.');
    const nameWithoutExt = lastDotIndex > 0 ? originalName.substring(0, lastDotIndex) : originalName;
    const originalExt = lastDotIndex > 0 ? originalName.substring(lastDotIndex) : '';

    // Determine extension based on format
    let newExt = originalExt;
    if (format === 'image/jpeg') {
        newExt = '.jpg';
    } else if (format === 'image/png') {
        newExt = '.png';
    } else if (format === 'image/webp') {
        newExt = '.webp';
    }

    return `${nameWithoutExt}-compressed${newExt}`;
}

/**
 * Download a single file
 * @param {Blob} blob - The blob to download
 * @param {string} filename - The filename for download
 */
function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Revoke Object URL after download
    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 100);
}

/**
 * Download a single file by ID
 * @param {string} fileId - The file item ID
 */
function downloadSingleFile(fileId) {
    const fileItem = state.files.find(f => f.id === fileId);
    if (!fileItem || !fileItem.compressedBlob) return;

    const filename = generateCompressedFilename(
        fileItem.originalFile.name,
        fileItem.compressedBlob.type
    );

    downloadFile(fileItem.compressedBlob, filename);
}

/**
 * Update Download All button state
 */
function updateDownloadAllButton() {
    const hasCompletedFiles = state.files.some(f => f.status === 'complete');
    elements.downloadAllBtn.disabled = !hasCompletedFiles;
}

/**
 * Handle download all button click
 */
function handleDownloadAllClick() {
    console.log('Download all button clicked');
    downloadAllSequential();
}

/**
 * Download all compressed files sequentially
 */
async function downloadAllSequential() {
    const completedFiles = state.files.filter(f => f.status === 'complete');

    for (let i = 0; i < completedFiles.length; i++) {
        const fileItem = completedFiles[i];
        const filename = generateCompressedFilename(
            fileItem.originalFile.name,
            fileItem.compressedBlob.type
        );

        downloadFile(fileItem.compressedBlob, filename);

        // Add delay between downloads to avoid browser blocking
        if (i < completedFiles.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 300));
        }
    }
}

/**
 * Update UI state based on processing status
 */
function updateUIState() {
    const isProcessing = state.isProcessing;

    // Disable/enable controls during processing
    elements.qualitySlider.disabled = isProcessing;
    elements.maxWidth.disabled = isProcessing;
    elements.maxHeight.disabled = isProcessing;
    elements.formatSelect.disabled = isProcessing;
    elements.compressBtn.disabled = isProcessing || state.files.length === 0;
}

/**
 * Format file size in human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted file size
 */
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Render the file list
 */
function renderFileList() {
    if (state.files.length === 0) {
        elements.fileList.innerHTML = '<p class="empty-state">No images uploaded yet. Upload images to get started.</p>';
        return;
    }

    let html = '';

    state.files.forEach(fileItem => {
        const fileName = fileItem.originalFile.name;
        const fileSize = formatFileSize(fileItem.originalSize);
        const thumbnailSrc = fileItem.originalURL || '';
        const statusClass = `status-${fileItem.status}`;

        html += `
            <div class="file-item" role="listitem" data-file-id="${fileItem.id}">
                <img 
                    src="${thumbnailSrc}" 
                    alt="Preview of ${fileName}" 
                    class="file-thumbnail"
                    onerror="this.style.display='none'"
                >
                <div class="file-info">
                    <div class="file-name">${fileName}</div>
                    <div class="file-size">Original: ${fileSize}</div>
                    ${fileItem.compressedSize !== null ?
                `<div class="file-size">Compressed: ${formatFileSize(fileItem.compressedSize)}</div>` :
                ''}
                    ${fileItem.percentSaved !== null ?
                `<div class="file-size status-complete">Saved: ${fileItem.percentSaved.toFixed(1)}%</div>` :
                ''}
                    <div class="file-status ${statusClass}">
                        ${fileItem.status === 'pending' ? 'Ready to compress' :
                fileItem.status === 'processing' ? 'Compressing...' :
                    fileItem.status === 'complete' ? 'Complete' :
                        fileItem.status === 'error' ? `Error: ${fileItem.error}` : ''}
                    </div>
                </div>
                <div class="file-actions">
                    ${fileItem.status === 'complete' ?
                `<button class="btn btn-secondary" onclick="downloadSingleFile('${fileItem.id}')">Download</button>` :
                ''}
                </div>
            </div>
        `;
    });

    elements.fileList.innerHTML = html;
}

// Initialize the application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

/**
 * Download all files as ZIP (optional, requires JSZip)
 * Falls back to sequential downloads if JSZip is not available
 */
async function downloadAllAsZip() {
    // Check if JSZip is available
    if (typeof JSZip === 'undefined') {
        console.log('JSZip not available, falling back to sequential downloads');
        downloadAllSequential();
        return;
    }

    const completedFiles = state.files.filter(f => f.status === 'complete');
    const zip = new JSZip();

    // Add all compressed files to the zip
    completedFiles.forEach(fileItem => {
        const filename = generateCompressedFilename(
            fileItem.originalFile.name,
            fileItem.compressedBlob.type
        );
        zip.file(filename, fileItem.compressedBlob);
    });

    // Generate zip file
    const zipBlob = await zip.generateAsync({ type: 'blob' });

    // Create filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
    const zipFilename = `compressed-images-${timestamp}.zip`;

    // Download the zip
    downloadFile(zipBlob, zipFilename);
}
