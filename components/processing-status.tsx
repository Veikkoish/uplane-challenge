"use client";

import { motion } from "framer-motion";
import { useEffect, useState, useMemo } from "react";
import { ProcessingStage } from "@/types";

// Internal display stages for visual feedback (simulated timing)
type DisplayStage = "uploading" | "removing-bg" | "flipping" | "finishing";

interface ProcessingStatusProps {
  stage: ProcessingStage;
}

function WaveDots() {
  const dots = 12;
  
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: dots }).map((_, i) => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full bg-blue-800"
          animate={{
            y: [0, -8, 0],
            opacity: [0.3, 1, 0.3],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.08,
          }}
        />
      ))}
    </div>
  );
}

export function ProcessingStatus({ stage }: ProcessingStatusProps) {
  const [displayStage, setDisplayStage] = useState<DisplayStage>("uploading");
  const [timerComplete, setTimerComplete] = useState(false);
  
  const reallyDone = stage === "done";
  
  useEffect(() => {
    setDisplayStage("uploading");
    setTimerComplete(false);
    
    const timers: NodeJS.Timeout[] = [];
    
    timers.push(setTimeout(() => setDisplayStage("removing-bg"), 1000));
    timers.push(setTimeout(() => setDisplayStage("flipping"), 5000));
    timers.push(setTimeout(() => {
      setDisplayStage("finishing");
      setTimerComplete(true);
    }, 6000));
    
    return () => timers.forEach(t => clearTimeout(t));
  }, []);
  
  const label = useMemo(() => {
    if (timerComplete && !reallyDone) {
      return "Finishing...";
    }
    
    switch (displayStage) {
      case "uploading": return "Uploading...";
      case "removing-bg": return "Removing Background...";
      case "flipping": return "Flipping...";
      case "finishing": return "Finishing...";
      default: return "Processing...";
    }
  }, [displayStage, timerComplete, reallyDone]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center gap-5"
    >
      <WaveDots />
      
      <motion.p
        key={label}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="text-sm font-medium text-blue-900"
      >
        {label}
      </motion.p>
    </motion.div>
  );
}
