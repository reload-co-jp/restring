import Link from "next/link"
import { createPageMetadata } from "components/seo"
import { TextlintTool } from "components/textlint-checker"
import {
  proofreadRules,
  ruleCategories,
  rulesInCategory,
} from "components/textlint-rules"
import { ToolArticle } from "components/tool-article"

export const metadata = createPageMetadata({
  title: "文章校正（textlint）- 日本語の誤用・表記をチェック",
  description:
    "日本語の文章をtextlintでオンライン校正。ら抜き言葉、二重否定、助詞の重複、冗長表現、文体の混在を検出し、一部は自動修正。JTFスタイルやAI文章のルールも選択可能。Markdown対応、文章はサーバーへ送信しない。",
  path: "/textlint/",
})

const Page = () => (
  <ToolArticle href="/textlint/">
    <TextlintTool />
    <section className="articleSection">
      <h2>ルールの解説</h2>
      <p>
        {Object.keys(proofreadRules).length}
        種類のルールについて、検出する内容、理由、直し方を例文付きで解説。
      </p>
      <ul>
        {ruleCategories.map((category) => (
          <li key={category.id}>
            <Link href={`/textlint/rules/#${category.id}`}>
              {category.label}（{rulesInCategory(category.id).length}件）
            </Link>
            : {category.description}
          </li>
        ))}
      </ul>
    </section>
  </ToolArticle>
)

export default Page
