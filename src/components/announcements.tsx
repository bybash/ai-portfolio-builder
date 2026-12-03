import type { AnnouncementItem, SiteConfig } from "@site-config";

import { AnnouncementTicker, type Announcement } from "@/components/announcement-ticker";
import { PixelLogo } from "@/components/pixel-logo-mark";
import { pixelBadgeRows } from "@/lib/pixel-font";
import { prisma } from "@/lib/prisma";

// Badge colours when the site has no pixel logo to borrow them from.
const BADGE_COLORS = ["#22b8f0", "#4b4ef0", "#8b3fe6", "#e0559a", "#f39a3c"];
const DAY_MS = 24 * 60 * 60 * 1000;

function firstSentence(text: string) {
  return text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
}

async function resolve(item: AnnouncementItem, blogOn: boolean): Promise<Announcement | null> {
  if (!("from" in item)) return item;
  if (!blogOn) return null;
  const post = await prisma.post.findFirst({
    where: { status: "published" },
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
    select: { slug: true, title: true, summary: true, publishedAt: true },
  });
  if (!post) return null;
  if (item.maxAgeDays && post.publishedAt && Date.now() - post.publishedAt.getTime() > item.maxAgeDays * DAY_MS) {
    return null;
  }
  return {
    kind: item.kind,
    title: item.title ?? post.title,
    description: item.description ?? firstSentence(post.summary),
    href: `/blog/${post.slug}`,
  };
}

// The items from site.config.ts (announcements) that have something to show.
// Pass the merged settings and features (getSite() and getFeatures()).
export async function resolveAnnouncements(site: SiteConfig, features: { blog: boolean }) {
  const shown = await Promise.all(site.announcements.items.map((item) => resolve(item, features.blog)));
  return shown.filter((i): i is Announcement => i !== null);
}

// The announcement strip, for items from resolveAnnouncements(). Renders
// nothing without items.
export function Announcements({ items, site, className }: { items: Announcement[]; site: SiteConfig; className?: string }) {
  if (items.length === 0) return null;
  const { badge, seconds } = site.announcements;
  const colors = site.person.logoPixel?.colors ?? BADGE_COLORS;
  return (
    <div className={className}>
      <AnnouncementTicker
        items={items}
        seconds={seconds}
        badgeText={badge}
        badge={<PixelLogo rows={pixelBadgeRows(badge)} colors={colors} depth={2} lighter={0.25} className="size-12" />}
      />
    </div>
  );
}
