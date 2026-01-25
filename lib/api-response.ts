import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ApiError, ErrorCode } from "@/types/api";

/**
 * Creates a successful JSON response
 */
export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

/**
 * Creates an error JSON response with consistent structure
 */
export function errorResponse(
  code: ErrorCode,
  message: string,
  status: number,
  details?: string
) {
  const error: ApiError = { code, message };
  if (details) error.details = details;
  
  return NextResponse.json({ success: false, error }, { status });
}

/**
 * Maps common errors to appropriate API responses
 */
export function handleApiError(error: unknown) {
  console.error("[API Error]", error);

  if (error instanceof ZodError) {
    return errorResponse(
      "VALIDATION_ERROR",
      error.issues[0].message,
      400,
      error.issues.map(i => i.message).join(", ")
    );
  }

  if (error instanceof Error) {
    // Check for specific error types
    if (error.message.includes("File size")) {
      return errorResponse("FILE_TOO_LARGE", error.message, 400);
    }
    if (error.message.includes("File must be")) {
      return errorResponse("INVALID_FILE_TYPE", error.message, 400);
    }
    if (error.message.includes("background removal")) {
      return errorResponse("PROCESSING_FAILED", error.message, 502);
    }
    if (error.message.includes("Cloudinary")) {
      return errorResponse("UPLOAD_FAILED", error.message, 502);
    }
    
    return errorResponse("INTERNAL_ERROR", error.message, 500);
  }

  return errorResponse("INTERNAL_ERROR", "An unexpected error occurred", 500);
}
