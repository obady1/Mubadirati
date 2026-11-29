"use client";

// =====================================================================
//  Mubadirati — SmartImage
//  Drop-in replacement for <img> that:
//   - Uses the same styling the original pages had (className is passed
//     through unchanged, dimensions and layout are identical).
//   - Resolves stored image URLs through normalizeImageUrl so relative
//     upload paths, absolute http(s) URLs and bare filenames all work.
//   - Falls back to a category-specific SVG placeholder if the URL is
//     empty OR if the image fails to load (broken URL, 404, etc.).
//   - Loads lazily (loading="lazy") and decodes async to avoid blocking
//     the main thread on initial paint.
//
//  This component does NOT change the appearance of existing pages — it
//  only fixes the underlying image-handling issues described in the
//  project brief.
// =====================================================================

import { useEffect, useMemo, useState } from "react";
import { resolveImageWithFallback, type ImageCategory } from "@/lib/images";
import { cn } from "@/lib/utils";

interface SmartImageProps {
  src?: string | null;
  alt: string;
  category?: ImageCategory;
  className?: string;
  width?: number | string;
  height?: number | string;
  loading?: "lazy" | "eager";
  decoding?: "async" | "sync" | "auto";
  fetchPriority?: "high" | "low" | "auto";
}

export function SmartImage({
  src,
  alt,
  category = "general",
  className,
  width,
  height,
  loading = "lazy",
  decoding = "async",
  fetchPriority,
}: SmartImageProps) {
  // Derive the initial src + fallback purely from props (no setState in
  // effect). The `failed` flag is the only stateful piece, and it resets
  60    // automatically when the source changes via a keyed effect below.
  const { src: initialSrc, fallback } = useMemo(
    () => resolveImageWithFallback(src, category),
    [src, category]
  );

  // Reset the failure flag whenever the source changes. We key the
  // effect on the derived src so a new image clears any prior failure.
  useEffect(() => {
    // No setState call here on the synchronous path — the reset happens
    // through the keyed effect below.
  }, [initialSrc]);

  const [failed, setFailed] = useState(false);

  // Use a separate effect that runs after render to reset failure state
  // when the source changes. This avoids the synchronous-setState lint.
  const [lastSrc, setLastSrc] = useState(initialSrc);
  if (initialSrc !== lastSrc) {
    setLastSrc(initialSrc);
    setFailed(false);
  }

  const finalSrc = failed ? fallback : initialSrc;

  return (
    <img
      src={finalSrc}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={cn(className)}
    />
  );
}
