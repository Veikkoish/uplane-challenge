import cloudinary from "@/lib/cloudinary";

/** Cloudinary folder names for organizing images */
const FOLDERS = {
  PROCESSED: "image-transform",
  ORIGINALS: "image-transform-originals",
} as const;

export interface UploadResult {
  url: string;
  publicId: string;
}

export interface UploadPairResult {
  original: UploadResult;
  processed: UploadResult;
}

/**
 * Uploads an image buffer to a specific Cloudinary folder.
 * 
 * @param imageBuffer - Raw image data
 * @param folder - Target folder in Cloudinary
 * @param publicId - Unique identifier for the image
 * @returns URL and public ID of the uploaded image
 */
async function uploadToFolder(
  imageBuffer: Buffer,
  folder: string,
  publicId: string
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          console.error(`[StorageService] Cloudinary upload failed:`, error.message);
          reject(new Error(`Cloudinary upload failed: ${error.message}`));
        } else if (result) {
          console.log(`[StorageService] Uploaded to ${folder}/${publicId}`);
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      }
    );
    uploadStream.end(imageBuffer);
  });
}

/**
 * Uploads both original and processed images to Cloudinary in parallel.
 * Uses a shared base ID to link the pair together.
 * 
 * @param originalBuffer - Original image data
 * @param processedBuffer - Processed image data (bg removed + flipped)
 * @param filename - Original filename (used to generate public ID)
 * @returns URLs and public IDs for both images
 */
export async function uploadImagePair(
  originalBuffer: Buffer,
  processedBuffer: Buffer,
  filename: string
): Promise<UploadPairResult> {
  // Generate a unique base ID that links original and processed
  const sanitizedName = filename.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9-_]/g, "_");
  const baseId = `${Date.now()}-${sanitizedName}`;
  
  console.log(`[StorageService] Uploading image pair with baseId: ${baseId}`);
  
  const [original, processed] = await Promise.all([
    uploadToFolder(originalBuffer, FOLDERS.ORIGINALS, baseId),
    uploadToFolder(processedBuffer, FOLDERS.PROCESSED, baseId),
  ]);
  
  return { original, processed };
}

/**
 * Uploads a single image to Cloudinary.
 * 
 * @param imageBuffer - Raw image data
 * @param filename - Original filename
 * @returns URL and public ID of the uploaded image
 */
export async function uploadImage(
  imageBuffer: Buffer,
  filename: string
): Promise<UploadResult> {
  const sanitizedName = filename.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9-_]/g, "_");
  const publicId = `${Date.now()}-${sanitizedName}`;
  return uploadToFolder(imageBuffer, FOLDERS.PROCESSED, publicId);
}

/**
 * Deletes both processed and original images from Cloudinary.
 * Gracefully handles cases where one image might already be deleted.
 * 
 * @param publicId - Public ID of the processed image
 */
export async function deleteImage(publicId: string): Promise<void> {
  const baseId = publicId.replace(`${FOLDERS.PROCESSED}/`, "");
  const originalPublicId = `${FOLDERS.ORIGINALS}/${baseId}`;
  
  console.log(`[StorageService] Deleting image pair: ${baseId}`);
  
  const results = await Promise.allSettled([
    cloudinary.uploader.destroy(publicId),
    cloudinary.uploader.destroy(originalPublicId),
  ]);
  
  // Log any failures but don't throw (image might already be deleted)
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      const target = index === 0 ? "processed" : "original";
      console.warn(`[StorageService] Failed to delete ${target} image:`, result.reason);
    }
  });
}

export interface CloudinaryImagePair {
  id: string;
  processedUrl: string;
  processedPublicId: string;
  originalUrl: string | null;
  createdAt: string;
}

export async function listImages(): Promise<CloudinaryImagePair[]> {
  // Fetch both processed and original images
  const [processedResult, originalsResult] = await Promise.all([
    cloudinary.api.resources({
      type: "upload",
      prefix: "image-transform/",
      max_results: 50,
    }),
    cloudinary.api.resources({
      type: "upload",
      prefix: "image-transform-originals/",
      max_results: 50,
    }),
  ]);

  // Create a map of originals by base ID
  const originalsMap = new Map<string, string>();
  for (const resource of originalsResult.resources) {
    const baseId = resource.public_id.replace("image-transform-originals/", "");
    originalsMap.set(baseId, resource.secure_url);
  }

  // Match processed with originals
  return processedResult.resources.map((resource: { public_id: string; secure_url: string; created_at: string }) => {
    const baseId = resource.public_id.replace("image-transform/", "");
    return {
      id: baseId,
      processedUrl: resource.secure_url,
      processedPublicId: resource.public_id,
      originalUrl: originalsMap.get(baseId) || null,
      createdAt: resource.created_at,
    };
  });
}
