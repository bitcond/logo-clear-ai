interface ImportMetaEnv {
  readonly REACT_APP_GEMINI_API_KEY: string;
  // Add other environment variables here as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}