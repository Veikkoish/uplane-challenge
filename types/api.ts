import { BgService } from "./index";

/**
 * Standard API response wrapper for consistent error handling
 */
export type ApiResponse<T> = 
  | { success: true; data: T }
  | { success: false; error: ApiError };

export interface ApiError {
  code: ErrorCode;
  message: string;
  details?: string;
}

export type ErrorCode = 
  | "VALIDATION_ERROR"
  | "FILE_TOO_LARGE"
  | "INVALID_FILE_TYPE"
  | "PROCESSING_FAILED"
  | "UPLOAD_FAILED"
  | "DELETE_FAILED"
  | "NOT_FOUND"
  | "INTERNAL_ERROR";

/**
 * POST /api/upload
 */
export interface UploadRequest {
  file: File;
  service?: BgService;
}

export interface UploadResponse {
  url: string;
  publicId: string;
  originalUrl: string;
  requestedService: BgService;
  usedService: BgService;
}

/**
 * DELETE /api/delete
 */
export interface DeleteRequest {
  publicId: string;
}

export interface DeleteResponse {
  message: string;
}

/**
 * GET /api/images
 */
export interface ImageListItem {
  id: string;
  processedUrl: string;
  processedPublicId: string;
  originalUrl: string | null;
  createdAt: string;
}

export interface ImagesResponse {
  images: ImageListItem[];
}
