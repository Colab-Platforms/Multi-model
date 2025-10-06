import { getDatabase } from "../mongodb"
import { ObjectId } from "mongodb"

export interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export interface Chat {
  _id?: ObjectId
  userId?: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

export async function createChat(chat: Omit<Chat, "_id" | "createdAt" | "updatedAt">) {
  const db = await getDatabase()
  const chatsCollection = db.collection<Chat>("chats")

  const newChat: Chat = {
    ...chat,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const result = await chatsCollection.insertOne(newChat)
  return { ...newChat, _id: result.insertedId }
}

export async function getChatById(chatId: string) {
  const db = await getDatabase()
  const chatsCollection = db.collection<Chat>("chats")

  return await chatsCollection.findOne({ _id: new ObjectId(chatId) })
}

export async function updateChat(chatId: string, messages: Message[]) {
  const db = await getDatabase()
  const chatsCollection = db.collection<Chat>("chats")

  const title = messages.length > 0 ? messages[0].content.slice(0, 50) : "New Chat"

  await chatsCollection.updateOne(
    { _id: new ObjectId(chatId) },
    {
      $set: {
        messages,
        title,
        updatedAt: new Date(),
      },
    },
  )
}

export async function getAllChats(userId?: string) {
  const db = await getDatabase()
  const chatsCollection = db.collection<Chat>("chats")

  const query = userId ? { userId } : {}
  const chats = await chatsCollection.find(query).sort({ updatedAt: -1 }).limit(50).toArray()

  return chats.map((chat) => ({
    id: chat._id?.toString() || "",
    title: chat.title,
    lastMessage: chat.messages[chat.messages.length - 1]?.content || "",
    timestamp: chat.updatedAt,
  }))
}

export async function deleteChat(chatId: string) {
  const db = await getDatabase()
  const chatsCollection = db.collection<Chat>("chats")

  await chatsCollection.deleteOne({ _id: new ObjectId(chatId) })
}
