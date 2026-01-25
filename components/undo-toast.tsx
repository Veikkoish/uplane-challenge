"use client";

import { motion } from "framer-motion";
import { Undo2 } from "lucide-react";

interface UndoToastProps {
  message: string;
  onUndo: () => void;
  duration?: number;
}

export function UndoToast({ message, onUndo, duration = 5000 }: UndoToastProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="relative flex items-center gap-3 bg-slate-800 text-white pl-4 pr-2 py-2 rounded-full shadow-lg overflow-hidden min-w-[200px]"
    >
      {/* Countdown progress bar */}
      <motion.div
        className="absolute bottom-0 left-0 h-[3px] bg-amber-400"
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: duration / 1000, ease: "linear" }}
      />
      
      <span className="text-sm font-medium">{message}</span>
      
      <button
        onClick={onUndo}
        className="flex items-center gap-1.5 bg-white text-slate-800 hover:bg-slate-100 px-3 py-1.5 rounded-full text-sm font-medium transition-colors"
      >
        <Undo2 className="w-3.5 h-3.5" />
        Undo
      </button>
    </motion.div>
  );
}
