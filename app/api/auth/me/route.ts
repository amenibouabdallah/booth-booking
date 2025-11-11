import { getAuthCookie } from "@/lib/cookies"
import { getEntrepriseFromToken } from "@/lib/auth"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const token = await getAuthCookie()

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const entreprise = await getEntrepriseFromToken(token)

    if (!entreprise) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    return NextResponse.json({
      user: {
        id: entreprise.id,
        name: entreprise.name,
        email: entreprise.email,
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Authentication check failed" }, { status: 500 })
  }
}
