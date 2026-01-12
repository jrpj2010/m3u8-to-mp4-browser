export enum ConversionStatus {
  IDLE = 'IDLE',
  LOADING_CORE = 'LOADING_CORE',
  DOWNLOADING = 'DOWNLOADING',
  CONVERTING = 'CONVERTING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export interface LogEntry {
  id: string;
  type: 'info' | 'error' | 'success';
  message: string;
  timestamp: number;
}

// Augment window with FFmpeg globals from UMD scripts
declare global {
  interface Window {
    FFmpeg: {
      FFmpeg: new () => any;
    };
    FFmpegUtil: {
      fetchFile: (url: string | File | Blob) => Promise<Uint8Array>;
      toBlobURL: (url: string, mimeType: string) => Promise<string>;
    };
  }
}