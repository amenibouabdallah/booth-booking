import { z } from "zod"

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Company name must be at least 2 characters")
    .max(100, "Company name must be less than 100 characters")
    .regex(/^[a-zA-Z0-9\s\-\.\&]+$/, "Company name contains invalid characters"),
  email: z
    .string()
    .email("Invalid email address")
    .toLowerCase()
    .refine((email) => email.length <= 254, "Email address too long"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be less than 128 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[!@#$%^&*(),.?":{}|<>]/, "Password must contain at least one special character"),
  phone: z
    .string()
    .optional()
    .refine(
      (phone) => !phone || /^\+?[\d\s\-\(\)]{8,20}$/.test(phone),
      "Invalid phone number format"
    ),
  address: z
    .string()
    .max(200, "Address must be less than 200 characters")
    .optional(),
})

export const loginSchema = z.object({
  email: z.string().email("Invalid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
})

export const boothBookingSchema = z.object({
  boothCode: z
    .string()
    .min(1, "Booth code is required")
    .regex(/^BOOTH_[0-9]_[A-Z0-9]+$/, "Invalid booth code format"),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type BoothBookingInput = z.infer<typeof boothBookingSchema>
