"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  Bot,
  RotateCcw,
  Send,
  Sparkles,
  Stethoscope,
} from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { getApiAccessToken } from "@/lib/auth-token"
import { isSafeProfileImageReference } from "@/lib/image-url"
import { cn } from "@/lib/utils"

type ChatRole = "assistant" | "user"

interface RecommendedDoctor {
  id: string
  name: string | null
  specialtyTitle: string
  department: string
  profileImagePath: string | null
  city: string
  consultationFeeBDT: number
}

interface DoctorRecommendation {
  department: string
  doctors: RecommendedDoctor[]
}

interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  recommendation?: DoctorRecommendation
}

interface AssistantReply {
  content: string
  recommendation?: DoctorRecommendation
}

const SUGGESTED_PROMPTS = [
  "I have had a headache for two days. What should I do?",
  "Which department treats skin rashes?",
  "My child has a fever. When should I be worried?",
  "I feel dizzy when I stand up quickly.",
]

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hello! I'm the DocSphere AI Health Assistant. Tell me what you're experiencing and I'll help you understand possible next steps and which department to visit. Signed-in users can also ask for their latest appointment or payment details.",
}

const INITIAL_MESSAGES: ChatMessage[] = [WELCOME_MESSAGE]

const ERROR_REPLY =
  "Sorry, something went wrong while sending your message. Please try again."

const API_URL = process.env.NEXT_PUBLIC_API_URL

function createMessageId() {
  return `message-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function parseRecommendation(value: unknown): DoctorRecommendation | undefined {
  if (typeof value !== "object" || value === null) return undefined

  const candidate = value as { department?: unknown; doctors?: unknown }
  if (typeof candidate.department !== "string") return undefined
  if (!Array.isArray(candidate.doctors)) return undefined

  const doctors: RecommendedDoctor[] = []
  for (const item of candidate.doctors) {
    if (typeof item !== "object" || item === null) continue

    const doctor = item as Record<string, unknown>
    if (
      typeof doctor.id !== "string" ||
      typeof doctor.specialtyTitle !== "string" ||
      typeof doctor.department !== "string" ||
      typeof doctor.city !== "string" ||
      typeof doctor.consultationFeeBDT !== "number"
    ) {
      continue
    }

    doctors.push({
      id: doctor.id,
      name: typeof doctor.name === "string" ? doctor.name : null,
      specialtyTitle: doctor.specialtyTitle,
      department: doctor.department,
      profileImagePath:
        typeof doctor.profileImagePath === "string"
          ? doctor.profileImagePath
          : null,
      city: doctor.city,
      consultationFeeBDT: doctor.consultationFeeBDT,
    })
  }

  return { department: candidate.department, doctors }
}

async function requestAssistantReply(message: string): Promise<AssistantReply> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.")
  }

  let token: string
  try {
    token = await getApiAccessToken()
  } catch {
    throw new Error("Your session has expired. Please sign in again.")
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}/chats`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message }),
    })
  } catch {
    throw new Error(ERROR_REPLY)
  }

  const data = (await response.json().catch(() => null)) as {
    message?: string
    recommendation?: unknown
  } | null

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please sign in again.")
    }
    throw new Error(data?.message ?? ERROR_REPLY)
  }

  const recommendation = parseRecommendation(data?.recommendation)

  return {
    content:
      data?.message?.trim() ||
      "I couldn't generate a response. Please try again.",
    ...(recommendation ? { recommendation } : {}),
  }
}

function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="chat-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noreferrer noopener">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

