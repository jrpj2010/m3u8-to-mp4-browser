import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ConversionStatus, LogEntry } from '../types';
import { Terminal } from './Terminal';

export const Converter: React.FC = () => {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<ConversionStatus>(ConversionStatus.IDLE);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showTerminal, setShowTerminal] = useState(false);
  
  const ffmpegRef = useRef<any>(null);

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    setLogs((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(7),
        type,
        message,
        timestamp: Date.now(),
      },
    ]);
  }, []);

  const loadFFmpeg = async () => {
    if (ffmpegRef.current) return ffmpegRef.current;

    // Wait for scripts to load if they haven't yet
    if (!window.FFmpeg || !window.FFmpegUtil) {
       addLog('FFmpegライブラリをロード中...', 'info');
       await new Promise(resolve => setTimeout(resolve, 1000));
       if (!window.FFmpeg || !window.FFmpegUtil) {
         throw new Error("FFmpegライブラリの読み込みに失敗しました。ページをリロードしてください。");
       }
    }

    const { FFmpeg } = window.FFmpeg;
    const { toBlobURL } = window.FFmpegUtil;

    const ffmpeg = new FFmpeg();
    ffmpegRef.current = ffmpeg;

    ffmpeg.on('log', ({ message }: { message: string }) => {
      // ログが多すぎる場合があるので、必要なものだけ表示しても良いが、デバッグのためすべて表示
      addLog(message, 'info');
    });

    ffmpeg.on('progress', ({ progress }: { progress: number }) => {
        const percentage = Math.min(Math.round(progress * 100), 100);
        if (percentage > 0) setProgress(percentage);
    });

    // 0.12.6のコアを使用（シングルスレッドで動作しやすいバージョン）
    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
    
    try {
      addLog('変換エンジンを起動中...', 'info');
      
      // クロスオリジンエラーを回避するため、JSとWASMをBlobとして読み込む
      const coreURL = await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript');
      const wasmURL = await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm');
      
      await ffmpeg.load({
        coreURL: coreURL,
        wasmURL: wasmURL,
      });
      
      addLog('エンジン準備完了', 'success');
      return ffmpeg;
    } catch (error: any) {
      addLog('エンジンの起動に失敗しました', 'error');
      console.error(error);
      throw new Error(`FFmpeg Core Load Error: ${error.message}`);
    }
  };

  const handleConvert = async () => {
    if (!url) return;
    
    // Reset state
    setVideoSrc(null);
    setErrorMsg(null);
    setLogs([]);
    setProgress(0);
    setShowTerminal(true);

    try {
      setStatus(ConversionStatus.LOADING_CORE);
      // FFmpegロード
      const ffmpeg = await loadFFmpeg();

      setStatus(ConversionStatus.DOWNLOADING);
      addLog(`${url} からデータを取得中...`);
      
      const { fetchFile } = window.FFmpegUtil;

      try {
        const fileData = await fetchFile(url);
        await ffmpeg.writeFile('input.m3u8', fileData);
      } catch (fetchErr) {
        throw new Error("動画ファイルの取得に失敗しました。CORS（オリジン間リソース共有）制限により、このサーバーからのダウンロードがブロックされています。");
      }

      setStatus(ConversionStatus.CONVERTING);
      addLog('変換プロセスを開始します...', 'success');
      addLog('実行コマンド: ffmpeg -i input.m3u8 -c copy -bsf:a aac_adtstoasc output.mp4');

      // Execute FFmpeg command
      await ffmpeg.exec(['-i', 'input.m3u8', '-c', 'copy', '-bsf:a', 'aac_adtstoasc', 'output.mp4']);

      addLog('変換完了。ファイルを作成中...', 'success');
      
      const data = await ffmpeg.readFile('output.mp4');
      const blob = new Blob([data], { type: 'video/mp4' });
      const videoUrl = URL.createObjectURL(blob);
      
      setVideoSrc(videoUrl);
      setStatus(ConversionStatus.COMPLETED);
      addLog('ダウンロード準備完了！', 'success');

      // Cleanup FS
      await ffmpeg.deleteFile('input.m3u8');
      await ffmpeg.deleteFile('output.mp4');

    } catch (error: any) {
      console.error(error);
      setStatus(ConversionStatus.ERROR);
      setErrorMsg(error.message || "予期せぬエラーが発生しました。");
      addLog(`エラー: ${error.message}`, 'error');
    }
  };

  const isLoading = status === ConversionStatus.LOADING_CORE || status === ConversionStatus.DOWNLOADING || status === ConversionStatus.CONVERTING;

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      
      {/* Input Section */}
      <div className="bg-slate-900/50 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-xl">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-grow relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i className="fas fa-link text-slate-500"></i>
            </div>
            <input
              type="text"
              className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-white placeholder-slate-500 transition-all"
              placeholder="https://example.com/playlist.m3u8"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <button
            onClick={handleConvert}
            disabled={!url || isLoading}
            className={`
              px-8 py-3 rounded-xl font-bold text-white transition-all transform active:scale-95 shadow-lg flex items-center justify-center gap-2 min-w-[160px]
              ${!url || isLoading 
                ? 'bg-slate-700 cursor-not-allowed text-slate-400' 
                : 'bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 hover:shadow-brand-500/25'
              }
            `}
          >
            {isLoading ? (
              <>
                <i className="fas fa-circle-notch fa-spin"></i>
                <span>処理中</span>
              </>
            ) : (
              <>
                <i className="fas fa-bolt"></i>
                <span>変換する</span>
              </>
            )}
          </button>
        </div>

        {/* Status Indicators */}
        {status !== ConversionStatus.IDLE && (
           <div className="mt-6">
              <div className="flex justify-between text-sm mb-2 text-slate-300 font-medium">
                <span>
                   {status === ConversionStatus.LOADING_CORE && "エンジン起動中..."}
                   {status === ConversionStatus.DOWNLOADING && "動画データをダウンロード中..."}
                   {status === ConversionStatus.CONVERTING && "MP4へ変換中..."}
                   {status === ConversionStatus.COMPLETED && "完了！"}
                   {status === ConversionStatus.ERROR && "失敗"}
                </span>
                {progress > 0 && status === ConversionStatus.CONVERTING && (
                  <span>{progress}% (推定)</span>
                )}
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${status === ConversionStatus.ERROR ? 'bg-red-500' : 'bg-brand-500'}`}
                  style={{ width: status === ConversionStatus.COMPLETED ? '100%' : status === ConversionStatus.LOADING_CORE ? '10%' : status === ConversionStatus.DOWNLOADING ? '30%' : `${Math.max(30, progress)}%` }}
                >
                  {isLoading && (
                     <div className="animate-[shimmer_2s_infinite] h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full"></div>
                  )}
                </div>
              </div>
           </div>
        )}

        {/* Error Message */}
        {errorMsg && (
          <div className="mt-4 p-4 bg-red-900/20 border border-red-900/50 rounded-lg text-red-200 text-sm flex items-start gap-3">
            <i className="fas fa-exclamation-circle mt-0.5 text-red-400"></i>
            <div>
              <p className="font-bold">変換に失敗しました</p>
              <p>{errorMsg}</p>
              {errorMsg.includes('CORS') && (
                <p className="mt-2 text-xs text-red-300 opacity-80">
                  ヒント: 多くの動画サーバーは、セキュリティ上の理由（CORS）で外部サイトからの直接アクセスを禁止しています。CORS対応のプロキシを使用するか、アクセス許可設定を確認してください。
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Success / Download Section */}
      {status === ConversionStatus.COMPLETED && videoSrc && (
        <div className="mt-8 p-1 bg-gradient-to-r from-brand-400 to-green-400 rounded-2xl animate-in fade-in zoom-in duration-500">
            <div className="bg-slate-900 rounded-xl p-6 md:p-8 text-center">
                <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-check text-2xl"></i>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">変換成功！</h2>
                <p className="text-slate-400 mb-6">MP4ファイルの準備ができました。</p>
                
                <div className="flex flex-col md:flex-row justify-center gap-4">
                    <a 
                        href={videoSrc} 
                        download={`video_${Date.now()}.mp4`}
                        className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold transition-colors flex items-center justify-center gap-2 shadow-lg shadow-green-900/20"
                    >
                        <i className="fas fa-download"></i>
                        ダウンロード
                    </a>
                    <button 
                         onClick={() => {
                             setStatus(ConversionStatus.IDLE);
                             setUrl('');
                             setLogs([]);
                             setShowTerminal(false);
                         }}
                         className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-bold transition-colors"
                    >
                        他の動画を変換
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Terminal Toggle */}
      <div className="mt-6 flex justify-end">
          <button 
            onClick={() => setShowTerminal(!showTerminal)}
            className="text-xs text-slate-500 hover:text-brand-400 transition-colors flex items-center gap-1"
          >
              <i className="fas fa-terminal"></i>
              {showTerminal ? 'ログを隠す' : 'ログを表示'}
          </button>
      </div>

      <Terminal logs={logs} isOpen={showTerminal} />
    </div>
  );
};