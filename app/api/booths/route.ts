import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

// Get all booths with booking info
export async function GET() {
  try {
    const booths = await prisma.booth.findMany({
      include: {
        booking: {
          include: {
            entreprise: {
              select: { name: true, email: true },
            },
          },
        },
      },
      orderBy: [{ line: "asc" }, { position: "asc" }],
    })

    const formattedBooths = booths.map((booth) => ({
      ...booth,
      bookedBy: booth.booking?.entreprise.name || null,
    }))

    return NextResponse.json(formattedBooths)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch booths" }, { status: 500 })
  }
}
