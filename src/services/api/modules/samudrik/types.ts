export interface Reading {
  feature: string;
  observation: string;
  reading: string;
  /** How sure the measurement is (camera quality, angle). */
  confidence: 'high' | 'medium' | 'low';
}

export interface SamudrikReport {
  id: string;
  status: 'processing' | 'ready';
  createdAt: string;
  faceShape: string | null;
  summary: string | null;
  readings: Reading[];
  /** Free tier shows a preview; the full report is paid. */
  locked: boolean;
}

/** Only numbers leave the phone — landmarks are computed on device. */
export interface SubmitFaceScanRequest {
  measurements: Record<string, number>;
  captures: ('front' | 'left' | 'right')[];
  consentToStoreImages: boolean;
}
