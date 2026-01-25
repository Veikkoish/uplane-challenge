import { NextRequest } from "next/server";
import { deleteImage } from "@/services/storage.service";
import { successResponse, handleApiError, errorResponse } from "@/lib/api-response";
import { DeleteResponse } from "@/types/api";

interface RouteParams {
  params: Promise<{ publicId: string[] }>;
}

/**
 * DELETE /api/images/[...publicId]
 * 
 * Deletes both the processed and original images from cloud storage.
 * Uses catch-all route to handle publicIds with slashes (e.g., "image-transform/123-file")
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { publicId: publicIdParts } = await params;
    const publicId = publicIdParts.join("/");
    
    if (!publicId) {
      return errorResponse("VALIDATION_ERROR", "Public ID is required", 400);
    }

    await deleteImage(publicId);

    const response: DeleteResponse = {
      message: "Image deleted successfully",
    };

    return successResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
}
