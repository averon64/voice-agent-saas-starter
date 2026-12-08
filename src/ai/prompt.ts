import { DAY_LABELS, DAY_VALUES, defaultGreeting, isLanguage, LANGUAGE_LABELS, type DayHours } from '@/constants'
import { formatDateTime } from '@/lib/time'
import { formatDuration, formatPrice } from '@/lib/utils'
import type { Agent, Business, Faq, Service } from '@/types'
import { businessHoursSchema } from '@/validations'

export function greetingFor(agent: Agent, business: Business) {
  return agent.greeting?.trim() || defaultGreeting(business.name)
}

export function describeDayHours(hours: DayHours) {
  return hours.is_open ? `${hours.opens} to ${hours.closes}` : 'closed'
}

type PromptInput = {
  business: Business
  agent: Agent
  services: Service[]
  faqs: Faq[]
  now?: Date
}

/** The instructions for a call: the agent's own instructions plus what it should know about the business. */
export function buildAgentInstructions({ business, agent, services, faqs, now = new Date() }: PromptInput) {
  const language = isLanguage(agent.language) ? LANGUAGE_LABELS[agent.language] : agent.language
  const hours = businessHoursSchema.safeParse(business.business_hours)
  const offered = services.filter((service) => service.is_active)

  const sections: (string | false | null | undefined)[][] = [
    [agent.instructions?.trim() || 'You are a friendly, helpful receptionist for this business.'],
    [
      '# Business',
      `Name: ${business.name}`,
      business.description && `About: ${business.description}`,
      business.address && `Address: ${business.address}`,
      business.phone && `Phone: ${business.phone}`,
      business.email && `Email: ${business.email}`,
      business.website && `Website: ${business.website}`,
      `Current date and time: ${formatDateTime(now, business.timezone, 'long')} (time zone ${business.timezone})`,
    ],
    [
      '# Opening hours',
      ...(hours.success
        ? DAY_VALUES.map((day) => `${DAY_LABELS[day]}: ${describeDayHours(hours.data[day])}`)
        : ['Not provided. If asked, say you will check and offer to take a message.']),
    ],
    [
      '# Services',
      ...(offered.length > 0
        ? offered.map((service) => {
            const price = service.price === null ? '' : `, ${formatPrice(service.price)}`
            const details = service.description ? `: ${service.description}` : ''
            return `- ${service.name} (${formatDuration(service.duration_minutes)}${price})${details}`
          })
        : ['None listed.']),
    ],
    faqs.length > 0
      ? ['# Frequently asked questions', ...faqs.flatMap((faq) => [`Q: ${faq.question}`, `A: ${faq.answer}`])]
      : [],
    [
      '# How to handle the call',
      `- Speak ${language}.`,
      `- You open the call with this greeting: "${greetingFor(agent, business)}"`,
      '- This is a voice call: keep replies short and natural, and ask one question at a time.',
      "- Only give facts from the information above. If you don't know something, say so and offer to take a message.",
      "- To book an appointment, collect the caller's name, phone number, the service and the date and time. Read the details back, and once the caller confirms, call book_appointment with the time in the business's time zone.",
      '- If book_appointment fails, explain why and suggest another time.',
    ],
  ]

  return sections
    .map((lines) => lines.filter(Boolean).join('\n'))
    .filter(Boolean)
    .join('\n\n')
}
