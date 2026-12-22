import { test } from "node:test"
import assert from "node:assert/strict"
import preset from "textlint-rule-preset-ja-technical-writing"
import { proofread } from "./textlint-logic.ts"
import {
  applyFix,
  issueExcerpt,
  proofreadRules,
  type ProofreadOptions,
} from "./textlint-rules.ts"

const options: ProofreadOptions = {
  format: "text",
  style: "auto",
  disabledRules: [],
}

const ruleIds = async (text: string, override = {}) =>
  (await proofread(text, { ...options, ...override })).issues.map(
    (issue) => issue.ruleId
  )

test("proofreadRules covers every preset rule", () => {
  assert.deepEqual(
    Object.keys(proofreadRules).sort(),
    Object.keys(preset.rules).sort()
  )
})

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
    await ruleIds("魚を食べれる。", { disabledRules: ["no-dropping-the-ra"] }),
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
