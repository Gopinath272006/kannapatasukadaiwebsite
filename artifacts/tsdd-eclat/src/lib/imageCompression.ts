/**
 * Compresses an image file and converts it to a Base64 string.
 * This is crucial for storing images in Firestore to stay under the 1MB document limit.
 *
 * @param file The image file to compress
 * @param maxWidth The maximum width of the image (default 800)
 * @param maxHeight The maximum height of the image (default 800)
 * @param quality The compression quality from 0 to 1 (default 0.7)
 * @returns A Promise resolving to the compressed Base64 string
 */
export function compressImageToBase64(
  file: File,
  maxWidth = 800,
  maxHeight = 800,
  quality = 0.7
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions while maintaining aspect ratio
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Failed to get canvas context"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // Convert to WebP for better compression, fallback to JPEG
        const mimeType = file.type === "image/png" ? "image/png" : "image/webp";
        const base64Data = canvas.toDataURL(mimeType, quality);
        
        resolve(base64Data);
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
}
