'use client'

import { useState, useEffect, useRef } from 'react'
import { Send, X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ChatMessage } from './ChatMessage'
import { chatApi } from '@/lib/api'
import { useSession } from '@/lib/auth-client'

interface Message {
  id?: number
  role: 'user' | 'assistant'
  content: string
  created_at?: string
}

interface ChatPanelProps {
  onClose: () => void
}

const CONVERSATION_ID_KEY = 'chatbot_conversation_id'

export function ChatPanel({ onClose }: ChatPanelProps) {
  const { data: session } = useSession()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [conversationId, setConversationId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const userId = session?.user?.id
  const userName = session?.user?.name
  const userEmail = session?.user?.email

  // Load conversation ID from localStorage on mount
  useEffect(() => {
    const storedId = localStorage.getItem(CONVERSATION_ID_KEY)
    if (storedId) {
      const id = parseInt(storedId, 10)
      if (!isNaN(id)) {
        setConversationId(id)
      }
    }
  }, [])

  // Load message history when conversation ID is available
  useEffect(() => {
    if (conversationId && userId) {
      loadHistory()
    }
  }, [conversationId, userId])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const loadHistory = async () => {
    if (!conversationId || !userId) return

    try {
      const response = await chatApi.getHistory(userId, conversationId)
      if (response.messages) {
        setMessages(
          response.messages.map((m) => ({
            id: m.id,
            role: m.role as 'user' | 'assistant',
            content: m.content,
            created_at: m.created_at,
          }))
        )
      }
    } catch (err) {
      console.error('Failed to load chat history:', err)
      // Don't show error, just start fresh
    }
  }

  const sendMessage = async () => {
    if (!input.trim() || !userId || isLoading) return

    const userMessage = input.trim()
    setInput('')
    setError(null)

    // Add user message to UI immediately
    const tempUserMessage: Message = {
      role: 'user',
      content: userMessage,
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, tempUserMessage])

    setIsLoading(true)

    try {
      const response = await chatApi.send(
        userId,
        userMessage,
        conversationId ?? undefined,
        userName ?? undefined,
        userEmail ?? undefined
      )

      // Save conversation ID
      if (response.conversation_id) {
        setConversationId(response.conversation_id)
        localStorage.setItem(
          CONVERSATION_ID_KEY,
          response.conversation_id.toString()
        )
      }

      // If chatbot modified tasks, notify the task list to refresh
      const taskModifyingTools = ['add_task', 'delete_task', 'complete_task', 'update_task']
      const hasTaskChanges = response.tool_calls?.some((tc) =>
        taskModifyingTools.includes(tc.name)
      )
      if (hasTaskChanges) {
        window.dispatchEvent(new CustomEvent('tasks-updated'))
      }

      // Add assistant response
      const assistantMessage: Message = {
        role: 'assistant',
        content: response.response,
        created_at: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, assistantMessage])
    } catch (err) {
      console.error('Chat error:', err)
      setError('Failed to send message. Please try again.')
      // Remove the optimistic user message on error
      setMessages((prev) => prev.slice(0, -1))
      setInput(userMessage) // Restore input
    } finally {
      setIsLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="fixed bottom-20 right-4 w-96 h-[500px] bg-background border rounded-lg shadow-xl flex flex-col z-50">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div>
          <h3 className="font-semibold">Todo Assistant</h3>
          <p className="text-xs text-muted-foreground">
            Manage your tasks with natural language
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="text-center text-muted-foreground text-sm mt-8">
            <p>Hi! I can help you manage your tasks.</p>
            <p className="mt-2">Try saying:</p>
            <ul className="mt-2 space-y-1">
              <li>&quot;Add a task to buy groceries&quot;</li>
              <li>&quot;Show my tasks&quot;</li>
              <li>&quot;Mark groceries as done&quot;</li>
            </ul>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <ChatMessage
              key={msg.id || idx}
              role={msg.role}
              content={msg.content}
              timestamp={msg.created_at}
            />
          ))
        )}

        {isLoading && (
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Thinking...</span>
          </div>
        )}

        {error && (
          <div className="text-destructive text-sm text-center p-2">
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            size="icon"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
