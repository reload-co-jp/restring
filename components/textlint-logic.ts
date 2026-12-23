import {
  TextlintKernel,
  type TextlintKernelRule,
  type TextlintMessage,
} from "@textlint/kernel"
import markdownPlugin from "@textlint/textlint-plugin-markdown"
import textPlugin from "@textlint/textlint-plugin-text"
import aiWritingPreset from "@textlint-ja/textlint-rule-preset-ai-writing"
import noDroppingI from "@textlint-ja/textlint-rule-no-dropping-i"
import noFiller from "@textlint-ja/textlint-rule-no-filler"
import noInsertDroppingSa from "@textlint-ja/textlint-rule-no-insert-dropping-sa"
import noInsertRe from "@textlint-ja/textlint-rule-no-insert-re"
import doubledSpaces from "textlint-rule-doubled-spaces"
import hiraganaKeishikimeishi from "textlint-rule-ja-hiragana-keishikimeishi"
import noOrthographicVariants from "textlint-rule-ja-no-orthographic-variants"
import noKangxiRadicals from "textlint-rule-no-kangxi-radicals"
import noMixedAlphabet from "textlint-rule-no-mixed-zenkaku-and-hankaku-alphabet"
import noTodo from "textlint-rule-no-todo"
import preferTariTari from "textlint-rule-prefer-tari-tari"
import spacingPreset from "textlint-rule-preset-ja-spacing"
import technicalPreset from "textlint-rule-preset-ja-technical-writing"
import jtfPreset from "textlint-rule-preset-jtf-style"
import { jtfRuleKeys } from "./textlint-jtf.ts"
import type {
  ProofreadIssue,
  ProofreadOptions,
  ProofreadResult,
} from "./textlint-rules.ts"

const kernel = new TextlintKernel()

const plugins = [
  { pluginId: "text", plugin: textPlugin },
  { pluginId: "markdown", plugin: markdownPlugin },
]

// CommonJSのdefault exportは、NodeとバンドラーでESMからの見え方が異なる
const interop = <T extends object>(module: T | { default: T }): T =>
  "default" in module ? module.default : module

type Rule = TextlintKernelRule["rule"]
type Options = TextlintKernelRule["options"]

const technical = interop(technicalPreset)
const jtf = interop(jtfPreset)

const rules: Record<string, Rule> = {
  ...technical.rules,
  ...interop(spacingPreset).rules,
  ...interop(aiWritingPreset).rules,
  ...Object.fromEntries(
    Object.entries(jtfRuleKeys).map(([ruleId, key]) => [ruleId, jtf.rules[key]])
  ),
  ...Object.fromEntries(
    Object.entries({
      "no-filler": noFiller,
      "no-todo": noTodo,
      "no-dropping-i": noDroppingI,
      "no-insert-dropping-sa": noInsertDroppingSa,
      "no-insert-re": noInsertRe,
      "prefer-tari-tari": preferTariTari,
      "ja-no-orthographic-variants": noOrthographicVariants,
      "ja-hiragana-keishikimeishi": hiraganaKeishikimeishi,
      "no-mixed-zenkaku-and-hankaku-alphabet": noMixedAlphabet,
      "no-kangxi-radicals": noKangxiRadicals,
      "doubled-spaces": doubledSpaces,
    }).map(([ruleId, rule]) => [ruleId, interop(rule)])
  ),
}

const rulesConfig: Record<string, Options> = {
  ...technical.rulesConfig,
  "ja-space-between-half-and-full-width": { space: "never" },
}

const styleOptions = (style: ProofreadOptions["style"]) => ({
  preferInHeader: "",
  preferInBody: style === "auto" ? "" : style,
  // ですます調の文書でも箇条書きは「である」調にするのがプリセットの既定
  preferInList: style === "auto" ? "" : "である",
  strict: false,
})

const buildOptions = ({ format, style, enabledRules }: ProofreadOptions) => ({
  ext: format === "markdown" ? ".md" : ".txt",
  plugins,
  rules: enabledRules
    .filter((ruleId) => ruleId in rules)
    .map((ruleId) => ({
      ruleId,
      rule: rules[ruleId],
      options:
        ruleId === "no-mix-dearu-desumasu"
          ? styleOptions(style)
          : (rulesConfig[ruleId] ?? true),
    })),
})

const toIssue = (message: TextlintMessage): ProofreadIssue => ({
  ruleId: message.ruleId,
  message: message.message.trim(),
  line: message.loc.start.line,
  column: message.loc.start.column,
  range: [message.range[0], message.range[1]],
  fix: message.fix && {
    range: [message.fix.range[0], message.fix.range[1]],
    text: message.fix.text,
  },
})

export const proofread = async (
  text: string,
  options: ProofreadOptions
): Promise<ProofreadResult> => {
  const kernelOptions = buildOptions(options)
  const { messages } = await kernel.lintText(text, kernelOptions)
  const issues = messages.map(toIssue)
  const fixed = issues.some((issue) => issue.fix)
    ? (await kernel.fixText(text, kernelOptions)).output
    : text
  return { issues, fixed }
}
