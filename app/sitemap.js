import { prisma } from "../lib/prisma.js";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

const SITE_URL = "https://snoyav.ru";
const staticDate = new Date("2026-03-26T00:00:00.000Z");

export default async function sitemap() {
  const staticPages = [
    "",
    "/archive",
    "/about",
    "/how",
    "/pricing",
    "/contacts",
    "/analysis",
  ];

  const staticUrls = staticPages.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: staticDate,
  }));

  try {
    const dreams = await prisma.dream.findMany({
      where: {
        isPublic: true,
      },
      select: {
        id: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const dreamUrls = dreams.map((dream) => ({
      url: `${SITE_URL}/archive/${dream.id}`,
      lastModified: dream.createdAt || staticDate,
    }));

    return [...staticUrls, ...dreamUrls];
  } catch (error) {
    console.error("Sitemap error:", error);
    return staticUrls;
  }
}