"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

export type Announcement = { kind: string; title: string; description: string; href: string };

// How long the outgoing text takes to fold away (matches flap-out in globals.css).
const FOLD_MS = 220;

// The strip waits for the header: while the hero plays on a fresh load of the
// home page, html has .hero-playing and the header shows only its logo (see
// motion.tsx). Both come in when that class goes.
function subscribeHeader(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}
const headerShown = () => !document.documentElement.classList.contains("hero-playing");
const headerShownOnServer = () => false;

// Each character in its own span, so they can flap into place one after
// another. Words stay unbroken; `start` continues the stagger from earlier text.
function Flaps({ text, start = 0 }: { text: string; start?: number }) {
  let i = start;
  return text.split(" ").map((word, w) => (
    <span key={w}>
      {w > 0 && " "}
      <span className="inline-block whitespace-nowrap">
        {[...word].map((c, k) => (
          <span key={k} data-flap-char="" style={{ "--i": i++ } as CSSProperties}>
            {c}
          </span>
        ))}
      </span>
    </span>
  ));
}

// The text of one item. With `flaps`, the label and title flap in and the
// description fades in.
function Body({ item, badgeText, flaps }: { item: Announcement; badgeText: string; flaps: boolean }) {
  const label = `${badgeText} ${item.kind}`;
  return (
    <>
      <span className="block font-mono text-[10px] font-semibold tracking-wider text-primary uppercase">
        {flaps ? <Flaps text={label} /> : label}
      </span>
      <span className="line-clamp-2 text-[13px] leading-snug font-semibold text-foreground transition-colors group-hover:text-primary">
        {flaps ? <Flaps text={item.title} start={label.length} /> : item.title}
      </span>
      <span
        data-flap-fade={flaps ? "" : undefined}
        className="mt-0.5 line-clamp-2 block text-xs leading-snug text-muted-foreground"
      >
        {item.description}
      </span>
    </>
  );
}

// Same padding, badge slot and dot gutter as the card, so text wraps alike.
const ROW = "flex items-center gap-3 py-2 pr-8 pl-2";

export function AnnouncementTicker({
  items,
  seconds,
  badge,
  badgeText,
}: {
  items: Announcement[];
  seconds: number;
  badge: ReactNode;
  badgeText: string;
}) {
  const shown = useSyncExternalStore(subscribeHeader, headerShown, headerShownOnServer);
  const [index, setIndex] = useState(0);
  const [folding, setFolding] = useState(false);
  const [paused, setPaused] = useState(false);
  // Only the very first flap waits a moment for the strip to fade in.
  const [cycled, setCycled] = useState(false);
  const [height, setHeight] = useState<number | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const show = useCallback(
    (next: number) => {
      setFolding(true);
      window.setTimeout(() => {
        setIndex(next % items.length);
        setCycled(true);
        setFolding(false);
      }, FOLD_MS);
    },
    [items.length],
  );

  useEffect(() => {
    if (!shown || items.length < 2 || paused || folding) return;
    const timer = window.setTimeout(() => show(index + 1), seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [shown, index, paused, folding, items.length, seconds, show]);

  // The card follows its content's height, animated in CSS.
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const observer = new ResizeObserver(() => setHeight(body.offsetHeight));
    observer.observe(body);
    return () => observer.disconnect();
  }, []);

  const item = items[index];
  return (
    <div
      data-announce=""
      data-shown={shown ? "" : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative w-full max-w-sm"
    >
      {/* Room for the tallest item, so switching never moves the page. */}
      <div aria-hidden className="invisible grid">
        {items.map((it, i) => (
          <div key={i} className={cn(ROW, "col-start-1 row-start-1")}>
            <span className="shrink-0">{badge}</span>
            <span className="min-w-0 flex-1">
              <Body item={it} badgeText={badgeText} flaps={false} />
            </span>
          </div>
        ))}
      </div>

      <div
        style={height ? { height } : undefined}
        className="absolute inset-x-0 top-0 overflow-hidden rounded-2xl bg-linear-to-l from-primary/12 via-accent-1/8 to-transparent transition-[height] duration-300 ease-out"
      >
        <div ref={bodyRef}>
          <Link href={item.href} className={cn(ROW, "group rounded-2xl text-left outline-offset-[-2px]")}>
            <span className="shrink-0 transition-transform group-hover:-translate-y-0.5">{badge}</span>
            <span className="min-w-0 flex-1">
              <span className="sr-only">{`${badgeText} ${item.kind}: ${item.title}. ${item.description}`}</span>
              {/* Re-keyed when the header shows, so the first item flaps in then. */}
              <span
                key={`${index}-${shown}`}
                aria-hidden
                data-flap-text=""
                data-folding={folding ? "" : undefined}
                style={{ "--flap-delay": cycled ? "0ms" : "250ms" } as CSSProperties}
                className="block"
              >
                <Body item={item} badgeText={badgeText} flaps />
              </span>
            </span>
          </Link>
        </div>
        {items.length > 1 && (
          <span className="absolute top-3 right-2.5 flex flex-col gap-1">
            {items.map((it, i) => (
              <button
                key={it.href + i}
                type="button"
                aria-label={`Show ${i + 1} of ${items.length}: ${it.kind}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => i !== index && !folding && show(i)}
                className="group/dot p-0.5"
              >
                <span
                  className={cn(
                    "block size-1.5 transition-colors",
                    i === index ? "bg-primary" : "bg-foreground/20 group-hover/dot:bg-foreground/40",
                  )}
                />
              </button>
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
