import { z } from 'zod'

const phone = z
  .string()
  .trim()
  .max(40)
  .regex(/^[+()\d\s-]*$/, 'Use digits, spaces and + only')

export const buyerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  company: z.string().trim().max(160).optional().default(''),
  email: z.string().trim().email('Please enter a valid email').max(160),
  whatsapp: phone.optional().default(''),
  country: z.string().trim().max(80).optional().default(''),
  purpose: z.string().trim().max(80).optional().default(''),
  neededBy: z.string().trim().max(40).optional().default(''),
  notes: z.string().trim().max(3000).optional().default(''),
  website: z.string().max(0).optional().default(''), // honeypot
})

export const quoteItemSchema = z.object({
  productId: z.number().int().positive(),
  variant: z.string().max(120).nullable(),
  finish: z.string().max(120).nullable(),
  qty: z.number().int().min(1).max(99999),
})

export const quoteSchema = buyerSchema.extend({
  items: z.array(quoteItemSchema).min(1, 'Your quote list is empty').max(100),
})

export const trekSchema = buyerSchema.extend({
  experience: z.string().trim().min(1, 'Choose an experience').max(120),
  date: z.string().trim().min(1, 'Choose a preferred date').max(40),
  groupSize: z.coerce.number().int().min(1).max(50),
  pickupArea: z.string().trim().max(80).optional().default(''),
  hotel: z.string().trim().max(160).optional().default(''),
})

export const contactSchema = buyerSchema.extend({
  topic: z.string().trim().min(1).max(40),
  notes: z.string().trim().min(5, 'Please write a short message').max(3000),
})

export type QuoteInput = z.infer<typeof quoteSchema>
export type TrekInput = z.infer<typeof trekSchema>
export type ContactInput = z.infer<typeof contactSchema>

export type FormState = {
  ok: boolean
  reference?: string
  error?: string
  fieldErrors?: Record<string, string>
  routed?: { name: string; count: number }[]
}

export const flattenErrors = (e: z.ZodError): Record<string, string> => {
  const out: Record<string, string> = {}
  for (const issue of e.issues) {
    const k = String(issue.path[0] ?? 'form')
    if (!out[k]) out[k] = issue.message
  }
  return out
}
