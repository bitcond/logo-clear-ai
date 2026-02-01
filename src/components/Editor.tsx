import React, { useState, useRef, useEffect } from 'react';
import Toolbar from './Toolbar';
import CanvasEditor from './CanvasEditor';
import { removeBackgroundGemini, upscaleImageGemini } from '../services/geminiService';

interface EditorProps {
  image: string | null;
  onBackToCreator: () => void;
}

const Editor: React.FC<EditorProps> = ({ image, onBackToCreator }) => {
  const [editedImage, setEditedImage] = useState<string | null>(image);
  const [imageHistory, setImageHistory] = useState<string[]>(image ? [image] : []);
  const [historyIndex, setHistoryIndex] = useState<number>(image ? 0 : -1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [tool, setTool] = useState<'select' | 'crop' | 'magicWand' | 'eraser' | 'hand'>('select');
  const [tolerance, setTolerance] = useState(30);
  const [brushSize, setBrushSize] = useState(20);
  const [zoom, setZoom] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // When a new image is passed, update the edited image and history
  useEffect(() => {
    if (image) {
      setEditedImage(image);
      setImageHistory([image]);
      setHistoryIndex(0);
    }
  }, [image]);

  const addToHistory = (newImage: string) => {
    // If we're not at the end of the history, truncate it
    const newHistory = imageHistory.slice(0, historyIndex + 1);
    newHistory.push(newImage);
    
    // Limit history to prevent excessive memory usage
    if (newHistory.length > 20) {
      newHistory.shift(); // Remove oldest entry if we exceed the limit
    }
    
    setImageHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setEditedImage(imageHistory[newIndex]);
      setHistoryIndex(newIndex);
    }
  };

  const canUndo = historyIndex > 0;

  const handleRemoveBackground = async () => {
    if (!editedImage) return;
    
    setIsProcessing(true);
    try {
      // Save current state to history before processing
      addToHistory(editedImage);
      
      // Call the background removal API
      const processedImage = await removeBackgroundGemini(editedImage);
      setEditedImage(processedImage);

      // Save to database
      const saved = localStorage.getItem('logoclear_database');
      const logos = saved ? JSON.parse(saved) : [];
      const newLogo = {
        id: Date.now().toString(),
        imageData: processedImage,
        timestamp: Date.now(),
        name: `Logo_${new Date().toLocaleTimeString()}`
      };
      logos.unshift(newLogo);
      localStorage.setItem('logoclear_database', JSON.stringify(logos.slice(0, 50))); // Keep last 50
      
    } catch (error) {
      console.error('Error removing background:', error);
      alert('Failed to remove background. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpscale = async () => {
    if (!editedImage) return;
    
    setIsProcessing(true);
    try {
      // Save current state to history before processing
      addToHistory(editedImage);
      
      const upscaledImage = await upscaleImageGemini(editedImage);
      setEditedImage(upscaledImage);
    } catch (error) {
      console.error('Error upscaling image:', error);
      alert('Failed to upscale image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!editedImage) return;
    
    // Create a temporary link element
    const link = document.createElement('a');
    link.href = editedImage;
    link.download = 'logo-transparent.png';
    
    // For mobile browsers, we need to append the link to the DOM temporarily
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!editedImage) {
    return (
      <div className="editor-placeholder">
        <p>No image loaded. Please go back to upload an image or generate a logo.</p>
        <button onClick={onBackToCreator}>Back to Logo Creator</button>
      </div>
    );
  }

  return (
    <div className="editor">
      <div className="editor-toolbar">
        <Toolbar 
          tool={tool}
          onToolChange={setTool}
          tolerance={tolerance}
          onToleranceChange={setTolerance}
          brushSize={brushSize}
          onBrushSizeChange={setBrushSize}
          zoom={zoom}
          onZoomChange={setZoom}
          onRemoveBackground={handleRemoveBackground}
          onUpscale={handleUpscale}
          onDownload={handleDownload}
          onUndo={handleUndo}
          canUndo={canUndo}
          isProcessing={isProcessing}
        />
      </div>
      
      <div className="editor-content">
        <CanvasEditor 
          image={editedImage} 
          tool={tool}
          tolerance={tolerance}
          brushSize={brushSize}
          zoom={zoom}
          canvasRef={canvasRef}
          onImageChange={(newImage) => {
            setEditedImage(newImage);
            addToHistory(newImage);
          }}
        />
      </div>
      
      {isProcessing && (
        <div className="processing-overlay">
          <div className="spinner"></div>
          <p>Processing your image...</p>
        </div>
      )}
    </div>
  );
};

export default Editor;