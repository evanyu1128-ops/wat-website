"use client";

import { useEffect,useState } from "react";

export default function VehicleGallery({
  stockNo,
  heroImage
}:{
  stockNo:string;
  heroImage:string;
}) {

  const [images,setImages] =
    useState<any[]>([]);

  const [selected,setSelected] =
    useState(heroImage);

  useEffect(() => {

    async function load() {

      const r =
        await fetch(
          `/api/vehicle-images?stock_no=${stockNo}`
        );

      const d =
        await r.json();

      setImages(d || []);

      if (
        d &&
        d.length > 0
      ) {
        setSelected(
          d[0].image_url
        );
      }

    }

    load();

  }, [stockNo,heroImage]);

  return (
    <div>

      <img
        src={selected}
        alt="Vehicle"
        className="mb-4 w-full rounded-2xl"
      />

      <div className="grid grid-cols-3 gap-3">

        {images.map((img:any) => (

          <img
            key={img.id}
            src={img.image_url}
            alt={img.image_type}
            onClick={() =>
              setSelected(
                img.image_url
              )
            }
            className="cursor-pointer rounded-lg border border-zinc-700"
          />

        ))}

      </div>

    </div>
  );

}
