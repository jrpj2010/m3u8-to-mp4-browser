import React from 'react';
import { Hero } from './components/Hero';
import { Converter } from './components/Converter';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-white selection:bg-brand-500/30 selection:text-brand-200">
      
      {/* Background Decor */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-3xl opacity-20"></div>
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <header className="py-6 px-6 border-b border-slate-800/50 bg-slate-950/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-tr from-brand-500 to-purple-500 rounded-lg flex items-center justify-center shadow-lg shadow-brand-500/20">
                <i className="fas fa-play text-white text-xs"></i>
              </div>
              <span className="font-bold text-xl tracking-tight">StreamForge</span>
            </div>
            <a 
              href="https://github.com/ffmpegwasm/ffmpeg.wasm" 
              target="_blank" 
              rel="noreferrer"
              className="text-slate-400 hover:text-white transition-colors"
            >
              <i className="fab fa-github text-xl"></i>
            </a>
          </div>
        </header>

        <main className="flex-grow flex flex-col items-center pt-16 pb-12">
           <Hero />
           <Converter />
        </main>

        <footer className="py-8 border-t border-slate-800/50 bg-slate-950">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="text-slate-500 text-sm mb-2">
              Powered by <a href="https://ffmpegwasm.netlify.app/" className="text-brand-400 hover:underline">FFmpeg.wasm</a>. 
              Conversion happens locally in your browser.
            </p>
            <p className="text-slate-600 text-xs">
              Note: This tool requires the source server to allow CORS (Cross-Origin Resource Sharing).
              Some protected streams may not work.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;