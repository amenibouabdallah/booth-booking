import { loginSchema } from "@/lib/validation"
import { loginEntreprise } from "@/lib/auth"
import { setAuthCookie } from "@/lib/cookies"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = loginSchema.parse(body)

    const result = await loginEntreprise(validatedData.email, validatedData.password)

    await setAuthCookie(result.token)

    return NextResponse.json(
      {
        success: true,
        user: {
          id: result.id,
          name: result.name,
          email: result.email,
        },
      },
      { status: 200 },
    )
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Login failed" }, { status: 401 })
  }
}
