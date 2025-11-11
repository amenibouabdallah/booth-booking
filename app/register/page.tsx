"use client"

import { AuthForms } from "@/components/auth-forms"
import Link from "next/link"

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <span className="text-red-800 font-bold text-xl">J</span>
            </div>
            <h1 className="text-3xl font-bold text-white">JetXpo</h1>
          </div>
          <p className="text-red-200">Booth Booking Platform</p>
        </div>

        <AuthForms mode="register" />

        <p className="text-center text-slate-300 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-red-400 hover:text-red-300 font-semibold">
            Login here
          </Link>
        </p>
      </div>
    </div>
  )
}
