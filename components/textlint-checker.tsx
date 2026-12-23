"use client"

import { FC, useEffect, useMemo, useRef, useState } from "react"
import {
  ActionButton,
  Checkbox,
  Panel,
  Result,
  Segmented,
  Status,
  TextArea,
} from "components/tools"
import {
  ProofreadFormat,
  ProofreadIssue,
  ProofreadOptions,
  ProofreadRequest,
  ProofreadResponse,
  ProofreadResult,
  ProofreadStyle,
  applyFix,
  defaultRules,
  issueExcerpt,
  issueMessage,
  proofreadRules,
  ruleCategories,
  ruleHref,
  rulesInCategory,
} from "components/textlint-rules"

const sampleText = `この機能を使うと、設定画面から一覧を見れるようになります。
まず設定ファイルの確認を行います。次に、ﾃｽﾄを実行します。
問題が起きるかもしれないので、注意が必要である。
手順は一つだけです！`

const debounceMs = 400
const maxRows = 200

type Outcome = {
  request: object
  result?: ProofreadResult
  error?: string
}

// 形態素解析が重いため、校正はWeb Workerで実行する
const useProofread = (text: string, options: ProofreadOptions) => {
  const [attempt, setAttempt] = useState(0)
  const [outcome, setOutcome] = useState<Outcome>()
  const workerRef = useRef<Worker>(undefined)
  const nextId = useRef(0)
  const request = useMemo(
    () => ({ text, options, attempt }),
    [text, options, attempt]
  )

  // 辞書の読み込み失敗はWorker内に残るため、再試行ではWorkerごと作り直す
  useEffect(() => {
    const worker = new Worker(
      new URL("./textlint.worker.ts", import.meta.url),
      {
        type: "module",
      }
    )
    workerRef.current = worker
    return () => worker.terminate()
  }, [attempt])

  useEffect(() => {
    const worker = workerRef.current
    if (!worker || request.text.trim() === "") return

    const id = nextId.current++
    const onMessage = ({ data }: MessageEvent<ProofreadResponse>) => {
      if (data.id !== id) return
      setOutcome(
        "error" in data
          ? { request, error: data.error }
          : { request, result: data.result }
      )
    }
    const onError = () =>
      setOutcome({ request, error: "校正エンジンを読み込めませんでした" })
    worker.addEventListener("message", onMessage)
    worker.addEventListener("error", onError)
    const timer = setTimeout(() => {
      const message: ProofreadRequest = {
        id,
        text: request.text,
        options: request.options,
      }
      worker.postMessage(message)
    }, debounceMs)

    return () => {
      clearTimeout(timer)
      worker.removeEventListener("message", onMessage)
      worker.removeEventListener("error", onError)
    }
  }, [request])

  const current = outcome?.request === request ? outcome : undefined
  return {
    result: current?.result,
    error: current?.error,
    retry: () => setAttempt(attempt + 1),
  }
}

