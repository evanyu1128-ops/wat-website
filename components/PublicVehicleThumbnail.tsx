"use client";

import { useEffect, useState } from "react";

type Props = {
  stockNo: string;
  fallback: string;
  alt: string;
  className?: string;
};

export default function PublicVehicleThumbnail({
  stockNo,
  fallback,
  alt,
  className = ""
}: Props) {
  const [src, setSrc] = useState(fallback);

  useEffect(() => {
    let cancelled = false;

    setSrc(fallback);

    async function load() {
      try {
        const response = await fetch(
          `/api/public-vehicle-gallery?stock_no=${encodeURIComponent(stockNo)}`,
          { cache: "no-store" }
        );

        if (!response.ok) return;

        const result = await response.json();

        if (
          !cancelled &&
          result.success === true &&
          typeof result.primary_image_url === "string" &&
          result.primary_image_url.length > 0
        ) {
          setSrc(result.primary_image_url);
        }
      } catch {
        // Preserve the existing hero image.
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [stockNo, fallback]);

  return (
    <img
      src={src}
      alt={alt}
      className={`block h-full w-full object-cover ${className}`}
      loading="lazy"
      onError={() => setSrc(fallback)}
    />
  );
}
