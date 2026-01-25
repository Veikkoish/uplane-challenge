"use client";

import { useDropzone, FileRejection } from "react-dropzone";
import { toast } from "sonner";
import { Upload } from "lucide-react";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 10;

const ACCEPTED_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

interface DropZoneProps {
  onDrop: (files: File[]) => void;
  disabled?: boolean;
}

export function DropZone({ onDrop, disabled }: DropZoneProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected: (rejections: FileRejection[]) => {
      rejections.forEach((rejection) => {
        const error = rejection.errors[0];
        if (error?.code === "file-too-large") {
          toast.error(`"${rejection.file.name}" exceeds 10 MB limit`);
        } else if (error?.code === "file-invalid-type") {
          toast.error(`"${rejection.file.name}" is not a supported format`);
        }
      });
    },
    accept: ACCEPTED_TYPES,
    maxSize: MAX_FILE_SIZE_BYTES,
    multiple: true,
    maxFiles: MAX_FILES,
    disabled,
  });

  return (
    <div
      {...getRootProps()}
      className={`
        border-2 border-dashed rounded-3xl p-16 text-center cursor-pointer
        transition-all duration-300 min-h-[350px] flex flex-col items-center justify-center
        ${isDragActive 
          ? "border-slate-400 bg-slate-100/80 scale-[1.01]" 
          : "border-slate-300 hover:border-slate-400 hover:bg-slate-100/60"
        }
      `}
    >
      <input {...getInputProps()} />
      <Upload className={`w-14 h-14 mx-auto mb-4 transition-colors ${isDragActive ? "text-slate-500" : "text-slate-400"}`} />
      <p className="text-xl font-medium text-slate-700 mb-2">
        {isDragActive ? "Drop your images here" : "Drag & drop images"}
      </p>
      <p className="text-sm text-slate-500">
        or click to browse or paste (Ctrl+V)
      </p>
      <p className="text-xs text-slate-400 mt-8">
        Max 10 MB · JPG, PNG, WebP
      </p>
    </div>
  );
}
