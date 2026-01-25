"use client";

import { Loader2, X } from "lucide-react";
import { ImageItem } from "@/types";

interface ThumbnailStripProps {
  images: ImageItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
}

export function ThumbnailStrip({ images, selectedId, onSelect, onRemove }: ThumbnailStripProps) {
  if (images.length <= 1) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-4 justify-center">
      {images.map((img) => (
        <div
          key={img.id}
          onClick={() => onSelect(img.id)}
          className={`relative w-16 h-16 rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
            selectedId === img.id 
              ? "border-blue-700 shadow-md shadow-blue-600/20" 
              : "border-slate-200 hover:border-blue-500"
          }`}
        >
          <img
            src={img.preview}
            alt=""
            className="w-full h-full object-cover"
          />
          {img.status === "processing" && (
            <div className="absolute inset-0 bg-blue-900/40 flex items-center justify-center">
              <Loader2 className="w-4 h-4 text-white animate-spin" />
            </div>
          )}
          {img.status === "done" && (
            <div className="absolute top-0.5 right-0.5 w-3 h-3 bg-blue-600 rounded-full border border-white" />
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove(img.id);
            }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-blue-900 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-all"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
