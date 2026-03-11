import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  glow?: boolean;
};

export const NeonButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", glow = true, children, ...props }, ref) => {
    const baseClass =
      "relative inline-flex items-center justify-center font-bold px-6 py-2 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group";

    const variants = {
      primary: "bg-neonBlue/10 text-neonBlue border border-neonBlue",
      secondary: "bg-neonPurple/10 text-neonPurple border border-neonPurple",
      danger: "bg-red-500/10 text-red-500 border border-red-500",
      ghost: "bg-transparent text-gray-300 hover:text-white hover:bg-white/5",
    };

    const glows = {
      primary: "hover:bg-neonBlue hover:text-black hover:shadow-neon",
      secondary: "hover:bg-neonPurple hover:text-white hover:shadow-neonPurple",
      danger: "hover:bg-red-500 hover:text-white hover:shadow-[0_0_15px_rgba(239,68,68,0.7)]",
      ghost: "",
    };

    return (
      <button
        ref={ref}
        className={cn(baseClass, variants[variant], glow && glows[variant], className)}
        {...props}
      >
        <span className="relative z-10 flex items-center gap-2">{children}</span>
        {glow && variant !== "ghost" && (
          <span
            className={cn(
              "absolute inset-0 block rounded-lg blur-md opacity-0 group-hover:opacity-40 transition-opacity duration-300",
              variant === "primary" && "bg-neonBlue",
              variant === "secondary" && "bg-neonPurple",
              variant === "danger" && "bg-red-500"
            )}
          />
        )}
      </button>
    );
  }
);

NeonButton.displayName = "NeonButton";
