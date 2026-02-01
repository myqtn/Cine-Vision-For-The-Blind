
import React, { useState, useRef } from 'react';
import { MoviePlayer } from './components/MoviePlayer';
import { AppState } from './types';
import JSZip from 'jszip';

const App: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [isCopying, setIsCopying] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const PROJECT_FILES = [
    'index.html',
    'index.tsx',
    'App.tsx',
    'types.ts',
    'metadata.json',
    'services/audio-utils.ts',
    'components/MoviePlayer.tsx'
  ];

  const fetchProjectSource = async () => {
    const filesWithContent = await Promise.all(
      PROJECT_FILES.map(async (path) => {
        try {
          const response = await fetch(path);
          const content = await response.text();
          return { path, content };
        } catch (e) {
          console.error(`Failed to fetch ${path}`, e);
          return { path, content: `// Error loading ${path}` };
        }
      })
    );
    return filesWithContent;
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const files = await fetchProjectSource();
      files.forEach(file => zip.file(file.path, file.content));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cinevision-ai-source.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("ZIP Generation failed", err);
    } finally {
      setIsZipping(false);
    }
  };

  const handleCopyCode = async () => {
    setIsCopying(true);
    try {
      const files = await fetchProjectSource();
      const fullSource = files
        .map(f => `--- START OF FILE ${f.path} ---\n\n${f.content}`)
        .join('\n\n');
      await navigator.clipboard.writeText(fullSource);
      setTimeout(() => setIsCopying(false), 2000);
    } catch (err) {
      console.error("Copy failed", err);
      setIsCopying(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(file));
      setAppState(AppState.PLAYING);
    }
  };

  const reset = () => {
    setVideoFile(null);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setAppState(AppState.IDLE);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      <header className="w-full max-w-6xl flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-amber-400 mb-2">CineVision AI</h1>
          <p className="text-slate-400 text-lg">Real-time Movie Description for the Visually Impaired</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-800 rounded-xl p-1 border border-slate-700 mr-2">
            <button 
              onClick={handleCopyCode}
              disabled={isCopying}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${isCopying ? 'bg-green-500 text-white' : 'hover:bg-slate-700 text-slate-300'}`}
              title="Copy all source code to clipboard"
            >
              {isCopying ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                  Copy Code
                </>
              )}
            </button>
            <button 
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="px-4 py-2 rounded-lg text-xs font-bold hover:bg-slate-700 text-slate-300 transition-all flex items-center gap-2"
              title="Download project as ZIP"
            >
              {isZipping ? (
                <div className="h-4 w-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              )}
              {isZipping ? 'Zipping...' : 'Download ZIP'}
            </button>
          </div>

          {appState === AppState.PLAYING && (
            <button 
              onClick={reset}
              className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl font-semibold transition-all border border-slate-700 flex items-center gap-2"
              aria-label="Upload a new movie"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
              New Movie
            </button>
          )}
        </div>
      </header>

      <main className="w-full max-w-6xl bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 relative min-h-[60vh] flex flex-col">
        {appState === AppState.IDLE && (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-8">
            <div className="w-32 h-32 bg-amber-400/10 rounded-full flex items-center justify-center animate-pulse">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div className="max-w-md">
              <h2 className="text-3xl font-bold mb-4">Start Your Movie Experience</h2>
              <p className="text-slate-400 mb-8 leading-relaxed text-lg">
                Upload a movie file. Our AI will automatically watch the screen and describe the action to you in real-time. You can also ask questions by speaking.
              </p>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-10 py-5 rounded-2xl font-bold text-xl shadow-lg hover:shadow-amber-400/20 transition-all flex items-center gap-3 w-full justify-center"
                aria-label="Upload movie file"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Upload Movie
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="video/*" 
                onChange={handleFileChange}
              />
            </div>
          </div>
        )}

        {appState === AppState.PLAYING && videoUrl && (
          <MoviePlayer videoUrl={videoUrl} />
        )}
      </main>

      <footer className="mt-8 text-slate-500 text-sm text-center max-w-2xl px-4">
        <p>Tip: Ensure your microphone is enabled so you can ask the AI about specific details in the movie. This app uses Gemini 2.5 Native Audio for ultra-low latency scene description.</p>
      </footer>
    </div>
  );
};

export default App;
