"use client";

import { motion } from "framer-motion";
import { BgService } from "@/types";

interface ServiceOption {
  id: BgService;
  name: string;
  description: string;
}

const SERVICES: readonly ServiceOption[] = [
  { id: "removebg", name: "Remove.bg", description: "General purpose" },
  { id: "photoroom", name: "PhotoRoom", description: "Objects & products" },
  { id: "slazzer", name: "Slazzer", description: "Complex backgrounds" },
] as const;

interface ServiceSelectorProps {
  value: BgService;
  onChange: (service: BgService) => void;
  disabled?: boolean;
}

export function ServiceSelector({ value, onChange, disabled }: ServiceSelectorProps) {
  const selectedIndex = SERVICES.findIndex(s => s.id === value);

  return (
    <div className="relative bg-blue-50 rounded-full p-1 border-2 border-blue-100">
      <div className="relative flex">
        <motion.div
          className="absolute top-0 bottom-0 bg-blue-900 rounded-full"
          initial={false}
          animate={{ left: `${selectedIndex * (100 / 3)}%` }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          style={{ width: `${100 / 3}%` }}
        />
        {SERVICES.map((service) => (
          <button
            key={service.id}
            onClick={() => onChange(service.id)}
            disabled={disabled}
            aria-pressed={value === service.id}
            className={`relative z-10 flex-1 px-6 py-3 rounded-full transition-colors text-center min-w-[160px] ${
              value === service.id
                ? "text-white"
                : "text-blue-900/70 hover:text-blue-900"
            } ${disabled ? "cursor-not-allowed" : ""}`}
          >
            <div className="text-sm font-semibold whitespace-nowrap">{service.name}</div>
            <div className={`text-xs whitespace-nowrap ${value === service.id ? "text-blue-200" : "text-blue-700"}`}>
              {service.description}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
