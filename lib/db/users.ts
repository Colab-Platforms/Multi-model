import clientPromise from "@/lib/mongodb"
import bcrypt from "bcryptjs"

export interface User {
  _id?: string
  name: string
  email: string
  password: string
  createdAt: Date
}

export async function createUser(name: string, email: string, password: string) {
  const client = await clientPromise
  const db = client.db("pointer_ai")

  // Check if user already exists
  const existingUser = await db.collection("users").findOne({ email })
  if (existingUser) {
    throw new Error("User already exists")
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10)

  // Create user
  const result = await db.collection("users").insertOne({
    name,
    email,
    password: hashedPassword,
    createdAt: new Date(),
  })

  return {
    _id: result.insertedId.toString(),
    name,
    email,
    createdAt: new Date(),
  }
}

export async function verifyUser(email: string, password: string) {
  const client = await clientPromise
  const db = client.db("pointer_ai")

  // Find user
  const user = await db.collection("users").findOne({ email })
  if (!user) {
    throw new Error("Invalid credentials")
  }

  // Verify password
  const isValid = await bcrypt.compare(password, user.password)
  if (!isValid) {
    throw new Error("Invalid credentials")
  }

  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  }
}
