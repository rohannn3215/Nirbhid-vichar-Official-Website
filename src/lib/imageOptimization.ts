/**
 * Image optimization & compression utility for Nirbhid Vichar.
 *
 * Ensures images uploaded from mobile devices (including high-resolution
 * 12MP-48MP camera photos and iOS HEIC files) are automatically resized,
 * converted to universal JPEG, and compressed to a web-optimized size (~150KB-350KB)
 * before uploading to Supabase Storage.
 *
 * This eliminates:
 * 1. Mobile upload timeouts / network failures.
 * 2. Supabase Storage payload size limit errors (413 Payload Too Large).
 * 3. Supabase Storage 415 Invalid MIME Type errors on HEIC/HEIF files.
 * 4. Sluggish page load times for readers on mobile networks.
 */

export interface ProcessedImage {
  blob: Blob;
  filename: string;
  contentType: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
}

/**
 * Compresses and resizes an image file client-side.
 * Falls back safely to the original file if canvas processing is unavailable.
 */
export async function processAndCompressImage(
  file: File,
  maxDimension = 1920,
  quality = 0.85
): Promise<ProcessedImage> {
  const originalSize = file.size;

  // Generate safe sanitized filename base
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  const safeBaseName = `article-${Date.now()}-${randomSuffix}.jpg`;

  // Check if browser has Canvas & URL.createObjectURL support
  if (typeof window === 'undefined' || !window.HTMLCanvasElement || !window.URL?.createObjectURL) {
    return {
      blob: file,
      filename: safeBaseName,
      contentType: file.type || 'image/jpeg',
      originalSize,
      compressedSize: originalSize,
      width: 0,
      height: 0,
    };
  }

  return new Promise((resolve) => {
    let objectUrl = '';
    try {
      objectUrl = URL.createObjectURL(file);
    } catch {
      resolve({
        blob: file,
        filename: safeBaseName,
        contentType: file.type || 'image/jpeg',
        originalSize,
        compressedSize: originalSize,
        width: 0,
        height: 0,
      });
      return;
    }

    const img = new Image();

    // Timeout safety fallback (5 seconds)
    const timeoutTimer = setTimeout(() => {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore
      }
      resolve({
        blob: file,
        filename: safeBaseName,
        contentType: file.type || 'image/jpeg',
        originalSize,
        compressedSize: originalSize,
        width: 0,
        height: 0,
      });
    }, 5000);

    img.onload = () => {
      clearTimeout(timeoutTimer);
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore
      }

      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (!width || !height || width <= 0 || height <= 0) {
          resolve({
            blob: file,
            filename: safeBaseName,
            contentType: file.type || 'image/jpeg',
            originalSize,
            compressedSize: originalSize,
            width: 0,
            height: 0,
          });
          return;
        }

        // Calculate scaled dimensions while preserving aspect ratio
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          resolve({
            blob: file,
            filename: safeBaseName,
            contentType: file.type || 'image/jpeg',
            originalSize,
            compressedSize: originalSize,
            width,
            height,
          });
          return;
        }

        // Smooth image rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to web-optimized JPEG
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve({
                blob,
                filename: safeBaseName,
                contentType: 'image/jpeg',
                originalSize,
                compressedSize: blob.size,
                width,
                height,
              });
            } else {
              resolve({
                blob: file,
                filename: safeBaseName,
                contentType: file.type || 'image/jpeg',
                originalSize,
                compressedSize: originalSize,
                width,
                height,
              });
            }
          },
          'image/jpeg',
          quality
        );
      } catch {
        resolve({
          blob: file,
          filename: safeBaseName,
          contentType: file.type || 'image/jpeg',
          originalSize,
          compressedSize: originalSize,
          width: 0,
          height: 0,
        });
      }
    };

    img.onerror = () => {
      clearTimeout(timeoutTimer);
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore
      }
      resolve({
        blob: file,
        filename: safeBaseName,
        contentType: file.type || 'image/jpeg',
        originalSize,
        compressedSize: originalSize,
        width: 0,
        height: 0,
      });
    };

    img.src = objectUrl;
  });
}
