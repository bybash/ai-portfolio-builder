"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export function IframeEmbed({
  src,
  title,
  aspectClassName,
  fitContent = false,
}: {
  src: string;
  title: string;
  aspectClassName: string;
  // Same-site pages only: grow the frame to the page's own height (re-measured
  // when it reflows), so players with controls under a 16:9 stage never scroll.
  // aspectClassName is the shape shown until the page has loaded.
  fitContent?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [height, setHeight] = useState<number | null>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let observer: ResizeObserver | null = null;

    const onLoad = () => {
      setLoaded(true);
      if (!fitContent) return;
      observer?.disconnect();
      try {
        const doc = frame.contentDocument;
        if (!doc?.documentElement) return;
        const update = () => setHeight(Math.ceil(doc.documentElement.getBoundingClientRect().height));
        update();
        observer = new ResizeObserver(update);
        observer.observe(doc.documentElement);
      } catch {
        // Cross-origin page: keep the fixed shape.
      }
    };

    frame.addEventListener("load", onLoad);
    // A same-site page can finish loading before this effect runs, so its load
    // event has already fired. Catch that case on the next frame.
    let raf = 0;
    try {
      const doc = frame.contentDocument;
      if (doc?.readyState === "complete" && doc.URL !== "about:blank") raf = requestAnimationFrame(onLoad);
    } catch {
      // Cross-origin page: the load listener handles it.
    }

    return () => {
      frame.removeEventListener("load", onLoad);
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [fitContent]);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-border shadow-brutal",
        height ? "" : aspectClassName
      )}
      // +2px for the 1px border on each side (border-box).
      style={height ? { height: height + 2 } : undefined}
    >
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-card">
          <div className="size-8 animate-spin rounded-full border border-border border-t-transparent" />
        </div>
      )}
      <iframe
        ref={frameRef}
        className="relative h-full w-full"
        src={src}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        // Embedded pages run in a sandbox: no top-level navigation, no forms,
        // no downloads. Scripts are allowed because video players need them.
        sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
        referrerPolicy="strict-origin-when-cross-origin"
        scrolling={height ? "no" : undefined}
      />
    </div>
  );
}
