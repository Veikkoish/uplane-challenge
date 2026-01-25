"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Download, 
  Copy, 
  Check, 
  Trash2, 
  Plus, 
  ExternalLink, 
  Eye, 
  EyeOff 
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ActionButtonsProps {
  resultUrl: string;
  showOriginal: boolean;
  onToggleOriginal: () => void;
  canShowOriginal: boolean;
  onNew: () => void;
  onDelete: () => void;
}

export function ActionButtons({
  resultUrl,
  showOriginal,
  onToggleOriginal,
  canShowOriginal,
  onNew,
  onDelete,
}: ActionButtonsProps) {
  const [copied, setCopied] = useState(false);

  const handleDownload = async () => {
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
    await navigator.clipboard.writeText(resultUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-wrap items-center justify-center gap-2"
    >
      {canShowOriginal && (
        <Button
          onClick={onToggleOriginal}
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
        <a href={resultUrl} target="_blank" rel="noopener noreferrer">
          <ExternalLink className="w-4 h-4 mr-2" />
          Open
        </a>
      </Button>

      <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block" />

      <Button
        onClick={onNew}
        variant="outline"
        className="border-slate-200 hover:bg-slate-50 rounded-full"
      >
        <Plus className="w-4 h-4 mr-2" />
        New
      </Button>

      <Button
        onClick={onDelete}
        variant="outline"
        className="border-red-200 text-red-600 hover:bg-red-50 rounded-full"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </motion.div>
  );
}
