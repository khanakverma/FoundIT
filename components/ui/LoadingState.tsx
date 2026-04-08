import * as React from "react";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";

interface LoadingStateProps {
  variant?: "spinner" | "skeleton" | "pulse";
  count?: number;
  className?: string;
}

const LoadingState = ({ variant = "spinner", count = 3, className }: LoadingStateProps) => {
  if (variant === "spinner") {
    return (
      <div className={cn("flex flex-col items-center justify-center p-12", className)}>
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-bold text-slate-500 animate-pulse">Loading...</p>
      </div>
    );
  }

  if (variant === "skeleton") {
    return (
      <div className={cn("flex flex-col gap-4", className)}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="bg-white h-24 rounded-2xl border border-slate-100 animate-pulse flex items-center p-4 gap-4">
            <div className="w-16 h-16 bg-slate-100 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-100 rounded w-1/4" />
              <div className="h-3 bg-slate-50 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("w-full h-24 bg-slate-50 rounded-2xl animate-pulse", className)} />
  );
};

export { LoadingState };
