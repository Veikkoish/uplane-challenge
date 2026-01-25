import { NextRequest } from "next/server";
import { deleteSchema } from "@/lib/validations";
import { deleteImage } from "@/services/storage.service";
import { successResponse, handleApiError, errorResponse } from "@/lib/api-response";
import { DeleteResponse } from "@/types/api";

/**
 * DELETE /api/delete
 * 
 * Deletes both the processed and original images from cloud storage.
 * Requires the publicId of the processed image.
 */
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    
    const validation = deleteSchema.safeParse(body);
    if (!validation.success) {
      return errorResponse(
        "VALIDATION_ERROR",
        validation.error.issues[0].message,
        400
      );
    }

    const { publicId } = validation.data;
    await deleteImage(publicId);

    const response: DeleteResponse = {
      message: "Image deleted successfully",
    };

    return successResponse(response);
  } catch (error) {
    return handleApiError(error);
  }
}
