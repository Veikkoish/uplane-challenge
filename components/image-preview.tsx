"use client";

import { motion } from "framer-motion";
import { ProcessingStatus } from "@/components/processing-status";
import { ImageItem } from "@/types";

interface Dimensions {
  width: number;
  height: number;
}

interface ImagePreviewProps {
  image: ImageItem;
  displayUrl: string;
  dimensions: Dimensions | null;
  showOriginal: boolean;
  isProcessing: boolean;
}

export function ImagePreview({ 
  image, 
  displayUrl, 
  dimensions, 
  showOriginal, 
  isProcessing 
}: ImagePreviewProps) {
  const hasResult = image.status === "done" && !!image.resultUrl;
  const showCheckerboard = hasResult && !showOriginal;

  return (
    <div
      className={`rounded-2xl overflow-hidden border border-slate-200 shadow-sm flex items-center justify-center relative ${
        showCheckerboard
          ? "bg-[repeating-conic-gradient(#fafafa_0%_25%,#f0f0f0_0%_50%)] bg-[length:16px_16px]"
          : "bg-slate-50"
      }`}
      style={dimensions ? { width: dimensions.width, height: dimensions.height } : undefined}
    >
      <img
        src={displayUrl}
        alt={showOriginal ? "Original" : "Result"}
        className="max-w-full max-h-full object-contain"
      />
      
      {isProcessing && (
        <motion.div
          className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <ProcessingStatus stage={image.stage} />
        </motion.div>
      )}
    </div>
  );
}
