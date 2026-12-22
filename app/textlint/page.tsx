import { createPageMetadata } from "components/seo"
import { TextlintTool } from "components/textlint-checker"
import { ToolArticle } from "components/tool-article"

export const metadata = createPageMetadata({
  title: "文章校正（textlint）- 日本語の誤用・表記をチェック",
  description:
    "日本語の文章をtextlintでオンライン校正。ら抜き言葉、二重否定、助詞の重複、冗長表現、文体の混在を検出し、一部は自動修正。Markdown対応、文章はサーバーへ送信しない。",
  path: "/textlint/",
})

const Page = () => (
  <ToolArticle href="/textlint/">
    <TextlintTool />
  </ToolArticle>
)

export default Page
