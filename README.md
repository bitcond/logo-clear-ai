# LogoClear AI

A powerful logo editing application that uses Google's Gemini 3.0 Flash AI for AI-powered background removal, upscaling, and logo creation.

## Features

- ✅ Background removal that creates transparent instead of green backgrounds
- ✅ Upscaling that maintains original image quality without changing content
- ✅ Proper mobile download functionality
- ✅ Text quality preservation during processing
- ✅ Manual editing tools (crop, magic wand, eraser)
- ✅ Logo creation from business details and inspiration images

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file with your Gemini API key:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

3. Start the development server:
```bash
npm start
```

## Architecture

The application follows a modular architecture with:
- React/TypeScript frontend
- Canvas API for image processing
- Gemini API integration for AI features
- Responsive design for mobile compatibility

## Components

- `ImageUploader`: Handles image uploads with validation
- `Editor`: Provides editing tools (crop, magic wand, eraser)
- `LogoCreator`: Creates logos from business details
- `CanvasEditor`: Canvas-based image manipulation
- `Toolbar`: Editing tools interface
- `DownloadButton`: Mobile-optimized download functionality