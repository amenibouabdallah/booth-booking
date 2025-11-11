"use client"

import { useState, useEffect } from "react"
import { TOTAL_WIDTH, boothLayouts } from "@/lib/booth-config"
import type { BoothData } from "@/types"

interface BoothDisplayProps {
  booths: BoothData[]
  bookings: any[]
  selectedBooth: string | null
  onBoothSelect: (boothCode: string) => void
  currentUser?: { 
    name: string
    allowedBoothWidth?: number 
  } | null
}

export function BoothDisplay({ booths, bookings, selectedBooth, onBoothSelect, currentUser }: BoothDisplayProps) {
  const scale = 35
  const lineHeight = 140
  const lineGap = 80

  // Create a lookup for booked booths
  const bookedBooths: Record<string, string> = {}
  bookings.forEach(booking => {
    const booth = booths.find(b => b.id === booking.boothId)
    if (booth) {
      bookedBooths[booth.code] = booking.entreprise?.name || "Booked"
    }
  })

  // Helper function to check if a booth is available for the current user
  const isBoothAvailable = (booth: any) => {
    if (!currentUser?.allowedBoothWidth) return true
    return booth.width === currentUser.allowedBoothWidth
  }

  return (
    <div className="w-full bg-linear-to-br from-slate-50 via-blue-50 to-red-50 p-8 rounded-2xl border border-slate-200 shadow-2xl">
      <div className="flex justify-center mb-8">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-slate-900 mb-2">
            <span className="text-red-800">Cité Culturelle de Tunis</span>
          </h2>
          <p className="text-xl text-slate-700">JetXpo 2025 - Interactive Booth Map</p>
          <div className="mt-2 h-1 bg-linear-to-r from-red-600 to-blue-600 rounded-full mx-auto w-32"></div>
        </div>
      </div>

      {/* Scrollable container for the SVG */}
      <div className="relative">
        {/* Scroll indicator */}
        <div className="flex items-center justify-center gap-2 mb-4 p-2 bg-blue-50 rounded-lg border border-blue-200">
          <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"/>
          </svg>
          <span className="text-sm text-blue-700 font-medium">
            Scroll horizontally to see all booths
          </span>
          <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L12.586 11H1a1 1 0 110-2h11.586L8.293 4.707a1 1 0 010-1.414z" clipRule="evenodd"/>
          </svg>
        </div>
        
        <div className="w-full overflow-x-auto overflow-y-hidden bg-white rounded-xl border border-slate-300 shadow-xl scrollbar-thin scrollbar-thumb-slate-400 scrollbar-track-slate-200">
          <svg
            width={TOTAL_WIDTH * scale + 120}
            height={lineHeight * 2 + lineGap + 120}
            className="min-w-full"
            style={{ minWidth: `${TOTAL_WIDTH * scale + 80}px` }}
          >
          {/* Background pattern */}
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f5f9" strokeWidth="1"/>
            </pattern>
            <linearGradient id="centerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" style={{stopColor:"#fbbf24", stopOpacity:1}} />
              <stop offset="50%" style={{stopColor:"#f59e0b", stopOpacity:1}} />
              <stop offset="100%" style={{stopColor:"#fbbf24", stopOpacity:1}} />
            </linearGradient>
            <linearGradient id="availableGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" style={{stopColor:"#f8fafc", stopOpacity:1}} />
              <stop offset="50%" style={{stopColor:"#e2e8f0", stopOpacity:1}} />
              <stop offset="100%" style={{stopColor:"#f8fafc", stopOpacity:1}} />
            </linearGradient>
            <linearGradient id="bookedGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" style={{stopColor:"#991b1b", stopOpacity:1}} />
              <stop offset="50%" style={{stopColor:"#7f1d1d", stopOpacity:1}} />
              <stop offset="100%" style={{stopColor:"#991b1b", stopOpacity:1}} />
            </linearGradient>
          </defs>
          
          {/* Full-width background grid */}
          <rect width={TOTAL_WIDTH * scale + 60} height="100%" fill="url(#grid)" />

        {/* Line 1 booths */}
        <g transform="translate(40, 50)">
          <text x={0} y={-20} className="text-lg font-bold fill-red-800">
            Line 1 - Premium Exhibition Area
          </text>
          <rect x={-5} y={-5} width={TOTAL_WIDTH * scale + 60} height={lineHeight + 10} 
                fill="none" stroke="#dc2626" strokeWidth="2" strokeDasharray="5,5" rx="8" opacity="0.5"/>
          
          {boothLayouts
            .filter((b) => b.line === 1)
            .map((booth) => {
              const isBooked = booth.code in bookedBooths
              const isSelected = selectedBooth === booth.code
              const isAvailableForUser = isBoothAvailable(booth)
              const xPos = booth.position * scale
              const width = booth.width * scale

              return (
                <g key={booth.code} className={onBoothSelect ? "cursor-pointer" : ""}>
                  <rect
                    x={xPos}
                    y={0}
                    width={width}
                    height={lineHeight}
                    fill={booth.isCenter ? "url(#centerGradient)" : isBooked ? "url(#bookedGradient)" : "url(#availableGradient)"}
                    stroke={isSelected ? "#dc2626" : booth.isCenter ? "#d97706" : isBooked ? "#450a0a" : !isAvailableForUser ? "#f59e0b" : "#94a3b8"}
                    strokeWidth={isSelected ? "4" : !isAvailableForUser ? "3" : "2"}
                    rx="8"
                    className={onBoothSelect ? "hover:opacity-90 transition-all duration-200" : ""}
                    onClick={() => onBoothSelect?.(booth.code)}
                    filter={isSelected ? "drop-shadow(0 0 10px rgba(220, 38, 38, 0.6))" : ""}
                    opacity={!isAvailableForUser && !isBooked ? "0.6" : "1"}
                  />
                  
                  {/* Booth code label */}
                  <text
                    x={xPos + width / 2}
                    y={25}
                    textAnchor="middle"
                    className="text-xs font-bold fill-slate-800 pointer-events-none"
                  >
                    {booth.code.replace("BOOTH_", "").replace("_", "-")}
                  </text>
                  
                  {/* Width label */}
                  <text
                    x={xPos + width / 2}
                    y={lineHeight / 2 + 5}
                    textAnchor="middle"
                    className="text-xl font-bold fill-slate-900 pointer-events-none"
                  >
                    {booth.width}m
                  </text>
                  
                  {/* Enterprise assignment label */}
                  {booth.assignedTo && (
                    <text
                      x={xPos + width / 2}
                      y={lineHeight / 2 + 25}
                      textAnchor="middle"
                      className="text-xs font-medium fill-slate-700 pointer-events-none"
                    >
                      {booth.assignedTo}
                    </text>
                  )}
                  
                  {/* Center booth special label */}
                  {booth.isCenter && (
                    <text
                      x={xPos + width / 2}
                      y={lineHeight / 2 + 45}
                      textAnchor="middle"
                      className="text-sm font-bold fill-amber-800 pointer-events-none"
                    >
                      PREMIUM CENTER
                    </text>
                  )}
                  
                  {/* Booked company name */}
                  {isBooked && (
                    <text
                      x={xPos + width / 2}
                      y={lineHeight - 25}
                      textAnchor="middle"
                      className="text-sm fill-white font-bold pointer-events-none"
                    >
                      {bookedBooths[booth.code]}
                    </text>
                  )}
                  
                  {/* Selection indicator */}
                  {isSelected && (
                    <circle
                      cx={xPos + width - 15}
                      cy={15}
                      r="8"
                      fill="#dc2626"
                      stroke="white"
                      strokeWidth="2"
                    />
                  )}
                </g>
              )
            })}
        </g>

        {/* Line 2 booths */}
        <g transform={`translate(40, ${lineHeight + lineGap + 50})`}>
          <text x={0} y={-20} className="text-lg font-bold fill-red-800">
            Line 2 - Standard Exhibition Area
          </text>
          <rect x={-5} y={-5} width={TOTAL_WIDTH * scale + 10} height={lineHeight + 10} 
                fill="none" stroke="#2563eb" strokeWidth="2" strokeDasharray="5,5" rx="8" opacity="0.5"/>
          
          {boothLayouts
            .filter((b) => b.line === 2)
            .map((booth) => {
              const isBooked = booth.code in bookedBooths
              const isSelected = selectedBooth === booth.code
              const isAvailableForUser = isBoothAvailable(booth)
              const xPos = booth.position * scale
              const width = booth.width * scale

              return (
                <g key={booth.code} className={onBoothSelect ? "cursor-pointer" : ""}>
                  <rect
                    x={xPos}
                    y={0}
                    width={width}
                    height={lineHeight}
                    fill={isBooked ? "url(#bookedGradient)" : "url(#availableGradient)"}
                    stroke={isSelected ? "#dc2626" : isBooked ? "#450a0a" : !isAvailableForUser ? "#f59e0b" : "#94a3b8"}
                    strokeWidth={isSelected ? "4" : !isAvailableForUser ? "3" : "2"}
                    rx="8"
                    className={onBoothSelect ? "hover:opacity-90 transition-all duration-200" : ""}
                    onClick={() => onBoothSelect?.(booth.code)}
                    filter={isSelected ? "drop-shadow(0 0 10px rgba(220, 38, 38, 0.6))" : ""}
                    opacity={!isAvailableForUser && !isBooked ? "0.6" : "1"}
                  />
                  
                  {/* Booth code label */}
                  <text
                    x={xPos + width / 2}
                    y={25}
                    textAnchor="middle"
                    className="text-xs font-bold fill-slate-800 pointer-events-none"
                  >
                    {booth.code.replace("BOOTH_", "").replace("_", "-")}
                  </text>
                  
                  {/* Width label */}
                  <text
                    x={xPos + width / 2}
                    y={lineHeight / 2 + 5}
                    textAnchor="middle"
                    className="text-xl font-bold fill-slate-900 pointer-events-none"
                  >
                    {booth.width}m
                  </text>
                  
                  {/* Enterprise assignment label */}
                  {booth.assignedTo && (
                    <text
                      x={xPos + width / 2}
                      y={lineHeight / 2 + 25}
                      textAnchor="middle"
                      className="text-xs font-medium fill-slate-700 pointer-events-none"
                    >
                      {booth.assignedTo}
                    </text>
                  )}
                  
                  {/* Booked company name */}
                  {isBooked && (
                    <text
                      x={xPos + width / 2}
                      y={lineHeight - 25}
                      textAnchor="middle"
                      className="text-sm fill-white font-bold pointer-events-none"
                    >
                      {bookedBooths[booth.code]}
                    </text>
                  )}
                  
                  {/* Selection indicator */}
                  {isSelected && (
                    <circle
                      cx={xPos + width - 15}
                      cy={15}
                      r="8"
                      fill="#dc2626"
                      stroke="white"
                      strokeWidth="2"
                    />
                  )}
                </g>
              )
            })}
        </g>
      </svg>
      </div>
      </div>

      {/* Enhanced Legend */}
      <div className="mt-10 bg-white rounded-xl p-6 border border-slate-200 shadow-lg">
        <h3 className="text-lg font-bold text-slate-900 mb-4 text-center">Legend & Information</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-linear-to-r from-slate-50 to-slate-200 rounded-lg border-2 border-slate-400 shadow-sm" />
            <div>
              <span className="block text-sm font-medium text-slate-900">Available</span>
              <span className="text-xs text-slate-600">Click to select</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-linear-to-r from-red-900 to-red-800 rounded-lg border-2 border-red-950 shadow-sm" />
            <div>
              <span className="block text-sm font-medium text-slate-900">Booked</span>
              <span className="text-xs text-slate-600">Unavailable</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-600 rounded-lg border-4 border-red-700 shadow-lg" />
            <div>
              <span className="block text-sm font-medium text-slate-900">Selected</span>
              <span className="text-xs text-slate-600">Ready to book</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-linear-to-r from-slate-50 to-slate-200 rounded-lg border-3 border-amber-500 opacity-60 shadow-sm" />
            <div>
              <span className="block text-sm font-medium text-slate-900">Restricted</span>
              <span className="text-xs text-slate-600">Wrong booth size</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-linear-to-r from-amber-400 to-amber-500 rounded-lg border-2 border-amber-600 shadow-sm" />
            <div>
              <span className="block text-sm font-medium text-slate-900">Premium (15m)</span>
              <span className="text-xs text-slate-600">Center spotlight</span>
            </div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-linear-to-r from-blue-50 to-red-50 rounded-lg border border-slate-200">
          <h4 className="font-semibold text-slate-900 mb-2">Booth Information:</h4>
          <ul className="text-sm text-slate-700 space-y-1">
            <li>• <strong>Line 1:</strong> Premium area with one 15m center booth and surrounding 3m-4m booths</li>
            <li>• <strong>Line 2:</strong> Standard exhibition area with 3m-4m booths</li>
            <li>• <strong>Spacing:</strong> 0.5m between booths for optimal visitor flow</li>
            <li>• <strong>Total Area:</strong> 36m width per line</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
