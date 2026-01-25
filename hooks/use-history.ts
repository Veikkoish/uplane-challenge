"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";
import { HistoryItem, PendingDelete } from "@/types";
import { UndoToast } from "@/components/undo-toast";
import React from "react";

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const pendingDeletes = useRef<Map<string, PendingDelete>>(new Map());

  // Fetch history on mount
  useEffect(() => {
    async function fetchHistory() {
      try {
        const response = await fetch("/api/images");
        const result = await response.json();
        const images = result.data?.images || result.images; // Support both response formats
        if (images) {
          setHistory(
            images.map((img: { processedUrl: string; processedPublicId: string; originalUrl: string | null }) => ({
              id: img.processedPublicId,
              url: img.processedUrl,
              publicId: img.processedPublicId,
              originalUrl: img.originalUrl,
            }))
          );
        }
      } catch (error) {
        console.error("Failed to fetch history:", error);
      }
    }
    fetchHistory();
  }, []);

  const addToHistory = useCallback((item: HistoryItem) => {
    setHistory(prev => {
      if (prev.some(h => h.publicId === item.publicId)) return prev;
      return [item, ...prev];
    });
  }, []);

  const deleteFromHistory = useCallback((item: HistoryItem) => {
    setHistory(prev => prev.filter(h => h.id !== item.id));
    
    const showUndoToast = () => {
      toast.custom(
        (id) => React.createElement(UndoToast, {
          message: "Image deleted",
          duration: 5000,
          onUndo: () => {
            toast.dismiss(id);
            const pending = pendingDeletes.current.get(item.publicId);
            if (pending) {
              clearTimeout(pending.timeoutId);
              pendingDeletes.current.delete(item.publicId);
              setHistory(prev => [item, ...prev]);
            }
          }
        }),
        { duration: 5000 }
      );
    };
    
    showUndoToast();
    
    const timeoutId = setTimeout(async () => {
      try {
        await fetch("/api/delete", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicId: item.publicId }),
        });
        pendingDeletes.current.delete(item.publicId);
      } catch {
        toast.error("Failed to delete");
        setHistory(prev => [item, ...prev]);
      }
    }, 5000);
    
    pendingDeletes.current.set(item.publicId, { item, timeoutId });
  }, []);

  return {
    history,
    setHistory,
    addToHistory,
    deleteFromHistory,
  };
}
