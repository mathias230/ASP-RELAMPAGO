import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Card({
  className,
  children,
  glowColor = "none",
}: {
  className?: string;
  children: React.ReactNode;
  glowColor?: "none" | "blue" | "purple" | "cyan";
}) {
  const glowMap = {
    none: "",
    blue: "hover:border-neonBlue/50 hover:shadow-neon",
    purple: "hover:border-neonPurple/50 hover:shadow-neonPurple",
    cyan: "hover:border-neonCyan/50 hover:shadow-[0_0_15px_rgba(0,255,255,0.6)]",
  };

  return (
    <div
      className={cn(
        "glass rounded-2xl p-6 transition-all duration-300 relative overflow-hidden group border border-white/5",
        glowMap[glowColor],
        className
      )}
    >
      {/* Subtle overlay gradient on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      {children}
    </div>
  );
}
