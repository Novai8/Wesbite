"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { CategoryTab } from "@/lib/category-tabs";
import type { Category, Product } from "@/lib/types";

type Props = {
  tab: CategoryTab;
  products: Product[];
  shelves: Category[];
};

const BASE = "/videos/category";
const VIDEO_SECONDS_PER_PRODUCT = 10.0417;
const CLIPS = [
  { poster: `${BASE}/laptop-poster.jpg`, label: "Laptop" },
  { poster: `${BASE}/phone-poster.jpg`, label: "Phone" },
  { poster: `${BASE}/watch-poster.jpg`, label: "Watch" },
] as const;

/**
 * The three product sequences are already combined into one continuous video.
 * Their matching boundary frames are intentional, so playback must never seek
 * backwards early, insert poster holds, or change playbackRate.
 */
function clipAtTime(time: number): number {
  return Math.min(
    CLIPS.length - 1,
    Math.max(0, Math.floor(time / VIDEO_SECONDS_PER_PRODUCT)),
  );
}

export function CategoryShowcase({ tab, products, shelves }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [clipIndex, setClipIndex] = useState(0);

  const jumpTo = useCallback((index: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = index * VIDEO_SECONDS_PER_PRODUCT;
    setClipIndex(index);
    void video.play().catch(() => undefined);
  }, []);

  const step = useCallback((direction: 1 | -1) => {
    const video = videoRef.current;
    if (!video) return;
    const current = clipAtTime(video.currentTime);
    jumpTo((current + direction + CLIPS.length) % CLIPS.length);
  }, [jumpTo]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const next = clipAtTime(video.currentTime);
    setClipIndex((previous) => previous === next ? previous : next);
  }, []);

  const firstShelf = shelves[0];

  return (
    <section className="category-showcase" aria-labelledby="category-showcase-title">
      <div className="category-stage">
        <video
          ref={videoRef}
          className="category-stage-video"
          poster={CLIPS[0].poster}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-label="Continuous laptop, smartphone and smartwatch product showcase"
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => jumpTo(0)}
        >
          <source src={`${BASE}/electronics.webm`} type="video/webm" />
          <source src={`${BASE}/electronics.mp4`} type="video/mp4" />
        </video>

        <div className="category-stage-scrim" aria-hidden="true" />

        <div className="category-stage-top">
          <div className="category-stage-title" role="group" aria-label="Category">
            <button
              type="button"
              className="category-arrow"
              onClick={() => step(-1)}
              aria-label="Previous product"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
                <path d="M15 5 8 12l7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <h2 id="category-showcase-title" className="category-stage-word">
              Electronics
            </h2>
            <button
              type="button"
              className="category-arrow"
              onClick={() => step(1)}
              aria-label="Next product"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
                <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <p className="category-stage-now" aria-live="polite">
            <span className="category-stage-now-label">Now showing</span>
            <span>{CLIPS[clipIndex].label}</span>
            <span className="category-stage-count">
              {clipIndex + 1} / {CLIPS.length}
            </span>
          </p>
        </div>

        <div className="category-stage-dots" role="tablist" aria-label="Showcase product">
          {CLIPS.map((clip, index) => (
            <button
              key={clip.label}
              type="button"
              role="tab"
              aria-selected={index === clipIndex}
              aria-label={`Show ${clip.label}`}
              className="category-dot"
              data-active={index === clipIndex ? "true" : "false"}
              onClick={() => jumpTo(index)}
            />
          ))}
        </div>
      </div>

      <div className="container-page category-showcase-body">
        <header className="category-showcase-head">
          <p className="eyebrow">{shelves.length} shelves</p>
          <h1 className="category-showcase-name">{tab.name}</h1>
          <p className="category-showcase-blurb">{tab.blurb}</p>
          <ul className="category-shelf-chips">
            {shelves.map((shelf) => (
              <li key={shelf.slug}>
                <Link href={`/discover?category=${shelf.slug}`}>{shelf.name}</Link>
              </li>
            ))}
          </ul>
        </header>

        {products.length > 0 ? (
          <div className="category-product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="category-empty">
            Nothing approved on these shelves yet.{" "}
            <Link href="/discover">Open the full catalogue</Link>.
          </p>
        )}

        {firstShelf ? (
          <p className="category-showcase-foot">
            Every record below is approved, has a source price and a stated reason.{" "}
            <Link href={`/discover?category=${firstShelf.slug}`}>
              Browse {firstShelf.name} on Discover
            </Link>
            .
          </p>
        ) : null}
      </div>
    </section>
  );
}
