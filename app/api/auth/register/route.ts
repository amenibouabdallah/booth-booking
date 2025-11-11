import { registerSchema } from "@/lib/validation"
import { registerEntreprise } from "@/lib/auth"
import { setAuthCookie } from "@/lib/cookies"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input data
    let validatedData
    try {
      validatedData = registerSchema.parse(body)
    } catch (validationError: any) {
      const errorMessage = validationError.errors?.[0]?.message || "Invalid registration data"
      return NextResponse.json({ 
        error: errorMessage,
        field: validationError.errors?.[0]?.path?.[0] || null
      }, { status: 400 })
    }

    // Attempt to register the entreprise
    const result = await registerEntreprise(
      validatedData.name,
      validatedData.email,
      validatedData.password,
      validatedData.phone,
      validatedData.address,
    )

    // Set authentication cookie
    await setAuthCookie(result.token)

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful! Welcome to JetXpo.",
        user: {
          id: result.id,
          name: result.name,
          email: result.email,
        },
      },
      { status: 201 },
    )
  } catch (error: any) {
    console.error("[REGISTER] Error:", error)
    
    // Handle specific error types
    if (error.message?.includes("Email already registered") || error.message?.includes("already exists")) {
      return NextResponse.json({ 
        error: "This email address is already registered. Please try logging in instead.",
        field: "email"
      }, { status: 409 }) // Conflict
    }
    
    if (error.message?.includes("Company name") && error.message?.includes("already exists")) {
      return NextResponse.json({ 
        error: "A company with this name is already registered. Please use a different name.",
        field: "name"
      }, { status: 409 })
    }

    // Handle validation errors from auth layer
    if (error.message?.includes("password")) {
      return NextResponse.json({ 
        error: "Password does not meet security requirements",
        field: "password"
      }, { status: 400 })
    }

    if (error.message?.includes("email")) {
      return NextResponse.json({ 
        error: "Invalid email address format",
        field: "email"
      }, { status: 400 })
    }

    // Generic error fallback
    return NextResponse.json({ 
      error: "Registration failed. Please try again later or contact support.",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 })
  }
}
