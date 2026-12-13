"use client";

import { useEffect, useState } from "react";

type GalleryImage = {
  id: string;
  image_url: string;
  image_type: string;
  sort_order: number;
  is_primary: boolean;
};

export default function VehicleGallery({
  stockNo,
  heroImage
}: {
  stockNo: string;
  heroImage: string;
}) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [selected, setSelected] = useState(heroImage);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setImages([]);
      setSelected(heroImage);

      try {
        const response = await fetch(
          `/api/public-vehicle-gallery?stock_no=${encodeURIComponent(stockNo)}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          return;
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.images)) {
          return;
        }

        const approved: GalleryImage[] = result.images.filter(
          (item: GalleryImage) =>
            typeof item.image_url === "string" &&
            item.image_url.length > 0
        );

        if (cancelled) return;

        setImages(approved);

        const primary = approved.find(
          image => image.is_primary
        );

        if (primary) {
          setSelected(primary.image_url);
        } else if (approved.length > 0) {
          setSelected(approved[0].image_url);
        }

      } catch {
        // Preserve existing hero image when gallery is unavailable.
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [stockNo, heroImage]);

  return (
    <section className="mb-8">
      <img
        src={selected}
        alt={`Vehicle ${stockNo}`}
        className="mb-4 aspect-video w-full rounded-2xl bg-zinc-900 object-cover"
      />

      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3 md:grid-cols-5">
          {images.map(image => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelected(image.image_url)}
              aria-label={`View ${image.image_type} image`}
              className={
                "overflow-hidden rounded-lg border-2 " +
                (selected === image.image_url
                  ? "border-blue-500"
                  : "border-zinc-700")
              }
            >
              <img
                src={image.image_url}
                alt={image.image_type}
                className="aspect-video w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {loading && (
        <p className="sr-only" role="status">
          Loading vehicle gallery
        </p>
      )}
    </section>
  );
}
