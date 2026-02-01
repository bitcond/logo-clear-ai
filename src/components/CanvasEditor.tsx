import React, { useEffect, useRef, useState } from 'react';

interface CanvasEditorProps {
  image: string;
  tool: 'select' | 'crop' | 'magicWand' | 'eraser' | 'hand';
  tolerance: number;
  brushSize: number;
  zoom: number;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onImageChange: (image: string) => void;
}

const CanvasEditor: React.FC<CanvasEditorProps> = ({
  image,
  tool,
  tolerance,
  brushSize,
  zoom,
  canvasRef,
  onImageChange
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cropStart, setCropStart] = useState<{ x: number; y: number } | null>(null);
  const [cropEnd, setCropEnd] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (image && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      img.src = image;
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
      };
    }
  }, [image, canvasRef]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && tool === 'hand') {
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        setPosition(prev => ({
          x: prev.x + dx,
          y: prev.y + dy
        }));
        setDragStart({ x: e.clientX, y: e.clientY });
      }
    };

    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
      }
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart, tool]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (tool === 'hand') {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
    } else if (tool === 'crop') {
      setCropStart({ x, y });
      setCropEnd(null);
    } else if (tool === 'magicWand' || tool === 'eraser') {
      // Handle magic wand or eraser tool interaction
      performPixelOperation(x, y);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !cropStart) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (tool === 'crop' && cropStart) {
      setCropEnd({ x, y });
    }
  };

  const handleMouseUp = () => {
    if (tool === 'crop' && cropStart && cropEnd) {
      // Apply crop operation
      applyCrop();
    }
  };

  const performPixelOperation = (x: number, y: number) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Get image data at the clicked position
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixelIndex = Math.floor(y) * canvas.width + Math.floor(x);
    
    if (tool === 'magicWand') {
      // Perform magic wand operation (simplified)
      performMagicWand(imageData, x, y, tolerance);
    } else if (tool === 'eraser') {
      // Perform eraser operation
      performEraser(imageData, x, y, brushSize);
    }

    // Put the modified image data back
    ctx.putImageData(imageData, 0, 0);

    // Convert canvas to data URL and notify parent
    const newDataUrl = canvas.toDataURL('image/png');
    onImageChange(newDataUrl);
  };

  const performMagicWand = (imageData: ImageData, startX: number, startY: number, tolerance: number) => {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    
    // Get the color at the starting point
    const startIndex = Math.floor(startY) * width + Math.floor(startX);
    const startR = data[startIndex * 4];
    const startG = data[startIndex * 4 + 1];
    const startB = data[startIndex * 4 + 2];
    const startA = data[startIndex * 4 + 3];

    // Simple flood fill algorithm for demonstration
    // In a real implementation, this would be more sophisticated
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];

        // Calculate color difference
        const dr = Math.abs(r - startR);
        const dg = Math.abs(g - startG);
        const db = Math.abs(b - startB);
        const da = Math.abs(a - startA);

        // If color is similar enough, make it transparent
        if (dr <= tolerance && dg <= tolerance && db <= tolerance && da <= tolerance) {
          data[idx + 3] = 0; // Set alpha to 0 (transparent)
        }
      }
    }
  };

  const performEraser = (imageData: ImageData, centerX: number, centerY: number, radius: number) => {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;

    const radiusSq = radius * radius;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const dx = x - centerX;
        const dy = y - centerY;
        const distSq = dx * dx + dy * dy;

        if (distSq <= radiusSq) {
          const idx = (y * width + x) * 4;
          data[idx + 3] = 0; // Set alpha to 0 (transparent)
        }
      }
    }
  };

  const applyCrop = () => {
    if (!canvasRef.current || !cropStart || !cropEnd) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Calculate crop coordinates
    const x = Math.min(cropStart.x, cropEnd.x);
    const y = Math.min(cropStart.y, cropEnd.y);
    const width = Math.abs(cropEnd.x - cropStart.x);
    const height = Math.abs(cropEnd.y - cropStart.y);

    // Create a new canvas for the cropped image
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempCtx = tempCanvas.getContext('2d');

    if (tempCtx) {
      // Draw the cropped portion
      tempCtx.drawImage(
        canvas,
        x, y, width, height,
        0, 0, width, height
      );

      // Convert to data URL and notify parent
      const croppedImage = tempCanvas.toDataURL('image/png');
      onImageChange(croppedImage);

      // Reset crop state
      setCropStart(null);
      setCropEnd(null);
    }
  };

  return (
    <div 
      ref={containerRef}
      className="canvas-container"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      style={{ cursor: tool === 'hand' ? 'grab' : tool === 'crop' ? 'crosshair' : 'default' }}
    >
      <div 
        className="canvas-wrapper"
        style={{
          transform: `scale(${zoom}) translate(${position.x}px, ${position.y}px)`,
          transformOrigin: 'top left'
        }}
      >
        <canvas
          ref={canvasRef}
          className="editor-canvas"
        />
      </div>
      
      {/* Crop overlay */}
      {tool === 'crop' && cropStart && cropEnd && (
        <div
          className="crop-overlay"
          style={{
            position: 'absolute',
            left: Math.min(cropStart.x, cropEnd.x),
            top: Math.min(cropStart.y, cropEnd.y),
            width: Math.abs(cropEnd.x - cropStart.x),
            height: Math.abs(cropEnd.y - cropStart.y),
            border: '2px dashed #007bff',
            pointerEvents: 'none'
          }}
        />
      )}
    </div>
  );
};

export default CanvasEditor;