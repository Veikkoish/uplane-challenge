import { useState, useCallback } from "react";
import { useImageProcessing } from "@/hooks/use-image-processing";
import { useHistory } from "@/hooks/use-history";
import { useImageDimensions } from "@/hooks/use-image-dimensions";
import { usePasteHandler } from "@/hooks/use-paste-handler";
import { BgService, HistoryItem } from "@/types";

export function useAppLogic() {
  const [bgService, setBgService] = useState<BgService>("removebg");
  const [showOriginal, setShowOriginal] = useState(false);

  const { history, addToHistory, deleteFromHistory } = useHistory();
  
  const {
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
  } = useImageProcessing({
    bgService,
    onProcessed: addToHistory,
  });

  // Paste handler for clipboard images
  usePasteHandler(addImages, anyProcessing);

  // Calculate scaled dimensions for preview
  const imageDimensions = useImageDimensions(selectedImage?.preview);

  const resultUrl = selectedImage?.resultUrl || null;
  const resultPublicId = selectedImage?.resultPublicId || null;
  const hasResult = selectedImage?.status === "done" && !!resultUrl;
  const hasImages = images.length > 0;
  const isSelectedProcessing = selectedImage?.status === "processing";

  const displayImage = showOriginal && selectedImage?.preview 
    ? selectedImage.preview 
    : (resultUrl || selectedImage?.preview);

  const handleDelete = useCallback(() => {
    if (!resultPublicId || !selectedImage) return;
    
    const itemToDelete: HistoryItem = {
      id: resultPublicId,
      url: resultUrl!,
      publicId: resultPublicId,
      originalUrl: selectedImage.originalUrl || null,
    };
    
    const remainingImages = images.filter(img => img.id !== selectedImageId);
    setImages(remainingImages);
    setSelectedImageId(remainingImages.length > 0 ? remainingImages[0].id : null);
    setShowOriginal(false);
    deleteFromHistory(itemToDelete);
  }, [resultPublicId, selectedImage, resultUrl, images, selectedImageId, setImages, setSelectedImageId, deleteFromHistory]);

  const handleNew = useCallback(() => {
    clearAll();
    setShowOriginal(false);
  }, [clearAll]);

  const handleLoadFromHistory = useCallback((item: HistoryItem) => {
    loadFromHistory(item);
    setShowOriginal(false);
  }, [loadFromHistory]);

  const handleDeleteFromHistory = useCallback((item: HistoryItem) => {
    if (selectedImage?.resultPublicId === item.publicId) {
      const remaining = images.filter(img => img.resultPublicId !== item.publicId);
      setImages(remaining);
      setSelectedImageId(remaining.length > 0 ? remaining[0].id : null);
      setShowOriginal(false);
    }
    deleteFromHistory(item);
  }, [selectedImage, images, setImages, setSelectedImageId, deleteFromHistory]);

  return {
    // State
    bgService,
    showOriginal,
    history,
    images,
    selectedImage,
    selectedImageId,
    anyProcessing,
    imageDimensions,
    resultUrl,
    hasResult,
    hasImages,
    isSelectedProcessing,
    displayImage,

    // Setters
    setBgService,
    setShowOriginal,
    setSelectedImageId,

    // Actions
    addImages,
    removeImage,
    handleDelete,
    handleNew,
    handleLoadFromHistory,
    handleDeleteFromHistory,
  };
}