function DoctorRecommendationList({
  recommendation,
}: {
  recommendation: DoctorRecommendation
}) {
  return (
    <div className="mt-4 border-t border-[#DCE5ED] pt-3">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#52718C] uppercase">
        <Stethoscope className="size-3.5 text-[#08B9D1]" aria-hidden="true" />
        Recommended specialists · {recommendation.department}
      </p>

      {recommendation.doctors.length === 0 ? (
        <p className="mt-2 text-xs leading-5 text-[#52718C]">
          No specialists are available in this department right now. You can
          still browse all specialists from Find Specialists.
        </p>
      ) : (
        <ul className="mt-2.5 space-y-2">
          {recommendation.doctors.map((doctor) => {
            const image =
              doctor.profileImagePath &&
              isSafeProfileImageReference(doctor.profileImagePath)
                ? doctor.profileImagePath
                : null
            const name = doctor.name?.trim() || "Specialist"

            return (
              <li key={doctor.id}>
                <Link
                  href={`/find-specialists/${doctor.id}`}
                  className="group flex items-center gap-3 rounded-xl border border-[#DCE5ED] bg-[#F7FAFC] p-2.5 transition hover:border-[#08B9D1] hover:bg-[#E4F8FB] focus-visible:ring-2 focus-visible:ring-[#08B9D1]/50 focus-visible:outline-none"
                >
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt=""
                      className="size-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E4F8FB] text-sm font-bold text-[#0E7C8C] ring-1 ring-[#BFE8EE]"
                    >
                      {name.charAt(0).toUpperCase()}
                    </span>
                  )}

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-[#173B5B]">
                      {name}
                    </span>
                    <span className="block truncate text-xs text-[#52718C]">
                      {doctor.specialtyTitle} · {doctor.department}
                    </span>
                    <span className="block truncate text-[11px] text-[#52718C]">
                      {doctor.city} · ৳
                      {doctor.consultationFeeBDT.toLocaleString("en-US")}
                    </span>
                  </span>

                  <ArrowRight
                    className="size-4 shrink-0 text-[#0E7C8C] transition group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span className="sr-only">View profile and book</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function AiHealthChat() {
  const [messages, setMessages] =
    React.useState<ChatMessage[]>(INITIAL_MESSAGES)
  const [input, setInput] = React.useState("")
  const [isThinking, setIsThinking] = React.useState(false)

  const formRef = React.useRef<HTMLFormElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const messagesRef = React.useRef<HTMLDivElement>(null)
  const conversationRef = React.useRef(0)

  const isSendDisabled = input.trim().length === 0 || isThinking
  const showSuggestions = messages.length === 1 && !isThinking

  React.useEffect(() => {
    const container = messagesRef.current
    if (!container) return

    container.scrollTo({ top: container.scrollHeight, behavior: "smooth" })
  }, [messages, isThinking])

  async function sendMessage(rawText: string) {
    const text = rawText.trim()
    if (!text || isThinking) return

    const conversationId = conversationRef.current

    setMessages((previous) => [
      ...previous,
      { id: createMessageId(), role: "user", content: text },
    ])
    setInput("")
    setIsThinking(true)

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.focus()
    }

    try {
      const reply = await requestAssistantReply(text)
      if (conversationRef.current !== conversationId) return

      setMessages((previous) => [
        ...previous,
        {
          id: createMessageId(),
          role: "assistant",
          content: reply.content,
          ...(reply.recommendation
            ? { recommendation: reply.recommendation }
            : {}),
        },
      ])
    } catch (error) {
      if (conversationRef.current !== conversationId) return

      setMessages((previous) => [
        ...previous,
        {
          id: createMessageId(),
          role: "assistant",
          content: error instanceof Error ? error.message : ERROR_REPLY,
        },
      ])
    } finally {
      if (conversationRef.current === conversationId) {
        setIsThinking(false)
      }
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendMessage(input)
  }

  function handleInputChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const textarea = event.target

    setInput(textarea.value)
    textarea.style.height = "auto"
    textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      formRef.current?.requestSubmit()
    }
  }

  function handleNewChat() {
    conversationRef.current += 1
    setMessages(INITIAL_MESSAGES)
    setInput("")
    setIsThinking(false)

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.focus()
    }
  }

  return (
    <div className="flex h-[640px] max-h-[calc(100dvh-2rem)] min-h-[540px] flex-col overflow-hidden rounded-3xl border border-[#DCE5ED] bg-white shadow-[0_24px_60px_-38px_rgba(23,59,91,0.4)]">
      {/* Chat header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#DCE5ED] px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#08B9D1] to-[#0E5A7A] text-white shadow-sm">
            <Bot className="size-5" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-white bg-emerald-500"
            />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#173B5B]">
              DocSphere AI
            </p>
            <p className="truncate text-xs text-[#52718C]">
              Health triage assistant
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleNewChat}
            aria-label="Start a new conversation"
            title="Start a new conversation"
            className="inline-flex size-9 items-center justify-center rounded-xl border border-[#DCE5ED] bg-white text-[#52718C] transition hover:border-[#08B9D1] hover:text-[#0E7C8C] focus-visible:ring-2 focus-visible:ring-[#08B9D1]/50 focus-visible:outline-none"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={messagesRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Conversation with the AI health assistant"
        className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-[#F7FAFC] px-4 py-6 sm:px-6"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "flex",
              message.role === "user" ? "justify-end" : "items-end gap-2.5"
            )}
          >
            {message.role === "assistant" ? (
              <span
                aria-hidden="true"
                className="mb-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#E4F8FB] text-[#0E7C8C] ring-1 ring-[#BFE8EE]"
              >
                <Bot className="size-4" />
              </span>
            ) : null}

            <div
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm",
                message.role === "assistant"
                  ? "rounded-bl-md border border-[#DCE5ED] bg-white text-[#354F66]"
                  : "rounded-br-md bg-[#173B5B] break-words whitespace-pre-wrap text-white"
              )}
            >
              <span className="sr-only">
                {message.role === "assistant" ? "DocSphere AI: " : "You: "}
              </span>
              {message.role === "assistant" ? (
                <>
                  <MarkdownMessage content={message.content} />
                  {message.recommendation ? (
                    <DoctorRecommendationList
                      recommendation={message.recommendation}
                    />
                  ) : null}
                </>
              ) : (
                message.content
              )}
            </div>
          </div>
        ))}

        {isThinking ? (
          <div className="flex items-end gap-2.5">
            <span
              aria-hidden="true"
              className="mb-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#E4F8FB] text-[#0E7C8C] ring-1 ring-[#BFE8EE]"
            >
              <Bot className="size-4" />
            </span>
            <div
              className="rounded-2xl rounded-bl-md border border-[#DCE5ED] bg-white px-4 py-3.5 shadow-sm"
              aria-label="DocSphere AI is typing"
            >
              <span className="sr-only">DocSphere AI is typing…</span>
              <span aria-hidden="true" className="flex items-center gap-1">
                <span className="size-1.5 animate-bounce rounded-full bg-[#52718C] [animation-delay:-0.3s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-[#52718C] [animation-delay:-0.15s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-[#52718C]" />
              </span>
            </div>
          </div>
        ) : null}

        {showSuggestions ? (
          <div className="ml-[42px]">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#52718C] uppercase">
              <Sparkles
                className="size-3.5 text-[#08B9D1]"
                aria-hidden="true"
              />
              Try asking
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="rounded-full border border-[#DCE5ED] bg-white px-3.5 py-2 text-left text-xs font-medium text-[#354F66] transition hover:border-[#08B9D1] hover:bg-[#E4F8FB] hover:text-[#0E7C8C] focus-visible:ring-2 focus-visible:ring-[#08B9D1]/50 focus-visible:outline-none"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Composer */}
      <div className="border-t border-[#DCE5ED] bg-white p-4 sm:p-5">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#DCE5ED] bg-white p-2 transition focus-within:border-[#08B9D1] focus-within:ring-4 focus-within:ring-[#08B9D1]/10"
        >
          <label htmlFor="ai-health-assistant-input" className="sr-only">
            Message the AI health assistant
          </label>
          <textarea
            id="ai-health-assistant-input"
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Describe your symptoms or ask a health question…"
            maxLength={2000}
            className="max-h-32 min-h-11 w-full resize-none bg-transparent px-2.5 py-2.5 text-sm leading-6 text-[#173B5B] outline-none placeholder:text-[#52718C]/60"
          />
          <div className="flex items-center justify-between gap-3 px-1 pb-0.5">
            <p className="hidden text-[11px] leading-4 text-[#52718C] sm:block">
              Enter to send · Shift + Enter for a new line
            </p>
            <button
              type="submit"
              disabled={isSendDisabled}
              aria-label="Send message"
              className="ml-auto inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#08B9D1] text-[#10364B] shadow-sm transition hover:bg-[#079CB3] focus-visible:ring-2 focus-visible:ring-[#08B9D1]/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="size-4" aria-hidden="true" />
            </button>
          </div>
        </form>
        <p className="mt-3 text-center text-[11px] leading-5 text-[#52718C]">
          AI guidance is informational only and does not replace professional
          medical advice.
        </p>
      </div>
    </div>
  )
}
