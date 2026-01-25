"use client";

import { motion } from "framer-motion";
import { ServiceSelector } from "@/components/service-selector";
import { BgService } from "@/types";

interface HeaderProps {
  bgService: BgService;
  setBgService: (service: BgService) => void;
  disabled: boolean;
}

export function Header({ bgService, setBgService, disabled }: HeaderProps) {
  return (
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
      <ServiceSelector
        value={bgService}
        onChange={setBgService}
        disabled={disabled}
      />
    </motion.div>
  );
}
