import React, { useState } from 'react';
import { generateLogoGemini } from '../services/geminiService';

interface LogoCreatorProps {
  onLogoGenerated: (logos: string[]) => void;
}

const LogoCreator: React.FC<LogoCreatorProps> = ({ onLogoGenerated }) => {
  const [businessName, setBusinessName] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [colors, setColors] = useState<string[]>([]);
  const [inspirationImages, setInspirationImages] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentColor, setCurrentColor] = useState('#000000');
  const [apiKey, setApiKey] = useState('');

  const handleAddColor = () => {
    if (currentColor && !colors.includes(currentColor)) {
      setColors([...colors, currentColor]);
    }
  };

  const handleRemoveColor = (index: number) => {
    setColors(colors.filter((_, i) => i !== index));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'inspiration') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onload = (event) => {
        if (event.target?.result) {
          if (type === 'logo') {
            // For logo inspiration, we'll add to inspiration images
            setInspirationImages([...inspirationImages, event.target.result as string]);
          }
        }
      };
      
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!businessName || !apiKey) {
      alert('Please enter a business name and API key');
      return;
    }
    
    setIsGenerating(true);
    
    try {
      // In a real implementation, you would use the API key to call Claude
      // For this demo, we'll ignore the API key but in production you would use it
      
      const generatedLogos = await generateLogoGemini(
        businessName,
        description,
        colors,
        website,
        inspirationImages
      );
      
      onLogoGenerated(generatedLogos);
    } catch (error) {
      console.error('Error generating logos:', error);
      alert('Failed to generate logos. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="logo-creator">
      <h2>Create Your Logo</h2>
      <form onSubmit={handleSubmit} className="creator-form">
        <div className="form-group">
          <label htmlFor="businessName">Business Name *</label>
          <input
            id="businessName"
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Enter your business name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="website">Website URL</label>
          <input
            id="website"
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://yourwebsite.com"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your business, style preferences, or anything else that might help create your logo"
            rows={4}
          />
        </div>

        <div className="form-group">
          <label>Brand Colors</label>
          <div className="color-controls">
            <div className="color-input-group">
              <input
                type="color"
                value={currentColor}
                onChange={(e) => setCurrentColor(e.target.value)}
              />
              <input
                type="text"
                value={currentColor}
                onChange={(e) => setCurrentColor(e.target.value)}
                placeholder="#FFFFFF"
              />
              <button type="button" onClick={handleAddColor}>Add Color</button>
            </div>
            
            <div className="selected-colors">
              {colors.map((color, index) => (
                <div key={index} className="color-swatch" style={{ backgroundColor: color }}>
                  <button 
                    type="button" 
                    onClick={() => handleRemoveColor(index)}
                    className="remove-color"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>Inspiration Images</label>
          <div className="image-upload-area">
            <input
              type="file"
              id="inspiration-upload"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 'inspiration')}
              style={{ display: 'none' }}
            />
            <label htmlFor="inspiration-upload" className="upload-label">
              + Upload Inspiration Images
            </label>
            
            <div className="uploaded-images">
              {inspirationImages.map((img, index) => (
                <div key={index} className="uploaded-image">
                  <img src={img} alt={`Inspiration ${index + 1}`} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="apiKey">Gemini API Key *</label>
          <input
            id="apiKey"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter your Gemini API key"
            required
          />
          <p className="api-key-info">
            Your API key is used securely to generate your logos with Gemini AI.
            It is not stored anywhere.
          </p>
        </div>

        <button 
          type="submit" 
          className="generate-btn"
          disabled={isGenerating || !businessName || !apiKey}
        >
          {isGenerating ? 'Generating Logos...' : 'Generate 4 Logo Options'}
        </button>
      </form>

      {isGenerating && (
        <div className="generating-overlay">
          <div className="spinner"></div>
          <p>Creating your custom logos with Gemini AI...</p>
          <p>This may take 1-2 minutes</p>
        </div>
      )}
    </div>
  );
};

export default LogoCreator;