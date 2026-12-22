import { proofread } from "components/textlint-logic"
import type {
  ProofreadRequest,
  ProofreadResponse,
} from "components/textlint-rules"

const post = (response: ProofreadResponse) => self.postMessage(response)

self.addEventListener(
  "message",
  async ({ data }: MessageEvent<ProofreadRequest>) => {
    try {
      post({ id: data.id, result: await proofread(data.text, data.options) })
    } catch (error) {
      post({
        id: data.id,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }
)
