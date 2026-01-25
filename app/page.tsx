"use client";

import { AnimatePresence, motion } from "framer-motion";
import { DropZone } from "@/components/drop-zone";
import { ThumbnailStrip } from "@/components/thumbnail-strip";
import { ImagePreview } from "@/components/image-preview";
import { ActionButtons } from "@/components/action-buttons";
import { HistoryGrid } from "@/components/history-grid";
import { Header } from "@/components/header";
import { useAppLogic } from "@/hooks/use-app-logic";

export default function Home() {
  const {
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
    setBgService,
    setShowOriginal,
    setSelectedImageId,
    addImages,
    removeImage,
    handleDelete,
    handleNew,
    handleLoadFromHistory,
    handleDeleteFromHistory,
  } = useAppLogic();

  return (
    <main className="min-h-screen">
      <motion.div 
        className="max-w-4xl mx-auto px-4 py-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Header 
          bgService={bgService} 
          setBgService={setBgService} 
          disabled={anyProcessing} 
        />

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
                <DropZone onDrop={addImages} disabled={anyProcessing} />
              </motion.div>
            ) : (
              <motion.div
                key="image-display"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                {hasResult && selectedImage ? (
                  <div className="flex flex-col items-center">
                    <ImagePreview
                      image={selectedImage}
                      displayUrl={displayImage!}
                      dimensions={imageDimensions}
                      showOriginal={showOriginal}
                      isProcessing={false}
                    />
                    <div className="my-4" />
                    <ActionButtons
                      resultUrl={resultUrl!}
                      showOriginal={showOriginal}
                      onToggleOriginal={() => setShowOriginal(!showOriginal)}
                      canShowOriginal={!!selectedImage.preview}
                      onNew={handleNew}
                      onDelete={handleDelete}
                    />
                  </div>
                ) : selectedImage ? (
                  <div className="flex flex-col items-center">
                    <ThumbnailStrip
                      images={images}
                      selectedId={selectedImageId}
                      onSelect={setSelectedImageId}
                      onRemove={removeImage}
                    />
                    <ImagePreview
                      image={selectedImage}
                      displayUrl={selectedImage.preview}
                      dimensions={imageDimensions}
                      showOriginal={false}
                      isProcessing={isSelectedProcessing ?? false}
                    />
                  </div>
                ) : null}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* History */}
        <AnimatePresence>
          {history.length > 0 && (
            <HistoryGrid
              items={history}
              onLoad={handleLoadFromHistory}
              onDelete={handleDeleteFromHistory}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </main>
  );
}
