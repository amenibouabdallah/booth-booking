"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { BoothDisplay } from "@/components/booth-display"
import { BookingPanel } from "@/components/booking-panel"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import type { BoothData } from "@/types"

const fetcher = (url: string) => fetch(url, {
  headers: { 'Cache-Control': 'no-cache' }
}).then((r) => r.json())

export default function DashboardPage() {
  const router = useRouter()
  const [selectedBooth, setSelectedBooth] = useState<string | null>(null)
  const [userData, setUserData] = useState<any>(null)
  const [lastUpdateTime, setLastUpdateTime] = useState(Date.now())
  const [isOnline, setIsOnline] = useState(true)

  // Fetch booths with aggressive real-time updates
  const { data: boothsData, mutate: refetchBooths, error: boothsError } = useSWR(
    "/api/booths", 
    fetcher, 
    { 
      refreshInterval: 2000, // Update every 2 seconds
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      dedupingInterval: 1000, // Prevent duplicate requests within 1 second
      onSuccess: () => setLastUpdateTime(Date.now()),
      onError: (err) => {
        console.error("Booths fetch error:", err)
        setIsOnline(false)
      }
    }
  )

  // Fetch user's booking
  const { data: bookingData, mutate: refetchBooking, error: bookingError } = useSWR(
    "/api/bookings", 
    fetcher, 
    { 
      refreshInterval: 3000, // Update every 3 seconds
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      onSuccess: () => setIsOnline(true),
      onError: (err) => {
        console.error("Booking fetch error:", err)
      }
    }
  )

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      toast.success("Connection restored! Syncing latest data...", { duration: 2000 })
      refetchBooths()
      refetchBooking()
    }
    
    const handleOffline = () => {
      setIsOnline(false)
      toast.error("Connection lost. Data may not be up to date.", { duration: 3000 })
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [refetchBooths, refetchBooking])

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/me", { method: "GET" })
        if (!response.ok) {
          router.push("/login")
        } else {
          const data = await response.json()
          setUserData(data.user)
        }
      } catch {
        router.push("/login")
      }
    }

    checkAuth()
  }, [router])

  // Validate selected booth is still available
  useEffect(() => {
    if (selectedBooth && boothsData) {
      const booth = boothsData.find((b: BoothData) => b.code === selectedBooth)
      if (booth?.bookedBy && booth.bookedBy !== userData?.name) {
        toast.warning(`Booth ${selectedBooth} was just booked by ${booth.bookedBy}. Please select another booth.`, {
          duration: 5000
        })
        setSelectedBooth(null)
      }
    }
  }, [selectedBooth, boothsData, userData?.name])

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      toast.success("Logged out successfully")
      router.push("/")
    } catch {
      toast.error("Logout failed")
    }
  }

  const handleBoothClick = (boothCode: string) => {
    if (!boothsData) return

    const booth = boothsData.find((b: BoothData) => b.code === boothCode)
    
    if (booth?.bookedBy) {
      if (booth.bookedBy === userData?.name) {
        toast.info("This is your current booth reservation")
      } else {
        toast.warning(`Booth ${boothCode} is already booked by ${booth.bookedBy}`)
      }
      return
    }

    // Check if the booth width matches the user's allowed booth width
    if (userData?.allowedBoothWidth && booth?.width && booth.width !== userData.allowedBoothWidth) {
      toast.error(`This booth is ${booth.width}m wide, but you can only book ${userData.allowedBoothWidth}m booths. Please select a different booth.`, {
        duration: 6000
      })
      return
    }

    setSelectedBooth(boothCode)
    toast.info(`Selected booth ${boothCode}. Click "Confirm Reservation" to book it.`)
  }

  const handleBookingChange = () => {
    // Force immediate refresh of both booths and booking data
    Promise.all([refetchBooths(), refetchBooking()]).then(() => {
      setSelectedBooth(null)
      toast.success("Booth data refreshed!", { duration: 2000 })
    }).catch(() => {
      toast.error("Failed to refresh data. Please reload the page.")
    })
  }

  // Format booths data for display
  const bookedBooths: { [key: string]: string } = {}
  if (boothsData) {
    boothsData.forEach((booth: BoothData) => {
      if (booth.bookedBy) {
        bookedBooths[booth.code] = booth.bookedBy
      }
    })
  }

  const availableBoothsCount = boothsData ? boothsData.filter((b: BoothData) => !b.bookedBy).length : 0
  const totalBooths = boothsData?.length || 0

  if (!userData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">JetXpo Dashboard</h1>
            <p className="text-slate-600 mt-1">Welcome back, <span className="font-semibold text-slate-800">{userData.name}</span></p>
          </div>
          <Button 
            onClick={handleLogout} 
            variant="outline" 
            className="border-slate-300 bg-white hover:bg-slate-50 text-slate-700"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd"/>
            </svg>
            Logout
          </Button>
        </div>

        {/* Connection Status */}
        {!isOnline && (
          <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-center gap-2 text-orange-800">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
              </svg>
              <span className="font-medium">Connection Issue</span>
              <span className="text-sm">- Data may not be current. Trying to reconnect...</span>
            </div>
          </div>
        )}

        {/* Main Content Grid Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Left Sidebar - Booking Panel */}
          <div className="xl:col-span-1">
            <BookingPanel
              selectedBooth={selectedBooth}
              userBooking={bookingData?.booking || null}
              onBookingChange={handleBookingChange}
              currentUser={{
                name: userData.name,
                allowedBoothWidth: userData.allowedBoothWidth
              }}
            />
          </div>

          {/* Main Content Area - Booth Display */}
          <div className="xl:col-span-3">
            <BoothDisplay 
              booths={boothsData || []}
              bookings={boothsData?.filter((b: any) => b.booking).map((b: any) => ({
                ...b.booking,
                entreprise: b.booking.entreprise
              })) || []}
              selectedBooth={selectedBooth} 
              onBoothSelect={handleBoothClick}
              currentUser={{
                name: userData.name,
                allowedBoothWidth: userData.allowedBoothWidth
              }}
            />
          </div>
        </div>

        {/* Stats Grid - Below Main Content */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {/* Booth Availability Stats */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-orange-500'} animate-pulse`}></div>
              <h3 className="font-semibold text-slate-900">Booth Availability</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600">Available:</span>
                <span className="font-bold text-green-600">{availableBoothsCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Booked:</span>
                <span className="font-bold text-red-600">{totalBooths - availableBoothsCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Total:</span>
                <span className="font-bold text-slate-900">{totalBooths}</span>
              </div>
              <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${totalBooths > 0 ? (availableBoothsCount / totalBooths) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-3">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
              </svg>
              <h3 className="font-semibold text-slate-900">System Status</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600">Connection:</span>
                <span className={`font-medium ${isOnline ? 'text-green-600' : 'text-orange-600'}`}>
                  {isOnline ? 'Online' : 'Reconnecting...'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Last Update:</span>
                <span className="text-sm text-slate-500">
                  {new Date(lastUpdateTime).toLocaleTimeString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Auto-Refresh:</span>
                <span className="text-sm text-green-600">Every 2s</span>
              </div>
            </div>
          </div>

          {/* User Info */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-3">
              <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
              </svg>
              <h3 className="font-semibold text-slate-900">Your Profile</h3>
            </div>
            <div className="space-y-2">
              <div>
                <span className="text-slate-600 block text-sm">Enterprise:</span>
                <span className="font-medium text-slate-900">{userData.name}</span>
              </div>
              {userData.allowedBoothWidth && (
                <div>
                  <span className="text-slate-600 block text-sm">Allowed Booth Size:</span>
                  <span className="font-bold text-blue-600">{userData.allowedBoothWidth}m</span>
                </div>
              )}
              <div>
                <span className="text-slate-600 block text-sm">Booking Status:</span>
                <span className={`font-medium ${bookingData?.booking ? 'text-green-600' : 'text-orange-600'}`}>
                  {bookingData?.booking ? 'Booth Reserved' : 'No Booking'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-3">
              <svg className="w-5 h-5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"/>
              </svg>
              <h3 className="font-semibold text-slate-900">Quick Stats</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600">3m Booths:</span>
                <span className="font-medium text-slate-900">12</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">4m Booths:</span>
                <span className="font-medium text-slate-900">2</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">15m Center:</span>
                <span className="font-medium text-slate-900">1</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Occupancy:</span>
                <span className="font-bold text-blue-600">
                  {totalBooths > 0 ? Math.round(((totalBooths - availableBoothsCount) / totalBooths) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Error States */}
        {(boothsError || bookingError) && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-800">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
              </svg>
              <span className="font-medium">Data Loading Error</span>
              <button 
                onClick={() => {refetchBooths(); refetchBooking()}}
                className="ml-auto text-sm bg-red-100 hover:bg-red-200 px-3 py-1 rounded transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
