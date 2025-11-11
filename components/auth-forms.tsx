"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"

interface AuthFormsProps {
  mode: "login" | "register"
  onSuccess?: () => void
}

interface FormErrors {
  name?: string
  email?: string
  password?: string
  phone?: string
  address?: string
  general?: string
}

export function AuthForms({ mode, onSuccess }: AuthFormsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
  })

  const clearErrors = () => setErrors({})

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (mode === "register") {
      if (!formData.name.trim()) {
        newErrors.name = "Company name is required"
      } else if (formData.name.length < 2) {
        newErrors.name = "Company name must be at least 2 characters"
      }
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email address"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (mode === "register") {
      if (formData.password.length < 8) {
        newErrors.password = "Password must be at least 8 characters"
      } else if (!/[A-Z]/.test(formData.password)) {
        newErrors.password = "Password must contain at least one uppercase letter"
      } else if (!/[0-9]/.test(formData.password)) {
        newErrors.password = "Password must contain at least one number"
      } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
        newErrors.password = "Password must contain at least one special character"
      }
    }

    if (mode === "register" && formData.phone && !/^\+?[\d\s\-\(\)]{8,}$/.test(formData.phone)) {
      newErrors.phone = "Invalid phone number format"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    
    // Clear specific field error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearErrors()

    if (!validateForm()) {
      toast.error("Please fix the errors below")
      return
    }

    setLoading(true)

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register"
      const payload = mode === "login" ? { email: formData.email, password: formData.password } : formData

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        // Handle specific error types
        if (response.status === 400 && data.error) {
          if (data.error.includes("Email already registered") || data.error.includes("already exists")) {
            setErrors({ email: "Email already registered" })
            toast.error("This email is already registered. Try logging in instead.")
          } else if (data.error.includes("Invalid credentials") || data.error.includes("password")) {
            setErrors({ password: "Invalid email or password" })
            toast.error("Invalid email or password")
          } else if (data.error.includes("validation") || data.error.includes("invalid")) {
            setErrors({ general: data.error })
            toast.error(data.error)
          } else {
            setErrors({ general: data.error })
            toast.error(data.error)
          }
        } else if (response.status === 429) {
          toast.error("Too many attempts. Please try again later.")
        } else if (response.status === 500) {
          toast.error("Server error. Please try again later.")
        } else {
          setErrors({ general: data.error || "Authentication failed" })
          toast.error(data.error || "Authentication failed")
        }
        return
      }

      // Success handling
      const successMessage = mode === "login" 
        ? `Welcome back, ${data.user?.name || 'User'}! 🎉` 
        : `Welcome to JetXpo, ${data.user?.name || 'User'}! 🚀 Your account has been created successfully.`
      
      toast.success(successMessage)

      // Clear form on success
      if (mode === "register") {
        setFormData({
          name: "",
          email: "",
          password: "",
          phone: "",
          address: "",
        })
      }

      // Redirect to dashboard after successful auth
      setTimeout(() => {
        if (onSuccess) {
          onSuccess()
        } else {
          router.push("/dashboard")
        }
      }, 1500)

    } catch (error) {
      console.error("Auth error:", error)
      const errorMessage = error instanceof Error ? error.message : "Network error. Please check your connection."
      setErrors({ general: errorMessage })
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md shadow-xl border-slate-200">
      <CardHeader className="bg-linear-to-r from-red-50 to-orange-50 rounded-t-lg border-b border-red-100">
        <CardTitle className="text-red-900 flex items-center gap-2">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
          </svg>
          {mode === "login" ? "Login to JetXpo" : "Register for JetXpo"}
        </CardTitle>
        <CardDescription className="text-slate-600">
          {mode === "login" ? "Sign in to access your booth booking dashboard" : "Create your exhibitor account to start booking"}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        {errors.general && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{errors.general}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="space-y-2">
              <Label htmlFor="name">Company Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="Your Company Name"
                value={formData.name}
                onChange={handleChange}
                required
                className={errors.name ? "border-red-500 focus:border-red-500" : ""}
                disabled={loading}
              />
              {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="your@company.com"
              value={formData.email}
              onChange={handleChange}
              required
              className={errors.email ? "border-red-500 focus:border-red-500" : ""}
              disabled={loading}
            />
            {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder={mode === "register" ? "Min 8 chars, 1 uppercase, 1 number, 1 special" : "Your password"}
              value={formData.password}
              onChange={handleChange}
              required
              className={errors.password ? "border-red-500 focus:border-red-500" : ""}
              disabled={loading}
            />
            {errors.password && <p className="text-sm text-red-600">{errors.password}</p>}
            {mode === "register" && !errors.password && (
              <p className="text-xs text-slate-500">
                Password must contain: 8+ characters, uppercase letter, number, special character
              </p>
            )}
          </div>

          {mode === "register" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number <span className="text-slate-400">(Optional)</span></Label>
                <Input
                  id="phone"
                  name="phone"
                  placeholder="+216 XX XXX XXX"
                  value={formData.phone}
                  onChange={handleChange}
                  className={errors.phone ? "border-red-500 focus:border-red-500" : ""}
                  disabled={loading}
                />
                {errors.phone && <p className="text-sm text-red-600">{errors.phone}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Company Address <span className="text-slate-400">(Optional)</span></Label>
                <Input
                  id="address"
                  name="address"
                  placeholder="Your Company Address"
                  value={formData.address}
                  onChange={handleChange}
                  className={errors.address ? "border-red-500 focus:border-red-500" : ""}
                  disabled={loading}
                />
                {errors.address && <p className="text-sm text-red-600">{errors.address}</p>}
              </div>
            </>
          )}

          <Button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-red-700 hover:bg-red-800 text-white py-3 font-semibold text-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                {mode === "login" ? "Signing In..." : "Creating Account..."}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {mode === "login" ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z" clipRule="evenodd"/>
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"/>
                  </svg>
                )}
                {mode === "login" ? "Sign In" : "Create Account"}
              </div>
            )}
          </Button>

          {mode === "login" && (
            <div className="text-center mt-4">
              <p className="text-sm text-slate-600">
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => router.push("/register")}
                  className="text-red-600 hover:text-red-700 font-medium underline"
                  disabled={loading}
                >
                  Register here
                </button>
              </p>
            </div>
          )}

          {mode === "register" && (
            <div className="text-center mt-4">
              <p className="text-sm text-slate-600">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => router.push("/login")}
                  className="text-red-600 hover:text-red-700 font-medium underline"
                  disabled={loading}
                >
                  Login here
                </button>
              </p>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
