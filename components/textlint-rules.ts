export type ProofreadFormat = "text" | "markdown"
export type ProofreadStyle = "auto" | "ですます" | "である"

export type ProofreadOptions = {
  format: ProofreadFormat
  style: ProofreadStyle
  enabledRules: string[]
}

export type ProofreadIssue = {
  ruleId: string
  message: string
  line: number
  column: number
  range: [number, number]
  fix?: { range: [number, number]; text: string }
}

export type ProofreadResult = { issues: ProofreadIssue[]; fixed: string }

export type ProofreadRequest = {
  id: number
  text: string
  options: ProofreadOptions
}

export type ProofreadResponse =
  { id: number; result: ProofreadResult } | { id: number; error: string }

export type RuleCategoryId =
  | "readability"
  | "grammar"
  | "notation"
  | "character"
  | "spacing"
  | "jtf"
  | "ai"

export const ruleCategories: {
  id: RuleCategoryId
  label: string
  description: string
}[] = [
  {
    id: "readability",
    label: "読みやすさ",
    description:
      "文の長さ、読点の数、二重否定、冗長表現など、読みにくい文を検出。",
  },
  {
    id: "grammar",
    label: "文法・誤用",
    description: "ら抜き言葉、助詞の重複、文体の混在など、文法上の誤りを検出。",
  },
  {
    id: "notation",
    label: "表記",
    description:
      "句点、数字、漢字とひらがなの使い分けなど、表記の不統一を検出。",
  },
  {
    id: "character",
    label: "文字・記号",
    description:
      "半角カタカナ、ゼロ幅スペース、分解された濁点など、不適切な文字を検出。",
  },
  {
    id: "spacing",
    label: "スペース",
    description:
      "全角と半角の間、括弧やリンクの前後など、スペースの有無を検出。",
  },
  {
    id: "jtf",
    label: "JTFスタイル",
    description:
      "日本翻訳連盟（JTF）の日本語標準スタイルガイドに沿わない表記を検出。",
  },
  {
    id: "ai",
    label: "AI文章",
    description:
      "生成AIの文章によく見られる、機械的な印象を与える書き方を検出。",
  },
]

type ProofreadRule = {
  label: string
  category: RuleCategoryId
  // 好みや文書の種類で判断が分かれるルールは、利用者が選んだときだけ有効にする
  optional?: boolean
}

