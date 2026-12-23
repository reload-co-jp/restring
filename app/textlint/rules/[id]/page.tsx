import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  absoluteUrl,
  createPageMetadata,
  siteName,
  siteUrl,
} from "components/seo"
import { ruleDocs, ruleSource } from "components/textlint-rule-docs"
import {
  proofreadRules,
  ruleCategories,
  ruleHref,
  rulesInCategory,
} from "components/textlint-rules"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  Object.keys(proofreadRules).map((id) => ({ id }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { id } = await params
  const rule = proofreadRules[id]
  if (!rule) return {}
  return createPageMetadata({
    title: `${rule.label} - textlintルール解説`,
    description: `${ruleDocs[id].summary}${ruleDocs[id].advice}`,
    path: ruleHref(id),
  })
}

const Page = async ({ params }: Props) => {
  const { id } = await params
  const rule = proofreadRules[id]
  if (!rule) notFound()

  const doc = ruleDocs[id]
  const source = ruleSource(id)
  const category = ruleCategories.find((item) => item.id === rule.category)
  const related = rulesInCategory(rule.category).filter((item) => item !== id)
  const url = absoluteUrl(ruleHref(id))

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: `${rule.label} - textlintルール解説`,
      description: doc.summary,
      url,
      inLanguage: "ja",
      isPartOf: { "@type": "WebSite", name: siteName, url: siteUrl },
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
        { "@type": "ListItem", position: 4, name: rule.label, item: url },
      ],
    },
  ]

  return (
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
            <li>
              <Link href="/textlint/rules/">ルール一覧</Link>
            </li>
            <li aria-current="page">{rule.label}</li>
          </ol>
        </nav>
        <h1>{rule.label}</h1>
        <p className="lead">{doc.summary}</p>
        <p>
          <Link href="/textlint/">文章校正で試す</Link>
        </p>
      </header>
      <section className="articleSection">
        <h2>例</h2>
        <div className="ruleExamples">
          <div className="ruleExample ruleExampleNg">
            <h3>指摘される文</h3>
            <pre>{(doc.ngDisplay ?? doc.ng).trimEnd()}</pre>
          </div>
          <div className="ruleExample">
            <h3>修正後の文</h3>
            <pre>{doc.ok.trimEnd()}</pre>
          </div>
        </div>
      </section>
      <div className="articleGrid">
        <section className="articleSection">
          <h2>指摘する理由</h2>
          <p>{doc.reason}</p>
        </section>
        <section className="articleSection">
          <h2>直し方</h2>
          <p>{doc.advice}</p>
        </section>
      </div>
      <section className="articleSection">
        <h2>文章校正での扱い</h2>
        <ul>
          <li>
            {rule.optional
              ? "初期状態は無効。ルールの一覧で選ぶと有効になる。"
              : "初期状態で有効。不要な場合はルールの一覧で外せる。"}
          </li>
          <li>
            {doc.fixable
              ? "自動修正に対応。"
              : "自動修正には対応しない。指摘を見て手動で直す。"}
          </li>
          {doc.note && <li>{doc.note}</li>}
        </ul>
      </section>
      <section className="articleSection">
        <h2>手元のtextlintで使うには</h2>
        <div className="shellList">
          <div className="shellItem">
            <p>インストール</p>
            <span>必要環境: Node.js</span>
            <pre>
              <code>{`npm install -D textlint ${source.packageName}`}</code>
            </pre>
          </div>
          <div className="shellItem">
            <p>.textlintrc.json</p>
            {source.isPreset && (
              <span>プリセットに含まれる他のルールも有効になる</span>
            )}
            <pre>
              <code>{JSON.stringify({ rules: source.config }, null, 2)}</code>
            </pre>
          </div>
        </div>
        <p>
          <a
            href={`https://www.npmjs.com/package/${source.packageName}`}
            rel="noreferrer"
            target="_blank"
          >
            {source.packageName}（npm）
          </a>
        </p>
      </section>
      {related.length > 0 && (
        <section className="articleSection">
          <h2>{category?.label}の他のルール</h2>
          <ul>
            {related.map((ruleId) => (
              <li key={ruleId}>
                <Link href={ruleHref(ruleId)}>
                  {proofreadRules[ruleId].label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export default Page
