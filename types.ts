export enum AppStatus {
  IDLE = 'IDLE',
  INITIALIZING = 'INITIALIZING',
  PROCESSING = 'PROCESSING',
  ERROR = 'ERROR'
}

export interface InterpretationResult {
  letter: string;
  confidence: number;
  description?: string;
}

export interface HistoryItem {
  id: string;
  letter: string;
  timestamp: number;
}