import { z } from 'zod'
import { INDUSTRY_VALUES } from '@/constants'

export const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

export type LoginInput = z.infer<typeof loginSchema>

export const signupSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your name').max(100, 'Use 100 characters or fewer'),
  businessName: z.string().trim().min(2, 'Enter your business name').max(120, 'Use 120 characters or fewer'),
  industry: z.enum(INDUSTRY_VALUES, 'Choose an industry'),
  email: z.email('Enter a valid email address'),
  // Supabase rejects passwords longer than 72 characters.
  password: z.string().min(8, 'Use at least 8 characters').max(72, 'Use 72 characters or fewer'),
})

export type SignupInput = z.infer<typeof signupSchema>
