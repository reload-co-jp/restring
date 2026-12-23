import { MetadataRoute } from "next"
import { toolLinks } from "components/tool-links"
import { absoluteUrl } from "components/seo"
import { terms } from "components/glossary"
import { proofreadRules, ruleHref } from "components/textlint-rules"

export const dynamic = "force-static"

const lastModified = new Date(
  process.env.NEXT_PUBLIC_SITE_UPDATED_AT ?? "2026-10-15"
)

const sitemap = (): MetadataRoute.Sitemap => [
  {
    url: absoluteUrl("/"),
    changeFrequency: "weekly",
    priority: 1,
    lastModified,
  },
  ...toolLinks.map((tool) => ({
    url: absoluteUrl(tool.href),
    changeFrequency: "monthly" as const,
    priority: 0.8,
    lastModified,
  })),
  {
    url: absoluteUrl("/glossary/"),
    changeFrequency: "monthly",
    priority: 0.6,
    lastModified,
  },
  ...terms.map((item) => ({
    url: absoluteUrl(`/glossary/${item.id}/`),
    changeFrequency: "monthly" as const,
    priority: 0.5,
    lastModified,
  })),
  {
    url: absoluteUrl("/textlint/rules/"),
    changeFrequency: "monthly",
    priority: 0.6,
    lastModified,
  },
  ...Object.keys(proofreadRules).map((ruleId) => ({
    url: absoluteUrl(ruleHref(ruleId)),
    changeFrequency: "monthly" as const,
    priority: 0.5,
    lastModified,
  })),
]

export default sitemap