const IssueTable: FC<{
  text: string
  issues: ProofreadIssue[]
  onSelect: (issue: ProofreadIssue) => void
  onFix: (issue: ProofreadIssue) => void
}> = ({ text, issues, onSelect, onFix }) => (
  <>
    <div className="tableWrap">
      <table className="dataTable">
        <thead>
          <tr>
            <th scope="col">位置</th>
            <th scope="col">該当箇所</th>
            <th scope="col">指摘</th>
            <th scope="col">修正</th>
          </tr>
        </thead>
        <tbody>
          {issues.slice(0, maxRows).map((issue, index) => {
            const excerpt = issueExcerpt(text, issue.range)
            return (
              <tr key={index}>
                <td>
                  <button
                    className="textButton issuePosition"
                    onClick={() => onSelect(issue)}
                    title="入力欄で選択"
                    type="button"
                  >
                    {issue.line}行{issue.column}文字
                  </button>
                </td>
                <td className="issueExcerpt">
                  {excerpt.before}
                  <mark>{excerpt.target}</mark>
                  {excerpt.after}
                </td>
                <td className="issueMessage">
                  <strong>{proofreadRules[issue.ruleId].label}</strong>
                  <p>{issueMessage(issue)}</p>
                  {/* 入力中の文章を失わないよう、別タブで開く */}
                  <a
                    aria-label={`${proofreadRules[issue.ruleId].label}の解説`}
                    href={ruleHref(issue.ruleId)}
                    rel="noreferrer"
                    target="_blank"
                  >
                    解説
                  </a>
                </td>
                <td>
                  {issue.fix ? (
                    <ActionButton onClick={() => onFix(issue)}>
                      修正
                    </ActionButton>
                  ) : (
                    <span className="muted">手動</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
    {issues.length > maxRows && <p className="muted">先頭{maxRows}件を表示</p>}
  </>
)

export const TextlintTool: FC = () => {
  const [text, setText] = useState(sampleText)
  const [format, setFormat] = useState<ProofreadFormat>("text")
  const [style, setStyle] = useState<ProofreadStyle>("auto")
  const [enabledRules, setEnabledRules] = useState(defaultRules)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const options = useMemo(
    () => ({ format, style, enabledRules }),
    [format, style, enabledRules]
  )
  const { result, error, retry } = useProofread(text, options)
  const isEmpty = text.trim() === ""

  const selectIssue = ({ range }: ProofreadIssue) => {
    inputRef.current?.focus()
    inputRef.current?.setSelectionRange(range[0], range[1])
  }

  const toggleRules = (ruleIds: string[], enabled: boolean) => {
    const others = enabledRules.filter((item) => !ruleIds.includes(item))
    setEnabledRules(enabled ? [...others, ...ruleIds] : others)
  }

  return (
    <>
      <Panel
        description="textlintのルールで日本語を校正。入力すると自動でチェックする。初回は約5MBの辞書を読み込む。"
        title="文章校正"
      >
        <div className="toolbar">
          <Segmented
            label="形式"
            onChange={setFormat}
            options={[
              { value: "text", label: "テキスト" },
              { value: "markdown", label: "Markdown" },
            ]}
            value={format}
          />
          <Segmented
            label="文体"
            onChange={setStyle}
            options={[
              { value: "auto", label: "多い方に統一" },
              { value: "ですます", label: "ですます" },
              { value: "である", label: "である" },
            ]}
            value={style}
          />
        </div>
        <details className="ruleDetails">
          <summary>
            ルール（{enabledRules.length}/{Object.keys(proofreadRules).length}
            件が有効）
          </summary>
          <p className="muted">
            スペース、JTFスタイル、AI文章などのルールは初期状態で無効。各ルールの内容は
            <a href="/textlint/rules/" rel="noreferrer" target="_blank">
              ルール一覧
            </a>
            で解説。
          </p>
          <div>
            <ActionButton onClick={() => setEnabledRules(defaultRules)}>
              初期状態に戻す
            </ActionButton>
          </div>
          {ruleCategories.map((category) => {
            const ruleIds = rulesInCategory(category.id)
            const allEnabled = ruleIds.every((id) => enabledRules.includes(id))
            return (
              <fieldset className="checkGroup" key={category.id}>
                <legend>
                  {category.label}{" "}
                  <button
                    aria-label={`${category.label}のルールをすべて${allEnabled ? "解除" : "選択"}`}
                    className="textButton"
                    onClick={() => toggleRules(ruleIds, !allEnabled)}
                    type="button"
                  >
                    {allEnabled ? "すべて解除" : "すべて選択"}
                  </button>
                </legend>
                {ruleIds.map((ruleId) => (
                  <Checkbox
                    checked={enabledRules.includes(ruleId)}
                    key={ruleId}
                    label={proofreadRules[ruleId].label}
                    onChange={(enabled) => toggleRules([ruleId], enabled)}
                  />
                ))}
              </fieldset>
            )
          })}
        </details>
        <TextArea
          inputRef={inputRef}
          label="校正する文章"
          onChange={setText}
          rows={12}
          sample={sampleText}
          value={text}
        />
        {isEmpty ? (
          <Status tone="neutral">文章を入力してください</Status>
        ) : error ? (
          <>
            <Status tone="error">校正に失敗: {error}</Status>
            <div>
              <ActionButton onClick={retry}>再試行</ActionButton>
            </div>
          </>
        ) : !result ? (
          <Status tone="neutral">校正中…</Status>
        ) : result.issues.length === 0 ? (
          <Status tone="ok">指摘なし</Status>
        ) : (
          <Status tone="warn">{result.issues.length}件の指摘</Status>
        )}
        {!isEmpty && result && result.issues.length > 0 && (
          <IssueTable
            issues={result.issues}
            onFix={({ fix }) => fix && setText(applyFix(text, fix))}
            onSelect={selectIssue}
            text={text}
          />
        )}
      </Panel>
      {!isEmpty && result && result.fixed !== text && (
        <Panel
          actions={
            <ActionButton
              onClick={() => setText(result.fixed)}
              variant="primary"
            >
              入力に反映
            </ActionButton>
          }
          description="自動修正できる指摘だけを反映した文章。"
          title="自動修正"
        >
          <Result
            label="修正後の文章"
            name={format === "markdown" ? "proofread.md" : "proofread.txt"}
            value={result.fixed}
          />
        </Panel>
      )}
      <p className="muted">
        形態素解析辞書は
        <a href="/licenses/kuromojin-dict.txt">mecab-ipadic（NAIST）</a>
        を使用。
      </p>
    </>
  )
}
