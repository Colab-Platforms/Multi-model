"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { PlusCircle, MessageSquare, Trash2, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface Chat {
  id: string
  title: string
  lastMessage: string
  timestamp: Date
}

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface ChatSidebarProps {
  currentChatId: string | null
  onNewChat: () => void
  onLoadChat: (chatId: string, messages: Message[]) => void
}

export function ChatSidebar({ currentChatId, onNewChat, onLoadChat }: ChatSidebarProps) {
  const [chats, setChats] = useState<Chat[]>([])
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    fetchChats()
  }, [currentChatId])

  const fetchChats = async () => {
    try {
      const response = await fetch("/api/chat/history")
      const data = await response.json()
      setChats(data.chats || [])
    } catch (error) {
      console.error("Error fetching chats:", error)
    }
  }

  const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await fetch(`/api/chat/${chatId}`, { method: "DELETE" })
      setChats((prev) => prev.filter((chat) => chat.id !== chatId))
      if (currentChatId === chatId) {
        onNewChat()
      }
    } catch (error) {
      console.error("Error deleting chat:", error)
    }
  }

  const handleLoadChat = async (chatId: string) => {
    try {
      const response = await fetch(`/api/chat/${chatId}`)
      const data = await response.json()
      onLoadChat(chatId, data.messages)
      setIsOpen(false)
    } catch (error) {
      console.error("Error loading chat:", error)
    }
  }

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="text-lg font-semibold text-foreground">Colab-AI</h2>
        <Button onClick={onNewChat} size="sm" variant="ghost" className="h-8 w-8 p-0">
          <PlusCircle className="h-5 w-5 text-primary" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-2 p-3">
          {chats.length === 0 ? (
            <div className="py-8 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <p className="mt-2 text-sm text-muted-foreground">No chats yet</p>
            </div>
          ) : (
            chats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => handleLoadChat(chat.id)}
                className={cn(
                  "group relative w-full rounded-lg border border-border bg-muted/50 p-3 text-left transition-all hover:bg-muted",
                  currentChatId === chat.id && "border-primary bg-primary/10",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 overflow-hidden">
                    <h3 className="truncate text-sm font-medium text-foreground">{chat.title}</h3>
                    <p className="mt-1 truncate text-xs text-muted-foreground">{chat.lastMessage}</p>
                  </div>
                  <Button
                    onClick={(e) => handleDeleteChat(chat.id, e)}
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{new Date(chat.timestamp).toLocaleDateString()}</p>
              </button>
            ))
          )}
        </div>
      </ScrollArea>
    </>
  )

  return (
    <>
      {/* Mobile Toggle Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        size="icon"
        variant="ghost"
        className="fixed left-4 top-4 z-50 md:hidden"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Mobile Overlay */}
      {isOpen && <div onClick={() => setIsOpen(false)} className="fixed inset-0 z-40 bg-background/80 md:hidden" />}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-border bg-background transition-transform md:relative md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {sidebarContent}
      </aside>
    </>
  )
}
