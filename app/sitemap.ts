import type { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://fxvelora.com"
  const lastModified = new Date()

  const routes = ["", "/about", "/services", "/faq", "/contact", "/terms", "/privacy", "/auth/login", "/auth/signup"]

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }))
}
