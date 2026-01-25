"use client";

import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { 
  Upload, 
  Download, 
  Copy, 
  Check, 
  Trash2, 
  Plus,
  ExternalLink,
  Eye,
  EyeOff,
  X,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProcessingStatus } from "@/components/processing-status";
import { useImageProcessing } from "@/hooks/use-image-processing";
import { useHistory } from "@/hooks/use-history";
import { BgService } from "@/types";

export default function Home() {
  const [bgService, setBgService] = useState<BgService>("removebg");
  const [showOriginal, setShowOriginal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);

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

  const resultUrl = selectedImage?.resultUrl || null;
  const resultPublicId = selectedImage?.resultPublicId || null;

  // Handle paste from clipboard (Ctrl+V / Cmd+V)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (anyProcessing) return;
      
      const items = e.clipboardData?.items;
      if (!items) return;

      const imageFiles: File[] = [];
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            imageFiles.push(file);
          }
        }
      }

      if (imageFiles.length > 0) {
        e.preventDefault();
        addImages(imageFiles);
      }
    };

    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, [anyProcessing, addImages]);

  // Calculate container dimensions from preview
  useEffect(() => {
    const preview = selectedImage?.preview;
    if (!preview) {
      setImageDimensions(null);
      return;
    }

    const loadImageDimensions = async () => {
      const loadImage = (src: string): Promise<{ width: number; height: number }> => {
        return new Promise((resolve) => {
          const img = new window.Image();
          img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
          img.onerror = () => resolve({ width: 0, height: 0 });
          img.src = src;
        });
      };

      const scaleToFit = (dims: { width: number; height: number }, maxSize: number) => {
        if (dims.width === 0 || dims.height === 0) return { width: 0, height: 0 };
        const scale = Math.min(maxSize / dims.width, maxSize / dims.height);
        return { width: dims.width * scale, height: dims.height * scale };
      };

      const previewDims = await loadImage(preview);
      const scaled = scaleToFit(previewDims, 500);

      if (scaled.width > 0 && scaled.height > 0) {
        setImageDimensions({ width: Math.round(scaled.width), height: Math.round(scaled.height) });
      }
    };

    loadImageDimensions();
  }, [selectedImage?.preview]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: addImages,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxSize: 10 * 1024 * 1024,
    multiple: true,
    maxFiles: 10,
    disabled: anyProcessing,
  });

  const handleDownload = async () => {
    if (!resultUrl) return;
    const response = await fetch(resultUrl);
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transformed-image.png";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    if (!resultUrl) return;
    await navigator.clipboard.writeText(resultUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = useCallback(() => {
    if (!resultPublicId || !selectedImage) return;
    
    const itemToDelete = {
      id: resultPublicId,
      url: resultUrl!,
      publicId: resultPublicId,
      originalUrl: selectedImage.originalUrl || null,
    };
    
    // Remove from images
    const remainingImages = images.filter(img => img.id !== selectedImageId);
    setImages(remainingImages);
    setSelectedImageId(remainingImages.length > 0 ? remainingImages[0].id : null);
    setShowOriginal(false);
    
    // Delete from history (handles undo)
    deleteFromHistory(itemToDelete);
  }, [resultPublicId, selectedImage, resultUrl, images, selectedImageId, setImages, setSelectedImageId, deleteFromHistory]);

  const handleNew = () => {
    clearAll();
    setShowOriginal(false);
  };

  const handleLoadFromHistory = useCallback((item: { id: string; url: string; publicId: string; originalUrl: string | null }) => {
    loadFromHistory(item);
    setShowOriginal(false);
  }, [loadFromHistory]);

  const handleDeleteFromHistory = useCallback((item: { id: string; url: string; publicId: string; originalUrl: string | null }) => {
    // Clear from main view if currently displayed
    if (selectedImage?.resultPublicId === item.publicId) {
      const remaining = images.filter(img => img.resultPublicId !== item.publicId);
      setImages(remaining);
      setSelectedImageId(remaining.length > 0 ? remaining[0].id : null);
      setShowOriginal(false);
    }
    
    deleteFromHistory(item);
  }, [selectedImage, images, setImages, setSelectedImageId, deleteFromHistory]);

  const services: { id: BgService; name: string; description: string }[] = [
    { id: "removebg", name: "Remove.bg", description: "General purpose" },
    { id: "photoroom", name: "PhotoRoom", description: "Objects & products" },
    { id: "slazzer", name: "Slazzer", description: "Complex backgrounds" },
  ];

  const displayImage = showOriginal && selectedImage?.preview 
    ? selectedImage.preview 
    : (resultUrl || selectedImage?.preview);
  const hasResult = selectedImage?.status === "done" && !!resultUrl;
  const canShowOriginal = !!selectedImage?.preview;
  const hasImages = images.length > 0;
  const isSelectedProcessing = selectedImage?.status === "processing";

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <motion.div 
        className="max-w-4xl mx-auto px-4 py-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Header Row */}
        <motion.div 
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-1 tracking-tight">
              Image <span className="text-blue-900">Processor</span>
            </h1>
            <p className="text-slate-500">
              Removes background and flips image
            </p>
          </div>

          {/* Service Selector */}
          <div className="relative bg-blue-50 rounded-full p-1 border-2 border-blue-100">
            <div className="relative flex">
              <motion.div
                className="absolute top-0 bottom-0 bg-blue-900 rounded-full"
                initial={false}
                animate={{ left: `${services.findIndex(s => s.id === bgService) * (100 / 3)}%` }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                style={{ width: `${100 / 3}%` }}
              />
              {services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => setBgService(service.id)}
                  disabled={anyProcessing}
                  className={`relative z-10 flex-1 px-6 py-3 rounded-full transition-colors text-center min-w-[160px] ${
                    bgService === service.id
                      ? "text-white"
                      : "text-blue-900/70 hover:text-blue-900"
                  } ${anyProcessing ? "cursor-not-allowed" : ""}`}
                >
                  <div className="text-sm font-semibold whitespace-nowrap">{service.name}</div>
                  <div className={`text-xs whitespace-nowrap ${bgService === service.id ? "text-blue-200" : "text-blue-700"}`}>
                    {service.description}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Image Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <AnimatePresence mode="wait">
            {!hasImages ? (
              <motion.div
                key="dropzone"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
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
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="image-display"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                {hasResult ? (
                  <div className="flex flex-col items-center">
                    <div
                      className={`rounded-2xl overflow-hidden border border-slate-200 shadow-sm flex items-center justify-center ${
                        !showOriginal
                          ? "bg-[repeating-conic-gradient(#fafafa_0%_25%,#f0f0f0_0%_50%)] bg-[length:16px_16px]"
                          : "bg-slate-50"
                      }`}
                      style={imageDimensions ? { width: imageDimensions.width, height: imageDimensions.height } : undefined}
                    >
                      <img
                        src={displayImage!}
                        alt={showOriginal ? "Original" : "Result"}
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <div className="my-4" />

                    {/* Actions */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-wrap items-center justify-center gap-2"
                    >
                      {canShowOriginal && (
                        <Button
                          onClick={() => setShowOriginal(!showOriginal)}
                          variant="outline"
                          className="border-slate-200 hover:bg-slate-50 rounded-full"
                        >
                          {showOriginal ? (
                            <>
                              <Eye className="w-4 h-4 mr-2" />
                              Result
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-4 h-4 mr-2" />
                              Original
                            </>
                          )}
                        </Button>
                      )}

                      <Button
                        onClick={handleDownload}
                        variant="outline"
                        className="border-slate-200 hover:bg-slate-50 rounded-full"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>

                      <Button
                        onClick={handleCopy}
                        variant="outline"
                        className={`border-slate-200 rounded-full transition-all ${
                          copied 
                            ? "bg-blue-50 border-blue-300 text-blue-800" 
                            : "hover:bg-slate-50"
                        }`}
                      >
                        {copied ? (
                          <>
                            <Check className="w-4 h-4 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy URL
                          </>
                        )}
                      </Button>

                      <Button
                        variant="outline"
                        asChild
                        className="border-slate-200 hover:bg-slate-50 rounded-full"
                      >
                        <a href={resultUrl!} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Open
                        </a>
                      </Button>

                      <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block" />

                      <Button
                        onClick={handleNew}
                        variant="outline"
                        className="border-slate-200 hover:bg-slate-50 rounded-full"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        New
                      </Button>

                      <Button
                        onClick={handleDelete}
                        variant="outline"
                        className="border-red-200 text-red-600 hover:bg-red-50 rounded-full"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </motion.div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    {/* Multi-image thumbnails */}
                    {images.length > 1 && (
                      <div className="flex flex-wrap gap-2 mb-4 justify-center">
                        {images.map((img) => (
                          <div
                            key={img.id}
                            onClick={() => setSelectedImageId(img.id)}
                            className={`relative w-16 h-16 rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                              selectedImageId === img.id 
                                ? "border-blue-700 shadow-md shadow-blue-600/20" 
                                : "border-slate-200 hover:border-blue-500"
                            }`}
                          >
                            <img
                              src={img.preview}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                            {/* Processing indicator */}
                            {img.status === "processing" && (
                              <div className="absolute inset-0 bg-blue-900/40 flex items-center justify-center">
                                <Loader2 className="w-4 h-4 text-white animate-spin" />
                              </div>
                            )}
                            {img.status === "done" && (
                              <div className="absolute top-0.5 right-0.5 w-3 h-3 bg-blue-600 rounded-full border border-white" />
                            )}
                            {/* Remove button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage(img.id);
                              }}
                              className="absolute -top-1 -right-1 w-5 h-5 bg-blue-900 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-all"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Main image preview */}
                    <div 
                      className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50 relative flex items-center justify-center"
                      style={imageDimensions ? { width: imageDimensions.width, height: imageDimensions.height } : undefined}
                    >
                      <img
                        src={selectedImage?.preview}
                        alt="Original"
                        className="max-w-full max-h-full object-contain"
                      />
                      
                      {/* Processing overlay */}
                      {isSelectedProcessing && selectedImage && (
                        <motion.div
                          className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          <ProcessingStatus stage={selectedImage.stage} />
                        </motion.div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* History Section */}
        <AnimatePresence>
          {history.length > 0 && (
            <motion.div
              className="mt-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <h3 className="text-sm font-medium text-slate-500 mb-4">History</h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {history.map((item, index) => (
                  <motion.div
                    key={`${item.id}-${index}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="group relative rounded-xl overflow-hidden border border-slate-200 bg-[repeating-conic-gradient(#f5f5f5_0%_25%,#e5e5e5_0%_50%)] bg-[length:12px_12px] aspect-square"
                  >
                    <img
                      src={item.url}
                      alt="History item"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100">
                      <Button
                        size="sm"
                        onClick={() => handleLoadFromHistory(item)}
                        className="bg-blue-900 text-white hover:bg-blue-950 rounded-full h-8 w-8 p-0"
                      >
                        <Eye className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteFromHistory(item)}
                        className="bg-white border-red-200 text-red-600 hover:bg-red-50 rounded-full h-8 w-8 p-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </main>
  );
}
