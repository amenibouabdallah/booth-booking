import { prisma } from "@/lib/prisma"
import { getAuthCookie } from "@/lib/cookies"
import { getEntrepriseFromToken } from "@/lib/auth"
import { boothBookingSchema } from "@/lib/validation"
import { type NextRequest, NextResponse } from "next/server"

// Create a new booking with race condition protection
export async function POST(request: NextRequest) {
  try {
    const token = await getAuthCookie()

    if (!token) {
      return NextResponse.json({ error: "Unauthorized - Please login to book a booth" }, { status: 401 })
    }

    const entreprise = await getEntrepriseFromToken(token)

    if (!entreprise) {
      return NextResponse.json({ error: "Invalid authentication token" }, { status: 401 })
    }

    const body = await request.json()
    
    // Validate input
    try {
      const validatedData = boothBookingSchema.parse(body)
      var { boothCode } = validatedData
    } catch (validationError: any) {
      return NextResponse.json({ 
        error: validationError.errors?.[0]?.message || "Invalid booth selection" 
      }, { status: 400 })
    }

    // Use a transaction to prevent race conditions
    const result = await prisma.$transaction(async (tx) => {
      // Check if user already has a booking
      const existingBooking = await tx.booking.findUnique({
        where: { entrepriseId: entreprise.id },
        include: { booth: true }
      })

      if (existingBooking) {
        throw new Error(`You already have booth ${existingBooking.booth.code} booked. Please cancel your current booking first.`)
      }

      // Find the booth with current booking status
      const booth = await tx.booth.findUnique({
        where: { code: boothCode },
        include: { booking: true },
      })

      if (!booth) {
        throw new Error("Selected booth does not exist")
      }

      if (booth.booking) {
        // Get the company that booked it
        const bookingDetails = await tx.booking.findUnique({
          where: { id: booth.booking.id },
          include: { entreprise: { select: { name: true } } }
        })
        throw new Error(
          `Booth ${boothCode} is already booked by ${bookingDetails?.entreprise?.name || 'another company'}. Please select a different booth.`
        )
      }

      // Check if the enterprise is allowed to book this booth size
      if (entreprise.allowedBoothWidth && entreprise.allowedBoothWidth !== booth.width) {
        throw new Error(
          `You are only allowed to book ${entreprise.allowedBoothWidth}m booths. The selected booth (${boothCode}) is ${booth.width}m wide. Please select a booth that matches your assigned width.`
        )
      }

      // Create the booking atomically
      const booking = await tx.booking.create({
        data: {
          entrepriseId: entreprise.id,
          boothId: booth.id,
          status: "confirmed"
        },
        include: {
          entreprise: { select: { name: true, email: true } },
          booth: true,
        },
      })

      return booking
    }, {
      // Set transaction timeout
      timeout: 10000, // 10 seconds
    })

    return NextResponse.json(
      {
        success: true,
        message: `Booth ${result.booth.code} successfully booked!`,
        booking: {
          id: result.id,
          boothCode: result.booth.code,
          boothWidth: result.booth.width,
          boothLine: result.booth.line,
          isCenter: result.booth.isCenter,
          bookedAt: result.bookedAt,
          status: result.status,
        },
      },
      { status: 201 },
    )
  } catch (error: any) {
    console.error("[BOOKING] Error:", error)
    
    // Handle specific error types
    if (error.message.includes("already booked")) {
      return NextResponse.json({ error: error.message }, { status: 409 }) // Conflict
    }
    
    if (error.message.includes("You already have")) {
      return NextResponse.json({ error: error.message }, { status: 409 }) // Conflict
    }

    if (error.message.includes("does not exist")) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }

    return NextResponse.json({ 
      error: error.message || "Booking failed due to an unexpected error" 
    }, { status: 500 })
  }
}

// Get user's booking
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

    const booking = await prisma.booking.findUnique({
      where: { entrepriseId: entreprise.id },
      include: { booth: true },
    })

    return NextResponse.json(
      {
        booking: booking
          ? {
              id: booking.id,
              boothCode: booking.booth.code,
              boothWidth: booking.booth.width,
              boothLine: booking.booth.line,
              isCenter: booking.booth.isCenter,
              bookedAt: booking.bookedAt,
              status: booking.status,
            }
          : null,
      },
      { 
        status: 200,
        headers: {
          // Prevent caching for real-time updates
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      },
    )
  } catch (error: any) {
    console.error("[BOOKING_GET] Error:", error)
    return NextResponse.json({ error: "Failed to fetch booking information" }, { status: 500 })
  }
}

// Cancel a booking
export async function DELETE(request: NextRequest) {
  try {
    const token = await getAuthCookie()

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const entreprise = await getEntrepriseFromToken(token)

    if (!entreprise) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    // Use transaction for consistency
    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { entrepriseId: entreprise.id },
        include: { booth: true }
      })

      if (!booking) {
        throw new Error("No active booking found to cancel")
      }

      await tx.booking.delete({
        where: { id: booking.id },
      })

      return booking
    })

    return NextResponse.json({ 
      success: true, 
      message: `Booth ${result.booth.code} booking has been cancelled successfully`,
      cancelledBooth: result.booth.code
    }, { status: 200 })

  } catch (error: any) {
    console.error("[BOOKING_DELETE] Error:", error)
    
    if (error.message.includes("No active booking")) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }
    
    return NextResponse.json({ error: "Failed to cancel booking" }, { status: 500 })
  }
}
