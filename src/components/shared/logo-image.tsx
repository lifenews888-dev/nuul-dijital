"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Admin-uploaded logo with a safety net: if the file does not load (storage
 * hiccup, deleted upload), render the built-in lockup instead of a broken
 * image icon with its alt text.
 */
export function LogoImage({
  src,
  size,
  className,
  fallback,
}: {
  src: string;
  size: number;
  className?: string;
  fallback: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Nuul Digital"
      height={size}
      style={{ height: size, width: "auto" }}
      className={cn("w-auto object-contain", className)}
      onError={() => setFailed(true)}
      // An image that already failed before hydration never fires onError.
      ref={(el) => {
        if (el && el.complete && el.naturalWidth === 0) setFailed(true);
      }}
    />
  );
}
