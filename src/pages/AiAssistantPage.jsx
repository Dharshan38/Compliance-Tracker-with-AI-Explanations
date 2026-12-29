import React, { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Sparkles,
  Plus,
  Send,
  Copy,
  Check,
  ExternalLink,
  MessageSquare,
  Trash2,
  PanelLeft,
  ShieldCheck,
  Paperclip,
  X,
  FileText,
} from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { aiService } from '@/services/aiService'
import { Button } from '@/components/common/Button'
import { formatRelativeTime } from '@/utils/dateUtils'
import { USE_MOCK_DATA } from '@/utils/constants'

const SUGGESTED_QUESTIONS = [
  'What are the late fees and interest rules for filing GSTR-3B late?',
  'Give me an audit-ready SOC 2 CC6.1 quarterly access review checklist.',
  'What should be included in our GDPR Article 30 Record of Processing Activities?',
  'Explain the monthly EPF ECR deadline and common payroll reconciliation mistakes.',
]

export function AiAssistantPage() {
  const { user } = useAuth()
  const {
    conversations,
    createConversation,
    appendConversationMessage,
    deleteConversation,
  } = useAppData()
  const { toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [activeId, setActiveId] = useState(conversations[0]?.id || null)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [attachedFile, setAttachedFile] = useState(null)
  const endRef = useRef(null)
  const docInputRef = useRef(null)
  const handledPromptRef = useRef(false)

  const activeConversation =
    conversations.find((c) => c.id === activeId) || conversations[0] || null

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConversation?.messages?.length, sending])

  const sendPrompt = async (text) => {
    const prompt = text.trim()
    const fileToAnalyze = attachedFile
    if ((!prompt && !fileToAnalyze) || sending) return

    const displayText = prompt || `Analyze attached document: ${fileToAnalyze.name}`
    let targetId = activeConversation?.id
    let isFirst = false

    if (!targetId) {
      const created = createConversation(displayText.slice(0, 46))
      targetId = created.id
      setActiveId(created.id)
      isFirst = true
    } else if ((activeConversation?.messages?.length || 0) === 0) {
      isFirst = true
    }

    const userMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: displayText,
      attachmentName: fileToAnalyze?.name || null,
      createdAt: new Date().toISOString(),
    }

    appendConversationMessage(
      targetId,
      userMessage,
      isFirst ? displayText.slice(0, 48) : undefined
    )
    setInput('')
    setAttachedFile(null)
    setSending(true)

    try {
      const response = fileToAnalyze
        ? await aiService.analyzeDocument({ file: fileToAnalyze, prompt: displayText })
        : await aiService.sendMessage({
            conversationId: targetId,
            message: displayText,
            context: { role: user?.role },
          })
      appendConversationMessage(targetId, response)
    } catch (err) {
      toast({
        title: 'AI request failed',
        description: err.message || 'Check your FastAPI backend connection.',
        type: 'error',
      })
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    const initialPrompt = searchParams.get('prompt')
    if (initialPrompt && !handledPromptRef.current) {
      handledPromptRef.current = true
      const fresh = createConversation(initialPrompt.slice(0, 46))
      setActiveId(fresh.id)
      setSearchParams({}, { replace: true })
      const timer = setTimeout(() => {
        sendPrompt(initialPrompt)
      }, 60)
      return () => clearTimeout(timer)
    }
    return undefined
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const handleNewChat = () => {
    const created = createConversation('New compliance question')
    setActiveId(created.id)
    setHistoryOpen(false)
  }

  const handleCopy = async (message) => {
    const parts = [message.summary || '']
    message.sections?.forEach((sec) => {
      parts.push(`\n${sec.heading}:`)
      sec.items.forEach((item) => parts.push(`- ${item}`))
    })
    if (message.sources?.length) {
      parts.push('\nSources:')
      message.sources.forEach((s) => parts.push(`- [${s.code}] ${s.title} (${s.url})`))
    }
    try {
      await navigator.clipboard.writeText(parts.join('\n').trim())
      setCopiedId(message.id)
      toast({ title: 'Response copied to clipboard' })
      setTimeout(() => setCopiedId(null), 1800)
    } catch {
      toast({ title: 'Could not copy response', type: 'error' })
    }
  }

  const historyList = (
    <div className="flex h-full flex-col bg-[#FAFBFD] border-r border-[#E8EBEF]">
      <div className="p-3.5 border-b border-[#E8EBEF]">
        <Button size="sm" icon={Plus} className="w-full" onClick={handleNewChat}>
          New conversation
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
        <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#9AA4B2]">
          Recent chats
        </p>
        {conversations.map((conv) => {
          const isActive = conv.id === activeConversation?.id
          return (
            <div
              key={conv.id}
              className={`group flex items-center gap-2 rounded-lg px-2.5 py-2 transition-colors ${
                isActive ? 'bg-white border border-[#E8EBEF] shadow-[0_1px_2px_rgba(32,38,46,0.04)]' : 'border border-transparent hover:bg-[#F1F3F6]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setActiveId(conv.id)
                  setHistoryOpen(false)
                }}
                className="flex items-start gap-2 min-w-0 flex-1 text-left cursor-pointer"
              >
                <MessageSquare
                  className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${
                    isActive ? 'text-[#426BCE]' : 'text-[#8B96A5]'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium text-[#20262E]">
                    {conv.title}
                  </p>
                  <p className="text-[11px] text-[#9AA4B2]">
                    {formatRelativeTime(conv.updatedAt)}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteConversation(conv.id)
                  if (activeId === conv.id) {
                    const next = conversations.find((c) => c.id !== conv.id)
                    setActiveId(next?.id || null)
                  }
                }}
                className="opacity-0 group-hover:opacity-100 rounded p-1 text-[#9AA4B2] hover:text-[#C44A4A] transition-opacity cursor-pointer"
                aria-label="Delete conversation"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )
        })}
      </div>
      <div className="border-t border-[#E8EBEF] p-3 text-[11.5px] text-[#788391] flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-[#2E8B64] shrink-0" />
        <span>
          {USE_MOCK_DATA ? 'FastAPI endpoint ready (preview mode)' : 'Connected to FastAPI AI engine'}
        </span>
      </div>
    </div>
  )

  return (
    <div className="h-[calc(100vh-118px)] min-h-[580px] flex rounded-xl border border-[#E8EBEF] bg-white overflow-hidden shadow-[0_1px_3px_rgba(32,38,46,0.03)]">
      {/* Desktop chat history sidebar */}
      <div className="hidden md:block w-[264px] shrink-0 h-full">{historyList}</div>

      {/* Mobile slide-over history */}
      {historyOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#20262E]/40"
            onClick={() => setHistoryOpen(false)}
          />
          <div className="relative z-10 w-[268px] h-full shadow-xl">{historyList}</div>
        </div>
      )}

      {/* Main chat canvas */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Chat header */}
        <div className="flex h-[58px] shrink-0 items-center justify-between gap-3 border-b border-[#E8EBEF] px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="md:hidden rounded-lg p-1.5 text-[#535F6D] hover:bg-[#F1F3F6] cursor-pointer"
              aria-label="Toggle chat history"
            >
              <PanelLeft className="h-4.5 w-4.5" />
            </button>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FC] text-[#426BCE]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-heading text-[15px] font-semibold text-[#20262E]">
                AI Compliance Assistant
              </h1>
              <p className="truncate text-[11.5px] text-[#788391]">
                Plain-language regulatory explanations with cited sources
              </p>
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#CBE7D9] bg-[#EDF7F2] px-2.5 py-0.5 text-[11.5px] font-medium text-[#236B4E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2E8B64]" />
            No API keys exposed
          </span>
        </div>

        {/* Messages scroll region */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <div className="mx-auto max-w-2xl py-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FC] text-[#426BCE]">
                <Sparkles className="h-6 w-6" strokeWidth={1.7} />
              </div>
              <h2 className="font-heading text-[22px] font-semibold text-[#20262E] tracking-[-0.02em]">
                How can I clarify a compliance requirement?
              </h2>
              <p className="mt-2 text-[13.5px] text-[#788391] max-w-lg mx-auto leading-relaxed">
                Ask about statutory deadlines, late penalties, audit evidence checklists, or plain-language interpretations of rules in your workspace library.
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendPrompt(q)}
                    className="rounded-xl border border-[#E8EBEF] bg-[#FAFBFD] p-3.5 text-[13px] font-medium text-[#20262E] hover:border-[#426BCE]/45 hover:bg-[#EEF2FC]/50 transition-colors cursor-pointer leading-snug"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-6">
              {activeConversation.messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-[#20262E] px-4 py-3 text-[13.5px] text-white leading-relaxed space-y-1.5">
                        {msg.attachmentName && (
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-2 py-0.5 text-[11.5px] text-[#DCE6FB]">
                            <FileText className="h-3 w-3 shrink-0" />
                            <span className="truncate max-w-[240px]">{msg.attachmentName}</span>
                          </span>
                        )}
                        <p>{msg.content}</p>
                      </div>
                    </div>
                  )
                }

                return (
                  <div key={msg.id} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FC] text-[#426BCE] border border-[#CFD9F3]">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1 rounded-xl border border-[#E8EBEF] bg-[#FAFBFD] p-4 sm:p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[13.5px] text-[#20262E] leading-relaxed font-medium">
                          {msg.summary || msg.content}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopy(msg)}
                          className="shrink-0 inline-flex items-center gap-1 rounded-md border border-[#E8EBEF] bg-white px-2 py-1 text-[11.5px] font-medium text-[#535F6D] hover:text-[#20262E] hover:border-[#D5DCE3] cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-[#2E8B64]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>

                      {msg.sections?.map((sec) => (
                        <div key={sec.heading}>
                          <h4 className="font-heading text-[13px] font-semibold text-[#20262E] mb-1.5">
                            {sec.heading}
                          </h4>
                          <ul className="space-y-1.5 text-[13px] text-[#424D5B] leading-relaxed">
                            {sec.items.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#426BCE] shrink-0" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}

                      {msg.sources?.length > 0 && (
                        <div className="border-t border-[#E8EBEF] pt-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#788391] mb-2">
                            Official source references
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {msg.sources.map((src) => (
                              <a
                                key={src.code}
                                href={src.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E6EC] bg-white px-2.5 py-1 text-[12px] text-[#365BB6] hover:border-[#426BCE]/50 transition-colors"
                              >
                                <span className="font-mono text-[10.5px] font-semibold text-[#535F6D]">
                                  {src.code}
                                </span>
                                <span className="truncate max-w-[220px]">{src.title}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}

              {sending && (
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FC] text-[#426BCE]">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div className="rounded-xl border border-[#E8EBEF] bg-[#FAFBFD] px-4 py-3.5 flex items-center gap-2 text-[13px] text-[#788391]">
                    <span className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#426BCE] animate-bounce [animation-delay:-0.2s]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#426BCE] animate-bounce [animation-delay:-0.1s]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#426BCE] animate-bounce" />
                    </span>
                    Synthesizing compliance explanation...
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>
          )}
        </div>

        {/* Input bar */}
        <div className="shrink-0 border-t border-[#E8EBEF] bg-white px-4 sm:px-6 py-3.5">
          {attachedFile && (
            <div className="mx-auto max-w-3xl mb-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD9F3] bg-[#EEF2FC] px-2.5 py-1 text-[12px] font-medium text-[#365BB6]">
                <FileText className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate max-w-[240px]">{attachedFile.name}</span>
                <button
                  type="button"
                  onClick={() => setAttachedFile(null)}
                  className="ml-0.5 rounded hover:bg-[#DCE6FB] p-0.5 cursor-pointer"
                  aria-label="Remove attached document"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
              <span className="text-[11.5px] text-[#788391]">Ready for FastAPI document review</span>
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendPrompt(input)
            }}
            className="mx-auto max-w-3xl flex items-end gap-2"
          >
            <input
              ref={docInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.csv,.xlsx,.txt"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) setAttachedFile(file)
                e.target.value = ''
              }}
            />
            <button
              type="button"
              onClick={() => docInputRef.current?.click()}
              className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-[#E8EBEF] bg-[#F8F9FB] text-[#535F6D] hover:border-[#426BCE]/50 hover:bg-[#EEF2FC] hover:text-[#426BCE] transition-colors cursor-pointer"
              title="Attach compliance document for AI review"
              aria-label="Attach document"
            >
              <Paperclip className="h-4.5 w-4.5" strokeWidth={1.8} />
            </button>
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  sendPrompt(input)
                }
              }}
              placeholder={
                attachedFile
                  ? 'Ask a question about this document...'
                  : 'Ask about a filing rule, penalty, deadline, or evidence requirement...'
              }
              className="flex-1 max-h-32 min-h-[42px] resize-none rounded-xl border border-[#E8EBEF] bg-[#F8F9FB] px-4 py-2.5 text-[13.5px] text-[#20262E] placeholder:text-[#9AA4B2] focus:border-[#426BCE] focus:bg-white focus:ring-2 focus:ring-[#426BCE]/12 transition-colors"
            />
            <Button
              type="submit"
              size="lg"
              icon={Send}
              loading={sending}
              disabled={!input.trim() && !attachedFile}
              className="rounded-xl shrink-0"
            >
              Ask
            </Button>
          </form>
          <p className="mx-auto max-w-3xl mt-1.5 text-[11px] text-[#9AA4B2]">
            AI explanations assist compliance teams and do not constitute formal legal advice. Powered by your FastAPI backend.
          </p>
        </div>
      </div>
    </div>
  )
}
