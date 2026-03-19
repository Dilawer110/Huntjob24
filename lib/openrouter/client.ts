const PRIMARY_MODEL = "meta-llama/llama-3.1-8b-instruct:free"
const FALLBACK_MODEL = "mistralai/mistral-7b-instruct:free"

interface OpenRouterMessage {
  role: "system" | "user" | "assistant"
  content: string
}

async function callOpenRouter(
  messages: OpenRouterMessage[],
  model: string
): Promise<string> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      "X-Title": "Auto Job Applier",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model, messages }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenRouter API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}

export async function callAI(messages: OpenRouterMessage[]): Promise<string> {
  try {
    return await callOpenRouter(messages, PRIMARY_MODEL)
  } catch (primaryError) {
    console.error("Primary model failed:", primaryError)
    try {
      return await callOpenRouter(messages, FALLBACK_MODEL)
    } catch (fallbackError) {
      console.error("Fallback model failed:", fallbackError)
      throw new Error("AI temporarily unavailable")
    }
  }
}
