import React, { useState, useEffect } from 'react';

export interface StoredLogo {
  id: string;
  imageData: string;
  timestamp: number;
  name: string;
}

const LogoDatabase: React.FC = () => {
  const [logos, setLogos] = useState<StoredLogo[]>([]);

  useEffect(() => {
    // Load logos from localStorage on mount
    const saved = localStorage.getItem('logoclear_database');
    if (saved) {
      try {
        setLogos(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse logo database', e);
      }
    }
  }, []);

  const deleteLogo = (id: string) => {
    const updated = logos.filter(l => l.id !== id);
    setLogos(updated);
    localStorage.setItem('logoclear_database', JSON.stringify(updated));
  };

  const downloadLogo = (logo: StoredLogo) => {
    const link = document.createElement('a');
    link.href = logo.imageData;
    link.download = `${logo.name || 'logo'}.png`;
    link.click();
  };

  if (logos.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500 border-2 border-dashed border-gray-700 rounded-xl mt-8">
        <p>No logos saved yet. They'll appear here automatically after background removal.</p>
      </div>
    );
  }

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">
        <span>📂</span> Saved Logos
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {logos.map((logo) => (
          <div key={logo.id} className="group relative bg-[#1a1a2e] border border-gray-800 rounded-xl overflow-hidden hover:border-blue-500 transition-all">
            <div className="aspect-square p-4 flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/checkerboard.png')]">
              <img src={logo.imageData} alt={logo.name} className="max-w-full max-h-full object-contain drop-shadow-lg" />
            </div>
            <div className="p-3 bg-black/40 backdrop-blur-sm flex justify-between items-center">
              <span className="text-xs text-gray-400 truncate max-w-[100px]">
                {new Date(logo.timestamp).toLocaleDateString()}
              </span>
              <div className="flex gap-2">
                <button 
                  onClick={() => downloadLogo(logo)}
                  className="p-1.5 hover:bg-blue-500 rounded text-white transition-colors"
                  title="Download"
                >
                  📥
                </button>
                <button 
                  onClick={() => deleteLogo(logo.id)}
                  className="p-1.5 hover:bg-red-500 rounded text-white transition-colors"
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LogoDatabase;
