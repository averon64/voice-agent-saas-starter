import { z } from 'zod'

/** Functions the voice agent can call during a call, in the OpenAI Realtime tool format. */
export const REALTIME_TOOLS = [
  {
    type: 'function',
    name: 'book_appointment',
    description:
      'Book an appointment once the caller has confirmed the details you read back to them. Returns whether it worked; if it did not, tell the caller why and offer another time.',
    parameters: {
      type: 'object',
      properties: {
        customer_name: { type: 'string', description: "The caller's full name." },
        customer_phone: { type: 'string', description: "The caller's phone number." },
        service: {
          type: 'string',
          description: 'The service, named exactly as in the Services list. Leave out if none fits.',
        },
        starts_at: {
          type: 'string',
          description: "Start date and time in the business's time zone, formatted YYYY-MM-DDTHH:MM, e.g. 2026-12-10T15:30.",
        },
        notes: {
          type: 'string',
          description: 'Anything else the business should know, such as the vehicle, party size or reason for the visit.',
        },
      },
      required: ['customer_name', 'customer_phone', 'starts_at'],
      additionalProperties: false,
    },
  },
] as const

// Messages name the field, so the agent knows which detail to ask the caller for.
export const bookAppointmentArgsSchema = z.object({
  customer_name: z.string('customer_name is required').trim().min(1, 'customer_name is required').max(120),
  customer_phone: z.string('customer_phone is required').trim().min(3, 'customer_phone is required').max(30),
  service: z.string().trim().max(120).optional(),
  starts_at: z
    .string('starts_at is required')
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, 'starts_at must look like 2026-12-10T15:30'),
  notes: z.string().trim().max(1000).optional(),
})
