export type ProofreadFormat = "text" | "markdown"
export type ProofreadStyle = "auto" | "ですます" | "である"

export type ProofreadOptions = {
  format: ProofreadFormat
  style: ProofreadStyle
  disabledRules: string[]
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

// textlint-rule-preset-ja-technical-writingの全ルール
export const proofreadRules: Record<string, string> = {
  "sentence-length": "1文は100文字以内",
  "max-comma": "カンマは1文に3つまで",
  "max-ten": "読点は1文に3つまで",
  "max-kanji-continuous-len": "漢字の連続は6文字まで",
  "no-mix-dearu-desumasu": "文体（ですます・である）の統一",
  "ja-no-mixed-period": "文末は句点「。」",
  "arabic-kanji-numbers": "算用数字と漢数字の使い分け",
  "no-doubled-conjunction": "同じ接続詞の連続",
  "no-doubled-conjunctive-particle-ga": "逆接「が」の重複",
  "no-double-negative-ja": "二重否定",
  "no-doubled-joshi": "同じ助詞の連続",
  "no-dropping-the-ra": "ら抜き言葉",
  "no-nfd": "分解された濁点（NFD）",
  "no-exclamation-question-mark": "感嘆符・疑問符",
  "no-hankaku-kana": "半角カタカナ",
  "no-invalid-control-character": "不要な制御文字",
  "ja-no-weak-phrase": "弱い表現",
  "ja-no-successive-word": "同じ単語の連続",
  "ja-no-abusage": "誤用しやすい表現",
  "ja-no-redundant-expression": "冗長な表現",
  "ja-unnatural-alphabet": "不自然なアルファベット",
  "no-unmatched-pair": "括弧の対応漏れ",
  "no-zero-width-spaces": "ゼロ幅スペース",
}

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
