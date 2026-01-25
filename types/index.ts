/** Available background removal services */
export type BgService = "removebg" | "photoroom" | "slazzer";

/** Processing stages (display stages are simulated in ProcessingStatus) */
export type ProcessingStage = "uploading" | "done";

/** Image processing status */
export type ImageStatus = "processing" | "done" | "error";

export interface HistoryItem {
  id: string;
  url: string;
  publicId: string;
  originalUrl: string | null;
}

export interface ImageItem {
  id: string;
  /** null when loaded from history */
  file: File | null;
  preview: string;
  status: ImageStatus;
  stage: ProcessingStage;
  resultUrl?: string;
  resultPublicId?: string;
  originalUrl?: string;
  error?: string;
}

export interface PendingDelete {
  item: HistoryItem;
  timeoutId: NodeJS.Timeout;
}
