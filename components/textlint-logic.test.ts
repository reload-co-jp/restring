import { test } from "node:test"
import assert from "node:assert/strict"
import { ruleDocs } from "./textlint-rule-docs.ts"
import { proofread } from "./textlint-logic.ts"
import {
  applyFix,
  defaultRules,
  issueExcerpt,
  issueMessage,
  proofreadRules,
  type ProofreadOptions,
} from "./textlint-rules.ts"

const options: ProofreadOptions = {
  format: "text",
  style: "auto",
  enabledRules: defaultRules,
}

const ruleIds = async (text: string, override = {}) =>
  (await proofread(text, { ...options, ...override })).issues.map(
    (issue) => issue.ruleId
  )

test("every rule has a document", () => {
  assert.deepEqual(Object.keys(ruleDocs), Object.keys(proofreadRules))
})

// 解説ページの例が、実際の判定と食い違わないことを保証する
for (const [ruleId, doc] of Object.entries(ruleDocs)) {
  test(`document example: ${ruleId}`, async () => {
    const run = (text: string) =>
      proofread(text, {
        ...options,
        format: doc.format ?? "text",
        enabledRules: [ruleId],
      })
    const { issues } = await run(doc.ng)
    assert.ok(issues.length > 0, "ng should be reported")
    assert.equal(
      issues.some((issue) => issue.fix),
      doc.fixable ?? false,
      "fixable"
    )
    assert.match(issueMessage(issues[0]), /[ぁ-ん]/)
    assert.deepEqual((await run(doc.ok)).issues, [])
  })
}

test("proofread reports issues with position", async () => {
  const { issues } = await proofread(
    "これは文章です。\n魚を食べれる。",
    options
  )
  const issue = issues.find((item) => item.ruleId === "no-dropping-the-ra")
  assert.equal(issue?.line, 2)
  assert.deepEqual(await ruleIds("これは正しい文章です。"), [])
})

test("proofread fixes", async () => {
  const text = "まず一つめのﾃｽﾄです。"
  const { issues, fixed } = await proofread(text, options)
  assert.equal(fixed, "まず1つめのテストです。")
  const kana = issues.find((item) => item.ruleId === "no-hankaku-kana")
  assert.equal(applyFix(text, kana!.fix!), "まず一つめのテストです。")
})

test("proofread options", async () => {
  assert.deepEqual(
    await ruleIds("魚を食べれる。", {
      enabledRules: defaultRules.filter((id) => id !== "no-dropping-the-ra"),
    }),
    []
  )

  assert.deepEqual(await ruleIds("これは文章です。", { style: "である" }), [
    "no-mix-dearu-desumasu",
  ])
  assert.deepEqual(await ruleIds("これは文章である。", { style: "ですます" }), [
    "no-mix-dearu-desumasu",
  ])

  const code = "コードの例です。\n\n```\nﾃｽﾄ\n```\n"
  assert.ok((await ruleIds(code)).includes("no-hankaku-kana"))
  assert.deepEqual(await ruleIds(code, { format: "markdown" }), [])
})

test("issueExcerpt stays within the line", () => {
  assert.deepEqual(issueExcerpt("前の行\nabcXdef\n次の行", [7, 8]), {
    before: "abc",
    target: "X",
    after: "def",
  })
})
