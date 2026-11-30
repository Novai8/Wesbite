"use client";

import { useRef } from "react";
import type { CategoryTab } from "@/lib/category-tabs";
import type { Category, Product } from "@/lib/types";

type Props = {
  tab: CategoryTab;
  products: Product[];
  shelves: Category[];
};

const BASE = "/videos/category";

export function CategoryShowcase(_props: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  return (
    <section className="category-showcase category-showcase-fullscreen" aria-labelledby="category-showcase-title">
      <video
        ref={videoRef}
        className="category-stage-video"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-label="Continuous electronics product showcase"
      >
        <source src={`${BASE}/electronics.webm`} type="video/webm" />
        <source src={`${BASE}/electronics.mp4`} type="video/mp4" />
      </video>
      <h1 id="category-showcase-title" className="category-fullscreen-title">
        Electronics
      </h1>
    </section>
  );
}
