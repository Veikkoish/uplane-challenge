"use client";

import { useState, useEffect } from "react";

/** Maximum preview image dimension in pixels */
const PREVIEW_MAX_SIZE = 500;

interface Dimensions {
  width: number;
  height: number;
}

function loadImage(src: string): Promise<Dimensions> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = src;
  });
}

function scaleToFit(dims: Dimensions, maxSize: number): Dimensions {
  if (dims.width === 0 || dims.height === 0) return { width: 0, height: 0 };
  const scale = Math.min(maxSize / dims.width, maxSize / dims.height);
  return { width: dims.width * scale, height: dims.height * scale };
}

export function useImageDimensions(previewUrl: string | undefined) {
  const [dimensions, setDimensions] = useState<Dimensions | null>(null);

  useEffect(() => {
    if (!previewUrl) {
      setDimensions(null);
      return;
    }

    const load = async () => {
      const dims = await loadImage(previewUrl);
      const scaled = scaleToFit(dims, PREVIEW_MAX_SIZE);
      
      if (scaled.width > 0 && scaled.height > 0) {
        setDimensions({ 
          width: Math.round(scaled.width), 
          height: Math.round(scaled.height) 
        });
      }
    };

    load();
  }, [previewUrl]);

  return dimensions;
}
