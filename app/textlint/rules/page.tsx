import Link from "next/link"
import { FC } from "react"
import {
  absoluteUrl,
  createPageMetadata,
  siteName,
  siteUrl,
} from "components/seo"
import { ruleDocs } from "components/textlint-rule-docs"
import {
  proofreadRules,
  ruleCategories,
  ruleHref,
  rulesInCategory,
} from "components/textlint-rules"

const ruleIds = Object.keys(proofreadRules)

export const metadata = createPageMetadata({
  title: "textlintの日本語ルール一覧 - 理由と直し方を例文で解説",
  description: `文章校正で使えるtextlintの日本語ルール${ruleIds.length}種類を解説。ら抜き言葉、助詞の重複、表記ゆれ、スペース、JTFスタイル、AI文章の特徴について、検出する理由と直し方を例文付きで紹介。`,
  path: "/textlint/rules/",
})

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "textlintの日本語ルール一覧",
    numberOfItems: ruleIds.length,
    itemListElement: ruleIds.map((ruleId, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: proofreadRules[ruleId].label,
      url: absoluteUrl(ruleHref(ruleId)),
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: siteName, item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "文章校正（textlint）",
        item: absoluteUrl("/textlint/"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "ルール一覧",
        item: absoluteUrl("/textlint/rules/"),
      },
    ],
  },
]

const Page: FC = () => (
  <div className="toolPage">
    <script
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      type="application/ld+json"
    />
    <header className="toolHeader">
      <nav aria-label="パンくず" className="breadcrumb">
        <ol>
          <li>
            <Link href="/">Restring</Link>
          </li>
          <li>
            <Link href="/textlint/">文章校正（textlint）</Link>
          </li>
          <li aria-current="page">ルール一覧</li>
        </ol>
      </nav>
      <h1>textlintの日本語ルール一覧</h1>
      <p className="lead">
        <Link href="/textlint/">文章校正</Link>で使える{ruleIds.length}
        種類のルール。検出する内容、理由、直し方をルールごとに解説。
      </p>
    </header>
    {ruleCategories.map((category) => (
      <section className="articleSection" id={category.id} key={category.id}>
        <h2>{category.label}</h2>
        <p>{category.description}</p>
        <div className="faqList">
          {rulesInCategory(category.id).map((ruleId) => (
            <section className="faqItem" key={ruleId}>
              <h3>
                <Link href={ruleHref(ruleId)}>
                  {proofreadRules[ruleId].label}
                </Link>
              </h3>
              <p>{ruleDocs[ruleId].summary}</p>
            </section>
          ))}
        </div>
      </section>
    ))}
  </div>
)

export default Page
