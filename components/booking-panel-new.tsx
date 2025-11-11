"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import type { BookingData } from "@/types"

interface BookingPanelProps {
  selectedBooth: string | null
  userBooking: BookingData | null
  onBookingChange?: () => void
  currentUser?: {
    name: string
    allowedBoothWidth?: number
  } | null
}

export function BookingPanel({ selectedBooth, userBooking, onBookingChange, currentUser }: BookingPanelProps) {
  const [loading, setLoading] = useState(false)

  const handleBook = async () => {
    if (!selectedBooth) {
      toast.error("Please select a booth from the map above")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ boothCode: selectedBooth }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 409) {
          toast.error(data.error, { 
            duration: 6000,
            description: "Please select a different booth or cancel your existing booking."
          })
        } else if (response.status === 404) {
          toast.error("Selected booth not found. Please refresh and try again.")
        } else if (response.status === 401) {
          toast.error("Authentication expired. Please login again.")
          setTimeout(() => window.location.href = "/login", 2000)
        } else {
          toast.error(data.error || "Failed to book booth. Please try again.")
        }
        return
      }

      toast.success(`Booth ${selectedBooth} booked successfully!`, {
        duration: 5000,
        description: "You can view your booking details below."
      })
      
      onBookingChange?.()
    } catch (error) {
      console.error("Booking error:", error)
      toast.error("Network error occurred. Please check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!userBooking) return

    const confirmCancel = window.confirm(
      `Are you sure you want to cancel your reservation for ${userBooking.boothCode}?`
    )
    
    if (!confirmCancel) return

    setLoading(true)

    try {
      const response = await fetch("/api/bookings", {
        method: "DELETE",
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 404) {
          toast.error("No booking found to cancel.")
        } else if (response.status === 401) {
          toast.error("Authentication expired. Please login again.")
          setTimeout(() => window.location.href = "/login", 2000)
        } else {
          toast.error(data.error || "Failed to cancel booking. Please try again.")
        }
        return
      }

      toast.success("Booking cancelled successfully!")
      onBookingChange?.()
    } catch (error) {
      console.error("Cancel booking error:", error)
      toast.error("Network error occurred. Please check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-white shadow-lg border border-slate-200 h-full">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/>
          </svg>
          Booth Booking
        </CardTitle>
        <CardDescription className="text-slate-600">
          {userBooking ? "Manage your current reservation" : "Select and book your exhibition space"}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4 h-full flex flex-col">
        {userBooking ? (
          <div className="space-y-4 flex-1">
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-green-900 text-lg mb-1">Booking Confirmed</h3>
                  <p className="text-lg font-bold text-green-800 mb-2">
                    {userBooking.boothCode?.replace("BOOTH_", "").replace("_", "-") || "N/A"}
                  </p>
                  <div className="space-y-1 text-sm text-green-700">
                    <p>
                      <span className="font-medium">Width:</span> {userBooking.boothWidth || "N/A"}m
                    </p>
                    <p>
                      <span className="font-medium">Line:</span> {userBooking.boothLine || "N/A"}
                    </p>
                    <p>
                      <span className="font-medium">Booth Code:</span> {userBooking.boothCode || "N/A"}
                    </p>
                  </div>
                  <p className="text-xs text-green-600 mt-3">
                    Booked on {new Date(userBooking.bookedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })} at {new Date(userBooking.bookedAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            </div>

            <Button 
              onClick={handleCancel} 
              disabled={loading} 
              variant="destructive"
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Cancelling...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/>
                  </svg>
                  Cancel Reservation
                </div>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Selection Area */}
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-slate-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/>
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">Selected Booth</p>
                  <p className="text-xs text-slate-500">Click on the map to select</p>
                </div>
              </div>
              
              {selectedBooth ? (
                <div className="bg-white rounded-lg p-4 border-2 border-red-200 shadow-sm">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-800 mb-2">{selectedBooth}</p>
                    <p className="text-sm text-slate-600 mb-3">Ready for booking</p>
                    
                    <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                      <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
                      </svg>
                      <span className="text-sm text-blue-700 font-medium">Click confirm to reserve</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg p-4 border-2 border-dashed border-slate-300 text-center">
                  <div className="text-slate-400 mb-3">
                    <svg className="w-10 h-10 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd"/>
                    </svg>
                  </div>
                  <p className="text-lg font-medium text-slate-500 mb-1">No booth selected</p>
                  <p className="text-sm text-slate-400">Browse available booths on the map</p>
                </div>
              )}
            </div>

            {/* User Booth Size Restriction */}
            {currentUser?.allowedBoothWidth && (
              <div className="bg-amber-50 rounded-lg p-3 border border-amber-200">
                <h4 className="font-semibold text-amber-900 mb-2 flex items-center gap-2 text-sm">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                  </svg>
                  Booth Size Restriction
                </h4>
                <p className="text-sm text-amber-800">
                  You can only book <span className="font-bold">{currentUser.allowedBoothWidth}m booths</span>.
                </p>
              </div>
            )}

            {/* Action Button */}
            <Button
              onClick={handleBook}
              disabled={loading || !selectedBooth}
              className="w-full bg-red-700 hover:bg-red-800 text-white py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Processing...
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                  </svg>
                  Confirm Booking
                </div>
              )}
            </Button>

            {!selectedBooth && (
              <div className="text-center p-2 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-sm text-amber-700">
                  💡 Select a booth from the map to enable booking
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}