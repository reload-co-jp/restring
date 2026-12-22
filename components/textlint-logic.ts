import { TextlintKernel, type TextlintMessage } from "@textlint/kernel"
import markdownPlugin from "@textlint/textlint-plugin-markdown"
import textPlugin from "@textlint/textlint-plugin-text"
import preset from "textlint-rule-preset-ja-technical-writing"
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

const styleOptions = (style: ProofreadOptions["style"]) => ({
  preferInHeader: "",
  preferInBody: style === "auto" ? "" : style,
  // ですます調の文書でも箇条書きは「である」調にするのがプリセットの既定
  preferInList: style === "auto" ? "" : "である",
  strict: false,
})

const buildOptions = ({ format, style, disabledRules }: ProofreadOptions) => ({
  ext: format === "markdown" ? ".md" : ".txt",
  plugins,
  rules: Object.entries(preset.rules)
    .filter(([ruleId]) => !disabledRules.includes(ruleId))
    .map(([ruleId, rule]) => ({
      ruleId,
      rule,
      options:
        ruleId === "no-mix-dearu-desumasu"
          ? styleOptions(style)
          : (preset.rulesConfig[ruleId] ?? true),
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
