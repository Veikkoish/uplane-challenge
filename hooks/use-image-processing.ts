"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { ImageItem, BgService, HistoryItem } from "@/types";

interface UseImageProcessingOptions {
  bgService: BgService;
  onProcessed: (item: HistoryItem) => void;
}

export function useImageProcessing({ bgService, onProcessed }: UseImageProcessingOptions) {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const processingAbort = useRef<Map<string, AbortController>>(new Map());
  
  // Track all created object URLs for cleanup on unmount
  const createdUrls = useRef<Set<string>>(new Set());
  
  // Cleanup all object URLs on unmount
  useEffect(() => {
    return () => {
      createdUrls.current.forEach(url => URL.revokeObjectURL(url));
      createdUrls.current.clear();
      processingAbort.current.forEach(controller => controller.abort());
      processingAbort.current.clear();
    };
  }, []);

  const selectedImage = images.find(img => img.id === selectedImageId);
  const anyProcessing = images.some(img => img.status === "processing");

  const processImage = useCallback(async (imageItem: ImageItem) => {
    if (!imageItem.file) return;
    
    const abortController = new AbortController();
    processingAbort.current.set(imageItem.id, abortController);
    
    setImages(prev => prev.map(img => 
      img.id === imageItem.id ? { ...img, status: "processing", stage: "uploading" } : img
    ));

    try {
      const formData = new FormData();
      formData.append("file", imageItem.file);
      formData.append("service", bgService);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        signal: abortController.signal,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || result.error || "Processing failed");
      }

      // Support both response formats (wrapped and unwrapped)
      const data = result.data || result;

      setImages(prev => prev.map(img => 
        img.id === imageItem.id 
          ? { 
              ...img, 
              status: "done",
              stage: "done",
              resultUrl: data.url,
              resultPublicId: data.publicId,
              originalUrl: data.originalUrl,
            } 
          : img
      ));

      onProcessed({
        id: data.publicId,
        url: data.url,
        publicId: data.publicId,
        originalUrl: data.originalUrl,
      });
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      
      console.error("Processing error:", error);
      const message = error instanceof Error ? error.message : "Processing failed";
      toast.error(message);
      setImages(prev => prev.map(img => 
        img.id === imageItem.id ? { ...img, status: "error", error: message } : img
      ));
    } finally {
      processingAbort.current.delete(imageItem.id);
    }
  }, [bgService, onProcessed]);

  const addImages = useCallback((files: File[]) => {
    const filesToAdd = files.slice(0, 10 - images.length);
    
    const newImages: ImageItem[] = filesToAdd.map(file => {
      const preview = URL.createObjectURL(file);
      createdUrls.current.add(preview);
      return {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 11)}-${file.name}`,
        file,
        preview,
        status: "processing" as const,
        stage: "uploading" as const,
      };
    });

    if (newImages.length > 0) {
      setImages(prev => [...prev, ...newImages]);
      
      if (!selectedImageId) {
        setSelectedImageId(newImages[0].id);
      }
      
      newImages.forEach(img => processImage(img));
    }
  }, [images.length, selectedImageId, processImage]);

  const removeImage = useCallback((imageId: string) => {
    const abort = processingAbort.current.get(imageId);
    if (abort) {
      abort.abort();
      processingAbort.current.delete(imageId);
    }
    
    const img = images.find(i => i.id === imageId);
    if (img) {
      URL.revokeObjectURL(img.preview);
      createdUrls.current.delete(img.preview);
    }
    
    setImages(prev => prev.filter(i => i.id !== imageId));
    
    if (selectedImageId === imageId) {
      const remaining = images.filter(i => i.id !== imageId);
      setSelectedImageId(remaining.length > 0 ? remaining[0].id : null);
    }
  }, [images, selectedImageId]);

  const clearAll = useCallback(() => {
    processingAbort.current.forEach(controller => controller.abort());
    processingAbort.current.clear();
    images.forEach(img => {
      URL.revokeObjectURL(img.preview);
      createdUrls.current.delete(img.preview);
    });
    setImages([]);
    setSelectedImageId(null);
  }, [images]);

  const loadFromHistory = useCallback((item: HistoryItem) => {
    const historyImage: ImageItem = {
      id: item.publicId,
      file: null,
      preview: item.originalUrl || item.url,
      status: "done",
      stage: "done",
      resultUrl: item.url,
      resultPublicId: item.publicId,
      originalUrl: item.originalUrl || undefined,
    };
    
    setImages([historyImage]);
    setSelectedImageId(historyImage.id);
  }, []);

  return {
    images,
    setImages,
    selectedImage,
    selectedImageId,
    setSelectedImageId,
    anyProcessing,
    addImages,
    removeImage,
    clearAll,
    loadFromHistory,
  };
}
