import React, { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import Editor from './components/Editor';
import LogoCreator from './components/LogoCreator';
import LogoDatabase from './components/LogoDatabase';
import './App.css';

const App: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editingMode, setEditingMode] = useState<'editor' | 'creator'>('creator');
  const [generatedLogos, setGeneratedLogos] = useState<string[]>([]);

  const handleImageUpload = (imageData: string) => {
    setSelectedImage(imageData);
    setEditingMode('editor');
  };

  const handleLogoGenerated = (logoData: string[]) => {
    setGeneratedLogos(logoData);
    setEditingMode('editor');
  };

  const handleBackToCreator = () => {
    setEditingMode('creator');
    setSelectedImage(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>LogoClear AI</h1>
        <div className="mode-toggle">
          <button 
            className={editingMode === 'creator' ? 'active' : ''}
            onClick={() => setEditingMode('creator')}
          >
            Logo Creator
          </button>
          <button 
            className={editingMode === 'editor' ? 'active' : ''}
            onClick={() => setEditingMode('editor')}
          >
            Background Remover
          </button>
        </div>
      </header>

      <main className="app-main">
        {editingMode === 'creator' ? (
          <>
            <LogoCreator onLogoGenerated={handleLogoGenerated} />
            <LogoDatabase />
          </>
        ) : (
          <Editor 
            image={selectedImage || (generatedLogos.length > 0 ? generatedLogos[0] : null)} 
            onBackToCreator={handleBackToCreator}
          />
        )}
        
        {!selectedImage && generatedLogos.length === 0 && editingMode === 'editor' && (
          <>
            <ImageUploader onImageUpload={handleImageUpload} />
            <LogoDatabase />
          </>
        )}
      </main>
    </div>
  );
};

export default App;