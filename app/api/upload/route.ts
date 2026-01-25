import { NextRequest } from "next/server";
import { processImage } from "@/services/image.service";
import { uploadImagePair } from "@/services/storage.service";
import { validateUpload } from "@/lib/validations";
import { successResponse, handleApiError } from "@/lib/api-response";
import { UploadResponse } from "@/types/api";

/**
 * POST /api/upload
 * 
 * Processes an uploaded image by:
 * 1. Removing the background using AI (with fallback services)
 * 2. Flipping the image horizontally
 * 3. Uploading both original and processed to cloud storage
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const { file, service } = validateUpload(formData);

    const arrayBuffer = await file.arrayBuffer();
    const originalBuffer = Buffer.from(arrayBuffer);

    // Process: remove background + flip horizontally (with automatic fallback)
    const { buffer: processedBuffer, usedService } = await processImage(originalBuffer, service);

    // Upload both versions to Cloudinary for comparison
    const result = await uploadImagePair(originalBuffer, processedBuffer, file.name);

    const response: UploadResponse = {
      url: result.processed.url,
      publicId: result.processed.publicId,
      originalUrl: result.original.url,
      requestedService: service,
      usedService,
    };

    return successResponse(response, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
