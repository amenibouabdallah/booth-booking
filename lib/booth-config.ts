// Booth layout configuration for JetXpo
// Total width: 36m with maximum 1m spacing between booths
// Line 1: One 15m center booth (Startup village) surrounded by 4m and 3m booths
// Line 2: Only 3m and 4m booths (no center booth)
// Specific enterprise assignments with dedicated booth sizes

export interface BoothLayout {
  line: number
  code: string
  position: number // Distance from left edge in meters
  width: number // Width in meters
  isCenter: boolean // Is this the 15m center booth
  assignedTo?: string // Enterprise name for this booth
}

export const TOTAL_WIDTH = 36
const SIDE_MARGIN = 1 // 1m on each side
const USABLE_WIDTH = TOTAL_WIDTH - 2 * SIDE_MARGIN // 34m usable
const SPACING = 0.5 // 0.5m spacing between booths

// Updated booth configuration based on enterprise requirements
export const boothLayouts: BoothLayout[] = [
  // LINE 1 - Left side of center booth
  {
    line: 1,
    code: "BOOTH_1_01",
    position: SIDE_MARGIN,
    width: 3,
    isCenter: false,
  },
  {
    line: 1,
    code: "BOOTH_1_02", 
    position: SIDE_MARGIN + 3 + SPACING,
    width: 4,
    isCenter: false,
  },
  {
    line: 1,
    code: "BOOTH_1_03",
    position: SIDE_MARGIN + 3 + SPACING + 4 + SPACING,
    width: 3,
    isCenter: false,
  },
  {
    line: 1,
    code: "BOOTH_1_04",
    position: SIDE_MARGIN + 3 + SPACING + 4 + SPACING + 3 + SPACING,
    width: 3,
    isCenter: false,
  },

  // LINE 1 - Center booth (15m Startup Village)
  {
    line: 1,
    code: "BOOTH_1_CENTER",
    position: SIDE_MARGIN + 3 + SPACING + 4 + SPACING + 3 + SPACING + 3 + SPACING,
    width: 15,
    isCenter: true,
  },

  // LINE 1 - Right side of center booth
  {
    line: 1,
    code: "BOOTH_1_05",
    position: SIDE_MARGIN + 3 + SPACING + 4 + SPACING + 3 + SPACING + 3 + SPACING + 15 + SPACING,
    width: 3,
    isCenter: false,
  },
  {
    line: 1,
    code: "BOOTH_1_06",
    position: SIDE_MARGIN + 3 + SPACING + 4 + SPACING + 3 + SPACING + 3 + SPACING + 15 + SPACING + 3 + SPACING,
    width: 3,
    isCenter: false,
  },

  // LINE 2 - Only 3m and 4m booths, no center booth
  {
    line: 2,
    code: "BOOTH_2_01",
    position: SIDE_MARGIN,
    width: 3,
    isCenter: false,
  },
  {
    line: 2,
    code: "BOOTH_2_02",
    position: SIDE_MARGIN + 3 + SPACING,
    width: 3,
    isCenter: false,
  },
  {
    line: 2,
    code: "BOOTH_2_03",
    position: SIDE_MARGIN + 3 + SPACING + 3 + SPACING,
    width: 4,
    isCenter: false,
  },
  {
    line: 2,
    code: "BOOTH_2_04",
    position: SIDE_MARGIN + 3 + SPACING + 3 + SPACING + 4 + SPACING,
    width: 3,
    isCenter: false,
  },
  {
    line: 2,
    code: "BOOTH_2_05",
    position: SIDE_MARGIN + 3 + SPACING + 3 + SPACING + 4 + SPACING + 3 + SPACING,
    width: 3,
    isCenter: false,
  },
  {
    line: 2,
    code: "BOOTH_2_06",
    position: SIDE_MARGIN + 3 + SPACING + 3 + SPACING + 4 + SPACING + 3 + SPACING + 3 + SPACING,
    width: 3,
    isCenter: false,
  },
  {
    line: 2,
    code: "BOOTH_2_07",
    position: SIDE_MARGIN + 3 + SPACING + 3 + SPACING + 4 + SPACING + 3 + SPACING + 3 + SPACING + 3 + SPACING,
    width: 3,
    isCenter: false,
  },
  {
    line: 2,
    code: "BOOTH_2_08",
    position: SIDE_MARGIN + 3 + SPACING + 3 + SPACING + 4 + SPACING + 3 + SPACING + 3 + SPACING + 3 + SPACING + 3 + SPACING,
    width: 3,
    isCenter: false,
  },
]

export const seedBooths = async () => {
  const { prisma } = await import("./prisma")

  for (const layout of boothLayouts) {
    await prisma.booth.upsert({
      where: { code: layout.code },
      update: {},
      create: {
        code: layout.code,
        line: layout.line,
        position: layout.position,
        width: layout.width,
        isCenter: layout.isCenter,
      },
    })
  }
}
