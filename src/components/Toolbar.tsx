import React from 'react';

interface ToolbarProps {
  tool: 'select' | 'crop' | 'magicWand' | 'eraser' | 'hand';
  onToolChange: (tool: 'select' | 'crop' | 'magicWand' | 'eraser' | 'hand') => void;
  tolerance: number;
  onToleranceChange: (value: number) => void;
  brushSize: number;
  onBrushSizeChange: (value: number) => void;
  zoom: number;
  onZoomChange: (value: number) => void;
  onRemoveBackground: () => void;
  onUpscale: () => void;
  onDownload: () => void;
  onUndo: () => void;
  canUndo: boolean;
  isProcessing: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({
  tool,
  onToolChange,
  tolerance,
  onToleranceChange,
  brushSize,
  onBrushSizeChange,
  zoom,
  onZoomChange,
  onRemoveBackground,
  onUpscale,
  onDownload,
  onUndo,
  canUndo,
  isProcessing
}) => {
  return (
    <div className="toolbar">
      <div className="tool-group">
        <h3>Tools</h3>
        <div className="tools">
          <button 
            className={`tool-btn ${tool === 'select' ? 'active' : ''}`}
            onClick={() => onToolChange('select')}
            title="Selection Tool"
            disabled={isProcessing}
          >
            🖱️
          </button>
          <button 
            className={`tool-btn ${tool === 'crop' ? 'active' : ''}`}
            onClick={() => onToolChange('crop')}
            title="Crop Tool"
            disabled={isProcessing}
          >
            ✂️
          </button>
          <button 
            className={`tool-btn ${tool === 'magicWand' ? 'active' : ''}`}
            onClick={() => onToolChange('magicWand')}
            title="Magic Wand"
            disabled={isProcessing}
          >
            ✨
          </button>
          <button 
            className={`tool-btn ${tool === 'eraser' ? 'active' : ''}`}
            onClick={() => onToolChange('eraser')}
            title="Eraser"
            disabled={isProcessing}
          >
            🧽
          </button>
          <button 
            className={`tool-btn ${tool === 'hand' ? 'active' : ''}`}
            onClick={() => onToolChange('hand')}
            title="Pan Tool"
            disabled={isProcessing}
          >
            ✋
          </button>
        </div>
      </div>

      <div className="tool-group">
        <h3>Adjustments</h3>
        <div className="adjustments">
          {tool === 'magicWand' && (
            <div className="slider-control">
              <label htmlFor="tolerance">Tolerance: {tolerance}%</label>
              <input
                id="tolerance"
                type="range"
                min="0"
                max="100"
                value={tolerance}
                onChange={(e) => onToleranceChange(parseInt(e.target.value))}
                disabled={isProcessing}
              />
            </div>
          )}

          {tool === 'eraser' && (
            <div className="slider-control">
              <label htmlFor="brushSize">Brush Size: {brushSize}px</label>
              <input
                id="brushSize"
                type="range"
                min="1"
                max="100"
                value={brushSize}
                onChange={(e) => onBrushSizeChange(parseInt(e.target.value))}
                disabled={isProcessing}
              />
            </div>
          )}

          <div className="slider-control">
            <label htmlFor="zoom">Zoom: {(zoom * 100).toFixed(0)}%</label>
            <input
              id="zoom"
              type="range"
              min="0.1"
              max="3"
              step="0.1"
              value={zoom}
              onChange={(e) => onZoomChange(parseFloat(e.target.value))}
              disabled={isProcessing}
            />
          </div>
        </div>
      </div>

      <div className="tool-group">
        <h3>Actions</h3>
        <div className="actions">
          <button 
            onClick={onUndo}
            disabled={!canUndo || isProcessing}
            className="action-btn undo"
            title="Undo Last Action"
          >
            ↶ Undo
          </button>
          <button 
            onClick={onRemoveBackground}
            disabled={isProcessing}
            className="action-btn bg-remove"
            title="Remove Background (AI)"
          >
            🎨 Remove BG
          </button>
          <button 
            onClick={onUpscale}
            disabled={isProcessing}
            className="action-btn upscale"
            title="Upscale Image (AI)"
          >
            🚀 Upscale 2K
          </button>
          <button 
            onClick={onDownload}
            disabled={isProcessing}
            className="action-btn download"
            title="Download Image"
          >
            💾 Download
          </button>
        </div>
      </div>

      {isProcessing && (
        <div className="processing-indicator">
          <span>⏳ Processing...</span>
        </div>
      )}
    </div>
  );
};

export default Toolbar;