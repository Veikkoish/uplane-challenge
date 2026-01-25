"use client";

import { motion } from "framer-motion";
import { Eye, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HistoryItem } from "@/types";

interface HistoryGridProps {
  items: HistoryItem[];
  onLoad: (item: HistoryItem) => void;
  onDelete: (item: HistoryItem) => void;
}

export function HistoryGrid({ items, onLoad, onDelete }: HistoryGridProps) {
  if (items.length === 0) return null;

  return (
    <motion.div
      className="mt-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
    >
      <h3 className="text-sm font-medium text-slate-500 mb-4">History</h3>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {items.map((item, index) => (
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
                onClick={() => onLoad(item)}
                className="bg-blue-900 text-white hover:bg-blue-950 rounded-full h-8 w-8 p-0"
              >
                <Eye className="w-3 h-3" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDelete(item)}
                className="bg-white border-red-200 text-red-600 hover:bg-red-50 rounded-full h-8 w-8 p-0"
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
