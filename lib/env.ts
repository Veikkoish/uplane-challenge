import { z } from "zod";

const envSchema = z.object({
  CLOUDINARY_CLOUD_NAME: z.string().min(1, "CLOUDINARY_CLOUD_NAME is required"),
  CLOUDINARY_API_KEY: z.string().min(1, "CLOUDINARY_API_KEY is required"),
  CLOUDINARY_API_SECRET: z.string().min(1, "CLOUDINARY_API_SECRET is required"),
  REMOVE_BG_API_KEY: z.string().min(1, "REMOVE_BG_API_KEY is required"),
  PHOTOROOM_API_KEY: z.string().min(1, "PHOTOROOM_API_KEY is required"),
  SLAZZER_API_KEY: z.string().min(1, "SLAZZER_API_KEY is required"),
});

export type Env = z.infer<typeof envSchema>;

let _env: Env | null = null;

function validateEnv(): Env {
  if (_env) return _env;
  
  const result = envSchema.safeParse(process.env);
  
  if (!result.success) {
    const missing = result.error.issues.map(i => i.message).join("\n  - ");
    console.error(`\n❌ Missing required environment variables:\n  - ${missing}\n`);
    throw new Error("Invalid environment configuration");
  }
  
  _env = result.data;
  return _env;
}

// Lazy getter - only validates when accessed at runtime
export const env = new Proxy({} as Env, {
  get(_, prop: keyof Env) {
    return validateEnv()[prop];
  },
});