export const proofreadRules: Record<string, ProofreadRule> = {
  "sentence-length": { label: "1文は100文字以内", category: "readability" },
  "max-comma": { label: "カンマは1文に3つまで", category: "readability" },
  "max-ten": { label: "読点は1文に3つまで", category: "readability" },
  "max-kanji-continuous-len": {
    label: "漢字の連続は6文字まで",
    category: "readability",
  },
  "no-doubled-conjunction": {
    label: "同じ接続詞の連続",
    category: "readability",
  },
  "no-double-negative-ja": { label: "二重否定", category: "readability" },
  "ja-no-weak-phrase": { label: "弱い表現", category: "readability" },
  "ja-no-redundant-expression": {
    label: "冗長な表現",
    category: "readability",
  },
  "no-filler": { label: "フィラー（つなぎ表現）", category: "readability" },
  "no-todo": {
    label: "TODOの消し忘れ",
    category: "readability",
    optional: true,
  },
  "no-mix-dearu-desumasu": {
    label: "文体（ですます・である）の統一",
    category: "grammar",
  },
  "no-doubled-conjunctive-particle-ga": {
    label: "逆接「が」の重複",
    category: "grammar",
  },
  "no-doubled-joshi": { label: "同じ助詞の連続", category: "grammar" },
  "no-dropping-the-ra": { label: "ら抜き言葉", category: "grammar" },
  "ja-no-successive-word": { label: "同じ単語の連続", category: "grammar" },
  "ja-no-abusage": { label: "誤用しやすい表現", category: "grammar" },
  "no-dropping-i": { label: "い抜き言葉", category: "grammar" },
  "no-insert-dropping-sa": { label: "サ抜き・サ入れ表現", category: "grammar" },
  "no-insert-re": { label: "れ足す言葉", category: "grammar", optional: true },
  "prefer-tari-tari": {
    label: "「〜たり〜たり」の片方だけの使用",
    category: "grammar",
  },
  "ja-no-mixed-period": { label: "文末は句点「。」", category: "notation" },
  "arabic-kanji-numbers": {
    label: "算用数字と漢数字の使い分け",
    category: "notation",
  },
  "no-exclamation-question-mark": {
    label: "感嘆符・疑問符",
    category: "notation",
  },
  "ja-no-orthographic-variants": {
    label: "送り仮名などの表記ゆれ",
    category: "notation",
  },
  "ja-hiragana-keishikimeishi": {
    label: "形式名詞のひらがな表記",
    category: "notation",
    optional: true,
  },
  "no-nfd": { label: "分解された濁点（NFD）", category: "character" },
  "no-hankaku-kana": { label: "半角カタカナ", category: "character" },
  "no-invalid-control-character": {
    label: "不要な制御文字",
    category: "character",
  },
  "ja-unnatural-alphabet": {
    label: "不自然なアルファベット",
    category: "character",
  },
  "no-unmatched-pair": { label: "括弧の対応漏れ", category: "character" },
  "no-zero-width-spaces": { label: "ゼロ幅スペース", category: "character" },
  "no-mixed-zenkaku-and-hankaku-alphabet": {
    label: "全角アルファベット",
    category: "character",
  },
  "no-kangxi-radicals": { label: "康熙部首", category: "character" },
  "doubled-spaces": { label: "連続したスペース", category: "character" },
  "ja-space-between-half-and-full-width": {
    label: "全角文字と半角文字の間のスペース",
    category: "spacing",
    optional: true,
  },
  "ja-no-space-between-full-width": {
    label: "全角文字どうしの間のスペース",
    category: "spacing",
    optional: true,
  },
  "ja-nakaguro-or-halfwidth-space-between-katakana": {
    label: "カタカナ語間の全角スペース",
    category: "spacing",
    optional: true,
  },
  "ja-no-space-around-parentheses": {
    label: "括弧の前後のスペース",
    category: "spacing",
    optional: true,
  },
  "ja-no-space-around-slash": {
    label: "スラッシュの前後のスペース",
    category: "spacing",
    optional: true,
  },
  "ja-space-after-exclamation": {
    label: "感嘆符の後のスペース",
    category: "spacing",
    optional: true,
  },
  "ja-space-after-question": {
    label: "疑問符の後のスペース",
    category: "spacing",
    optional: true,
  },
  "ja-space-around-code": {
    label: "インラインコードの前後のスペース",
    category: "spacing",
    optional: true,
  },
  "ja-space-around-link": {
    label: "リンクの前後のスペース",
    category: "spacing",
    optional: true,
  },
  "ja-space-around-emphasis": {
    label: "強調（*）の前後のスペース",
    category: "spacing",
    optional: true,
  },
  "ja-space-around-strong": {
    label: "太字（**）の前後のスペース",
    category: "spacing",
    optional: true,
  },
  "jtf-heading-period": {
    label: "見出し末尾の句点",
    category: "jtf",
    optional: true,
  },
  "jtf-list-style": {
    label: "箇条書きの文体・句点の統一",
    category: "jtf",
    optional: true,
  },
  "jtf-comma-period": {
    label: "全角のピリオド・カンマ",
    category: "jtf",
    optional: true,
  },
  "jtf-joyo-kanji": {
    label: "常用漢字以外の漢字",
    category: "jtf",
    optional: true,
  },
  "jtf-katakana-long-vowel": {
    label: "カタカナ語末尾の長音",
    category: "jtf",
    optional: true,
  },
  "jtf-fullwidth-numbers": {
    label: "全角の算用数字",
    category: "jtf",
    optional: true,
  },
  "jtf-hiragana-kanji": {
    label: "ひらがなと漢字の使い分け",
    category: "jtf",
    optional: true,
  },
  "jtf-counter-ka": {
    label: "助数詞「か」の表記",
    category: "jtf",
    optional: true,
  },
  "jtf-exclamation-mark": {
    label: "半角の感嘆符",
    category: "jtf",
    optional: true,
  },
  "jtf-question-mark": {
    label: "半角の疑問符",
    category: "jtf",
    optional: true,
  },
  "jtf-nakaguro": { label: "半角の中黒", category: "jtf", optional: true },
  "jtf-wave-dash": {
    label: "数値の範囲を示す波線",
    category: "jtf",
    optional: true,
  },
  "jtf-colon": { label: "半角のコロン", category: "jtf", optional: true },
  "jtf-semicolon": { label: "セミコロン", category: "jtf", optional: true },
  "jtf-dash": { label: "ダッシュ", category: "jtf", optional: true },
  "jtf-parentheses": {
    label: "半角の丸かっこ",
    category: "jtf",
    optional: true,
  },
  "jtf-brackets": { label: "半角の大かっこ", category: "jtf", optional: true },
  "no-ai-list-formatting": {
    label: "機械的な箇条書き",
    category: "ai",
    optional: true,
  },
  "no-ai-hype-expressions": {
    label: "誇張表現",
    category: "ai",
    optional: true,
  },
  "no-ai-emphasis-patterns": {
    label: "機械的な強調",
    category: "ai",
    optional: true,
  },
  "no-ai-colon-continuation": {
    label: "コロンで続ける文",
    category: "ai",
    optional: true,
  },
  "ai-tech-writing-guideline": {
    label: "技術文書としての改善提案",
    category: "ai",
    optional: true,
  },
}

