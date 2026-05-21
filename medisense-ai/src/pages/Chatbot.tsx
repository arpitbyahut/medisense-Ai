import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Send, Loader2, Bot, User, Trash2 } from 'lucide-react'
import { askMedicalBot } from '../lib/chatbot'
//import { askMedicalBot } from '../lib/chatbotgguf'

interface Message {
  id: number
  role: 'user' | 'bot'
  text: string
}

const STORAGE_KEY = 'medisense-chat-history'
const AUTH_TOKEN_KEY = 'medisense-auth-token'

const SUGGESTIONS = [
  'What are the symptoms of diabetes?',
  'How to reduce high blood pressure naturally?',
  'What should I eat for a healthy heart?',
  'How much water should I drink daily?',
]

const DEFAULT_MESSAGES: Message[] = [
  {
    id: 1,
    role: 'bot',
    text: 'Hello! I am MediSense AI. Ask me about symptoms, medicines, diet, or wellness.',
  },
]

function loadMessagesFromStorage(): Message[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_MESSAGES

    const parsed = JSON.parse(raw) as Message[]
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_MESSAGES

    return parsed
  } catch {
    return DEFAULT_MESSAGES
  }
}

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>(loadMessagesFromStorage)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const nextIdRef = useRef(
    Math.max(1, ...loadMessagesFromStorage().map(m => m.id)) + 1,
  )

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, loading])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
  }, [messages])

  const clearChat = () => {
    setMessages(DEFAULT_MESSAGES)
    setInput('')
    setError(null)
    setLoading(false)
    nextIdRef.current = 2
    localStorage.removeItem(STORAGE_KEY)
  }

  useEffect(() => {
    const handleLogout = () => {
      clearChat()
    }

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === AUTH_TOKEN_KEY && event.newValue === null) {
        clearChat()
      }
    }

    window.addEventListener('medisense-logout', handleLogout)
    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('medisense-logout', handleLogout)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  const addMessage = (role: 'user' | 'bot', text: string) => {
    const id = nextIdRef.current
    nextIdRef.current += 1
    setMessages(prev => [...prev, { id, role, text }])
  }

  const send = async (text: string) => {
    const cleanText = text.trim()
    if (!cleanText || loading) return

    setError(null)
    addMessage('user', cleanText)
    setInput('')
    setLoading(true)

    try {
      const reply = await askMedicalBot(cleanText)
      addMessage('bot', reply)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong'
      setError(message)
      addMessage(
        'bot',
        'Sorry, I could not respond right now. Please try again in a moment.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex justify-center bg-gradient-to-r from-blue-200 via-indigo-200 to-purple-300 px-4 py-6 sm:py-10">
      <div className="w-full max-w-3xl mx-auto">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-3">
            <div className="bg-purple-50 p-2 rounded-xl">
              <MessageCircle size={22} className="text-purple-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">AI Health Chatbot</h1>
          </div>

          <button
            type="button"
            onClick={clearChat}
            className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Trash2 size={16} />
            Clear
          </button>
        </div>

        <p className="text-gray-500 mb-6">
          Ask anything about health, symptoms, medicines, or wellness.
        </p>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col min-h-[70vh] sm:h-[520px]">
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === 'bot' ? 'bg-purple-100' : 'bg-blue-100'
                  }`}
                >
                  {msg.role === 'bot' ? (
                    <Bot size={16} className="text-purple-600" />
                  ) : (
                    <User size={16} className="text-blue-600" />
                  )}
                </div>

                <div
                  className={`max-w-[85%] sm:max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                    msg.role === 'bot'
                      ? 'bg-gray-50 text-gray-800 rounded-tl-none'
                      : 'bg-blue-600 text-white rounded-tr-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                  <Bot size={16} className="text-purple-600" />
                </div>
                <div className="bg-gray-50 px-4 py-3 rounded-2xl rounded-tl-none">
                  <Loader2 size={16} className="animate-spin text-gray-400" />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {messages.length === 1 && (
            <div className="px-4 sm:px-5 pb-3 flex gap-2 flex-wrap">
              {SUGGESTIONS.map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="text-xs bg-purple-50 text-purple-600 px-3 py-1.5 rounded-full hover:bg-purple-100 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div className="px-4 sm:px-5 pb-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="p-4 border-t border-gray-100">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    send(input)
                  }
                }}
                placeholder="Ask a health question..."
                className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 w-full"
              />
              <button
                type="button"
                onClick={() => send(input)}
                disabled={!input.trim() || loading}
                className="bg-purple-600 text-white px-4 py-2.5 rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors w-full sm:w-auto flex items-center justify-center"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-400 text-center mt-4">
          Not a substitute for professional medical advice.
        </p>
      </div>
    </div>
  )
}