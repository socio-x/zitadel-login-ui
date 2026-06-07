"use client";

import { useThemeConfig } from "@/lib/theme-hooks";
import { ReactNode } from "react";

export function BackgroundWrapper({ children, className = "" }: { children: ReactNode; className?: string }) {
  const themeConfig = useThemeConfig();

  const backgroundStyle = themeConfig.backgroundImage
    ? {
        backgroundImage: `url(${themeConfig.backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }
    : {};

  return (
    <div className={`branded-bg ${className}`} style={backgroundStyle}>
      {children}
    </div>
  );
}