export const defaultRules = Object.keys(proofreadRules).filter(
  (ruleId) => !proofreadRules[ruleId].optional
)

export const rulesInCategory = (category: RuleCategoryId) =>
  Object.keys(proofreadRules).filter(
    (ruleId) => proofreadRules[ruleId].category === category
  )

export const ruleHref = (ruleId: string) => `/textlint/rules/${ruleId}/`

// 英語のメッセージだけを返すルールの日本語説明
const translatedMessages: Record<string, string> = {
  "sentence-length": "1文が100文字を超えています。文の分割を検討してください。",
  "max-comma": "1文に4つ以上のカンマが使われています。",
  "no-nfd": "濁点・半濁点が文字と分かれています。",
  "no-exclamation-question-mark": "感嘆符・疑問符が使われています。",
  "no-hankaku-kana": "半角カタカナが使われています。",
  "no-invalid-control-character": "不要な制御文字が含まれています。",
  "no-unmatched-pair": "対になる括弧が見つかりません。",
  "no-zero-width-spaces": "ゼロ幅スペースが含まれています。",
  "no-todo": "TODOが残っています。",
  "no-kangxi-radicals": "漢字ではなく康熙部首の文字が使われています。",
  "doubled-spaces": "スペースが連続しています。",
}

export const issueMessage = ({ ruleId, message }: ProofreadIssue) =>
  translatedMessages[ruleId] ?? message.replace(/^【dict\d+】\s*/, "")

export const applyFix = (
  text: string,
  { range, text: replacement }: NonNullable<ProofreadIssue["fix"]>
) => text.slice(0, range[0]) + replacement + text.slice(range[1])

// 指摘箇所の前後を同じ行の中から切り出す
export const issueExcerpt = (
  text: string,
  [start, end]: [number, number],
  context = 10
) => {
  const before = text.slice(Math.max(start - context, 0), start)
  const after = text.slice(end, end + context)
  return {
    before: before.slice(before.lastIndexOf("\n") + 1),
    target: text.slice(start, end),
    after: after.split("\n", 1)[0],
  }
}
