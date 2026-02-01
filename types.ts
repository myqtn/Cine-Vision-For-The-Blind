
export enum AppState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  PLAYING = 'PLAYING',
  ERROR = 'ERROR'
}

export interface TranscriptionMessage {
  text: string;
  sender: 'user' | 'ai';
  timestamp: number;
}
