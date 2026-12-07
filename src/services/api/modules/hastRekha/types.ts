export type PalmLineName = 'life' | 'head' | 'heart' | 'fate' | 'sun' | 'marriage';

export interface PalmLine {
  name: PalmLineName;
  title: string;
  observation: string;
  reading: string;
  /** 0..1 strength/clarity of the line. */
  strength: number;
}

export interface PalmMount {
  name: string;
  planet: string;
  prominence: 'flat' | 'normal' | 'prominent';
  reading: string;
}

export interface PalmReport {
  id: string;
  status: 'processing' | 'ready';
  createdAt: string;
  hand: 'left' | 'right' | 'both';
  handType: string | null;
  summary: string | null;
  lines: PalmLine[];
  mounts: PalmMount[];
  locked: boolean;
}

export interface SubmitPalmScanRequest {
  hands: ('left' | 'right')[];
  /** Hand landmarks + confirmed line traces, computed on device. */
  measurements: Record<string, number>;
  consentToStoreImages: boolean;
}
