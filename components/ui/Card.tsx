import * as React from "react";
import { motion, HTMLMotionProps } from "motion/react";
import { cn } from "../../lib/utils";

interface CardProps extends HTMLMotionProps<"div"> {
  variant?: "default" | "outline" | "glass";
  hover?: boolean;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", hover = false, ...props }, ref) => {
    const variants = {
      default: "bg-white border border-slate-200 shadow-sm",
      outline: "bg-transparent border border-slate-200",
      glass: "bg-white/70 backdrop-blur-md border border-white/20 shadow-xl",
    };

    return (
      <motion.div
        ref={ref}
        whileHover={hover ? { y: -4 } : undefined}
        className={cn(
          "rounded-3xl p-6 transition-all",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);

Card.displayName = "Card";

export { Card };
