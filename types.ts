export enum ConnectionStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR'
}

export enum MachineState {
  IDLE = 'IDLE',
  JOGGING = 'JOGGING',
  WORKING = 'WORKING',
  PAUSED = 'PAUSED',
  HOMING = 'HOMING',
  INITIALIZING = 'INITIALIZING'
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  SETUP = 'SETUP'
}

export interface Position {
  x: number;
  y: number;
}

export interface JobConfig {
  rasterSpeed: number;
  vectorEngraveSpeed: number;
  vectorCutSpeed: number;
  passes: number;
  activeModes: {
    raster: boolean;
    vectorEngrave: boolean;
    vectorCut: boolean;
  };
}

export interface AIRecommendation {
  material: string;
  speed: number;
  power: number;
  mode: string;
  reasoning: string;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  message: string;
  type: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
}