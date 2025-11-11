export interface BookingData {
  id: string
  boothCode: string
  boothWidth: number
  boothLine: number
  bookedAt: string
}

export interface BoothData {
  id: string
  code: string
  line: number
  position: number
  width: number
  isCenter: boolean
  booking: any | null
  bookedBy: string | null
}
