import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import { prisma } from "./prisma"

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key"
const JWT_EXPIRY = "7d"

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function signToken(entrepriseId: string, email: string): string {
  return jwt.sign({ id: entrepriseId, email }, JWT_SECRET, { expiresIn: JWT_EXPIRY })
}

export function verifyToken(token: string): { id: string; email: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as {
      id: string
      email: string
    }
  } catch {
    return null
  }
}

export async function registerEntreprise(
  name: string,
  email: string,
  password: string,
  phone?: string,
  address?: string,
  allowedBoothWidth?: number,
) {
  const existingEntreprise = await prisma.entreprise.findUnique({
    where: { email },
  })

  if (existingEntreprise) {
    throw new Error("Email already registered")
  }

  const hashedPassword = await hashPassword(password)

  const entreprise = await prisma.entreprise.create({
    data: {
      name,
      email,
      password: hashedPassword,
      phone,
      address,
      allowedBoothWidth,
    },
  })

  return {
    id: entreprise.id,
    name: entreprise.name,
    email: entreprise.email,
    allowedBoothWidth: entreprise.allowedBoothWidth,
    token: signToken(entreprise.id, entreprise.email),
  }
}

export async function loginEntreprise(email: string, password: string) {
  const entreprise = await prisma.entreprise.findUnique({
    where: { email },
  })

  if (!entreprise) {
    throw new Error("Invalid credentials")
  }

  const isPasswordValid = await verifyPassword(password, entreprise.password)

  if (!isPasswordValid) {
    throw new Error("Invalid credentials")
  }

  return {
    id: entreprise.id,
    name: entreprise.name,
    email: entreprise.email,
    token: signToken(entreprise.id, entreprise.email),
  }
}

export async function getEntrepriseFromToken(token: string) {
  const decoded = verifyToken(token)

  if (!decoded) {
    return null
  }

  return prisma.entreprise.findUnique({
    where: { id: decoded.id },
    include: { booking: true },
  })
}
