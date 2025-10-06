import { type NextRequest, NextResponse } from "next/server"
import { getChatById, deleteChat } from "@/lib/db/chats"

export async function GET(request: NextRequest, { params }: { params: { chatId: string } }) {
  try {
    const chat = await getChatById(params.chatId)

    if (!chat) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 })
    }

    return NextResponse.json({ messages: chat.messages })
  } catch (error) {
    console.error("Error fetching chat:", error)
    return NextResponse.json({ error: "Failed to fetch chat" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { chatId: string } }) {
  try {
    await deleteChat(params.chatId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting chat:", error)
    return NextResponse.json({ error: "Failed to delete chat" }, { status: 500 })
  }
}
