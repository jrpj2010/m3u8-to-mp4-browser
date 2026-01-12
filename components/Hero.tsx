import React from 'react';

export const Hero: React.FC = () => {
  return (
    <div className="text-center mb-10">
      <div className="inline-flex items-center justify-center p-2 bg-brand-900/50 rounded-full mb-4 border border-brand-700/50 backdrop-blur-sm">
        <span className="px-3 py-1 text-xs font-semibold text-brand-300 uppercase tracking-wide">
          クライアントサイド処理
        </span>
      </div>
      <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
        HLS to MP4 <span className="text-brand-400">変換ツール</span>
      </h1>
      <p className="text-lg text-slate-400 max-w-2xl mx-auto">
        <code className="bg-slate-800 px-2 py-0.5 rounded text-brand-300">.m3u8</code> ストリーミング動画を、ブラウザ上で直接 <code className="bg-slate-800 px-2 py-0.5 rounded text-brand-300">.mp4</code> ファイルに変換・ダウンロードできます。サーバーへのアップロードは不要です。
      </p>
    </div>
  );
};