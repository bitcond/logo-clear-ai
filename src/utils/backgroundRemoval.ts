/**
 * Client-side background removal using Canvas API
 * This provides basic background removal functionality when AI API doesn't return modified images
 */

export const removeBackgroundClientSide = (imageData: string, threshold: number = 180): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        console.error('Could not get canvas context');
        resolve(imageData); // Return original if context fails
        return;
      }
      
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw the image on the canvas
      ctx.drawImage(img, 0, 0);
      
      // Get image data
      const imageDataObj = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageDataObj.data;
      
      // Improved background removal algorithm
      // This detects pixels that are likely background based on color similarity
      // and makes them transparent
      
      // We'll use a more sophisticated approach considering RGB values separately
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // Calculate brightness (simple average)
        const brightness = (r + g + b) / 3;
        
        // Check if pixel is bright AND relatively neutral (similar RGB values)
        // This catches white, light gray, and other neutral backgrounds
        const colorDifference = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
        
        // If pixel is bright and relatively neutral in color, make it transparent
        if (brightness > threshold && colorDifference < 40) {
          data[i + 3] = 0; // Set alpha to 0 (transparent)
        }
      }
      
      // Put the modified image data back
      ctx.putImageData(imageDataObj, 0, 0);
      
      // Convert canvas to data URL
      const result = canvas.toDataURL('image/png');
      resolve(result);
    };
    
    img.onerror = () => {
      console.error('Failed to load image for background removal');
      resolve(imageData); // Return original on error
    };
    
    img.src = imageData;
  });
};

export const removeGreenScreen = (imageData: string, tolerance: number = 50): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        console.error('Could not get canvas context');
        resolve(imageData);
        return;
      }
      
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw the image on the canvas
      ctx.drawImage(img, 0, 0);
      
      // Get image data
      const imageDataObj = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageDataObj.data;
      
      // Define green screen color (RGB values for typical green screen)
      const greenTarget = { r: 0, g: 255, b: 0 }; // Pure green
      
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // Calculate color distance from target green
        const distance = Math.sqrt(
          Math.pow(r - greenTarget.r, 2) +
          Math.pow(g - greenTarget.g, 2) +
          Math.pow(b - greenTarget.b, 2)
        );
        
        // If color is close to green (within tolerance), make it transparent
        if (distance < tolerance) {
          data[i + 3] = 0; // Set alpha to 0 (transparent)
        }
      }
      
      // Put the modified image data back
      ctx.putImageData(imageDataObj, 0, 0);
      
      // Convert canvas to data URL
      const result = canvas.toDataURL('image/png');
      resolve(result);
    };
    
    img.onerror = () => {
      console.error('Failed to load image for green screen removal');
      resolve(imageData);
    };
    
    img.src = imageData;
  });
};

// Enhanced background removal that combines multiple strategies
export const removeBackgroundAdvanced = (imageData: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        console.error('Could not get canvas context');
        resolve(imageData);
        return;
      }
      
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw the image on the canvas
      ctx.drawImage(img, 0, 0);
      
      // Get image data
      const imageDataObj = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageDataObj.data;
      
      // Strategy 1: Check corner pixels to determine background color
      // Get corner pixel indices
      const topLeftIdx = 0;
      const topRightIdx = (imageDataObj.width - 1) * 4;
      const bottomLeftIdx = (imageDataObj.width * (imageDataObj.height - 1)) * 4;
      const bottomRightIdx = (imageDataObj.width * imageDataObj.height - 1) * 4;
      
      // Average the corner colors to get background color
      const avgR = Math.floor((data[topLeftIdx] + data[topRightIdx] + data[bottomLeftIdx] + data[bottomRightIdx]) / 4);
      const avgG = Math.floor((data[topLeftIdx + 1] + data[topRightIdx + 1] + data[bottomLeftIdx + 1] + data[bottomRightIdx + 1]) / 4);
      const avgB = Math.floor((data[topLeftIdx + 2] + data[topRightIdx + 2] + data[bottomLeftIdx + 2] + data[bottomRightIdx + 2]) / 4);
      
      // Tolerance for color matching
      const colorTolerance = 50;
      
      // Process each pixel
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // Check if this pixel matches the background color
        const colorDiff = Math.sqrt(
          Math.pow(r - avgR, 2) +
          Math.pow(g - avgG, 2) +
          Math.pow(b - avgB, 2)
        );
        
        // Also check if the pixel is bright and neutral (potential white/light gray bg)
        const brightness = (r + g + b) / 3;
        const colorDifference = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
        
        // If pixel matches corner color OR is bright and neutral, make it transparent
        if (colorDiff < colorTolerance || (brightness > 200 && colorDifference < 30)) {
          data[i + 3] = 0; // Set alpha to 0 (transparent)
        }
      }
      
      // Put the modified image data back
      ctx.putImageData(imageDataObj, 0, 0);
      
      // Convert canvas to data URL
      const result = canvas.toDataURL('image/png');
      console.log("Background removal completed, result length:", result.length);
      resolve(result);
    };
    
    img.onerror = (err) => {
      console.error('Failed to load image for advanced background removal', err);
      resolve(imageData);
    };
    
    img.src = imageData;
  });
};