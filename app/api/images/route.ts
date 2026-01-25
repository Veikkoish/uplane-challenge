import { listImages } from "@/services/storage.service";
import { successResponse, handleApiError } from "@/lib/api-response";
import { ImagesResponse } from "@/types/api";

/**
 * GET /api/images
 * 
 * Retrieves all processed images from cloud storage.
 * Returns both processed and original URLs for each image.
 */
export async function GET() {
  try {
    const images = await listImages();
    const response: ImagesResponse = { images };
    return successResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
}
