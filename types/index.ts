export type BgService = "removebg" | "photoroom" | "slazzer";

export type ProcessingStage = "uploading" | "removing-bg" | "flipping" | "done";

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
