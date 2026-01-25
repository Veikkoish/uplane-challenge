import { z } from "zod";
import { BgService } from "@/types";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const fileSchema = z.instanceof(File).refine(
  (file) => file.size <= MAX_FILE_SIZE,
  "File size must be less than 10MB"
).refine(
  (file) => ALLOWED_TYPES.includes(file.type),
  "File must be JPEG, PNG, or WebP"
);

export const serviceSchema = z.enum(["removebg", "photoroom", "slazzer"]).default("removebg");

export function validateUpload(formData: FormData): { 
  file: File; 
  service: BgService;
} {
  const file = formData.get("file");
  const service = formData.get("service") as string | null;
  
  if (!file || !(file instanceof File)) {
    throw new Error("No file provided");
  }
  
  const validatedFile = fileSchema.parse(file);
  const validatedService = serviceSchema.parse(service || "removebg");
  
  return { file: validatedFile, service: validatedService };
}
