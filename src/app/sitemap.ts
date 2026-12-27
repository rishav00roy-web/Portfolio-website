import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/schema";

/** Bump this when the words on the pages change. A fresh date on every build teaches crawlers to ignore it. */
const CONTENT_UPDATED = new Date("2026-12-28");
const NIGHT = join(process.cwd(), "public/night");
const pagesIn = (folder: string) => readdirSync(join(NIGHT, folder)).filter((f) => f.endsWith(".html") && f !== "index.html");

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({ url: `${SITE_URL}${path}`, lastModified: CONTENT_UPDATED, priority });
  return [
    page("/", 1),
    page("/atelier", 0.9),
    page("/work/index.html", 0.8),
    ...pagesIn(".")
      .filter((f) => f.startsWith("case-"))
      .map((f) => page(`/${f}`, 0.8)),
    ...pagesIn("work").map((f) => page(`/work/${f}`, 0.6)),
  ];
}
