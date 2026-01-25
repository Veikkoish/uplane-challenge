import sharp from "sharp";
import { env } from "@/lib/env";
import { BgService } from "@/types";

export type { BgService };

/** Third-party API endpoints for background removal */
const API_ENDPOINTS = {
  REMOVE_BG: "https://api.remove.bg/v1.0/removebg",
  PHOTOROOM: "https://sdk.photoroom.com/v1/segment",
  SLAZZER: "https://api.slazzer.com/v2.0/remove_image_background",
} as const;

/**
 * Remove background using Remove.bg API
 * @see https://www.remove.bg/api
 */
async function removeBackgroundWithRemoveBg(imageBuffer: Buffer): Promise<Buffer> {
  const formData = new FormData();
  formData.append("image_file", new Blob([new Uint8Array(imageBuffer)]));
  formData.append("size", "auto");

  const response = await fetch(API_ENDPOINTS.REMOVE_BG, {
    method: "POST",
    headers: {
      "X-Api-Key": env.REMOVE_BG_API_KEY,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Remove.bg error: ${response.status} - ${errorText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

/**
 * Remove background using PhotoRoom API
 * @see https://www.photoroom.com/api
 */
async function removeBackgroundWithPhotoRoom(imageBuffer: Buffer): Promise<Buffer> {
  const formData = new FormData();
  formData.append("image_file", new Blob([new Uint8Array(imageBuffer)]));

  const response = await fetch(API_ENDPOINTS.PHOTOROOM, {
    method: "POST",
    headers: {
      "x-api-key": env.PHOTOROOM_API_KEY,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`PhotoRoom error: ${response.status} - ${errorText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

/**
 * Remove background using Slazzer API
 * @see https://www.slazzer.com/api
 */
async function removeBackgroundWithSlazzer(imageBuffer: Buffer): Promise<Buffer> {
  const formData = new FormData();
  formData.append("source_image_file", new Blob([new Uint8Array(imageBuffer)]));

  const response = await fetch(API_ENDPOINTS.SLAZZER, {
    method: "POST",
    headers: {
      "API-KEY": env.SLAZZER_API_KEY,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Slazzer error: ${response.status} - ${errorText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

/** Maps service IDs to their implementation functions */
const serviceMap: Record<BgService, (buffer: Buffer) => Promise<Buffer>> = {
  removebg: removeBackgroundWithRemoveBg,
  photoroom: removeBackgroundWithPhotoRoom,
  slazzer: removeBackgroundWithSlazzer,
};

/** 
 * Fallback order when a service fails.
 * Ensures resilience if one API is down or rate-limited.
 */
const fallbackOrder: Record<BgService, BgService[]> = {
  removebg: ["photoroom", "slazzer"],
  photoroom: ["removebg", "slazzer"],
  slazzer: ["removebg", "photoroom"],
};

/**
 * Removes the background from an image using AI.
 * Automatically falls back to alternative services if the primary fails.
 * 
 * @param imageBuffer - The raw image data
 * @param service - Preferred background removal service
 * @returns The processed image buffer and which service was actually used
 * @throws Error if all services fail
 */
export async function removeBackground(
  imageBuffer: Buffer,
  service: BgService = "removebg"
): Promise<{ buffer: Buffer; usedService: BgService }> {
  const servicesToTry = [service, ...fallbackOrder[service]];
  const errors: string[] = [];
  
  for (const svc of servicesToTry) {
    try {
      console.log(`[ImageService] Attempting background removal with: ${svc}`);
      const buffer = await serviceMap[svc](imageBuffer);
      console.log(`[ImageService] Successfully processed with: ${svc}`);
      return { buffer, usedService: svc };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`[ImageService] ${svc} failed: ${message}`);
      errors.push(`${svc}: ${message}`);
    }
  }
  
  throw new Error(`All background removal services failed:\n${errors.join("\n")}`);
}

/**
 * Flips an image horizontally using Sharp.
 * 
 * @param imageBuffer - The raw image data
 * @returns The flipped image buffer
 */
export async function flipHorizontal(imageBuffer: Buffer): Promise<Buffer> {
  return sharp(imageBuffer).flop().toBuffer();
}

/**
 * Complete image processing pipeline:
 * 1. Remove background using AI (with fallback)
 * 2. Flip the image horizontally
 * 
 * @param imageBuffer - The raw image data
 * @param service - Preferred background removal service
 * @returns The processed image buffer and which service was used
 */
export async function processImage(
  imageBuffer: Buffer,
  service: BgService = "removebg"
): Promise<{ buffer: Buffer; usedService: BgService }> {
  console.log(`[ImageService] Starting image processing pipeline`);
  
  const { buffer: noBgBuffer, usedService } = await removeBackground(imageBuffer, service);
  const flippedBuffer = await flipHorizontal(noBgBuffer);
  
  console.log(`[ImageService] Processing complete`);
  return { buffer: flippedBuffer, usedService };
}
