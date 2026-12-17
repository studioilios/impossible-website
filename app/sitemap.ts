import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const routes = [
    "",
    "/problem",
    "/features",
    "/rewards",
    "/athletes",
    "/compare",
    "/pricing",
    "/about",
    "/careers",
    "/contact",
    "/support",
    "/privacy",
    "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
    const now = new Date();
    return routes.map((route) => ({
        url: `${siteUrl}/impossible-ai${route}`,
        lastModified: now,
        changeFrequency: route === "" ? "weekly" : "monthly",
        priority: route === "" ? 1 : 0.7,
    }));
}
