export type BgService = "removebg" | "photoroom" | "slazzer";

// Only tracks actual state - display stages are simulated in ProcessingStatus component
export type ProcessingStage = "uploading" | "done";

export interface HistoryItem {
  id: string;
  url: string;
  publicId: string;
  originalUrl: string | null;
}

export interface ImageItem {
  id: string;
  file: File | null; // null when loaded from history
  preview: string;
  status: "processing" | "done" | "error";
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
