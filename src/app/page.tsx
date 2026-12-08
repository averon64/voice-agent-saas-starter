import Link from 'next/link'
import Script from 'next/script'
import {
  ArrowRight,
  CalendarCheck,
  Headset,
  MessagesSquare,
  PhoneCall,
  Stethoscope,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react'
import { APP_NAME } from '@/constants'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'

const FEATURES = [
  {
    icon: PhoneCall,
    title: 'Natural voice calls',
    text: 'Real-time conversations powered by OpenAI, in the voice and language you choose.',
  },
  {
    icon: CalendarCheck,
    title: 'Books appointments',
    text: 'Checks your opening hours and services, then adds bookings for you to confirm.',
  },
  {
    icon: MessagesSquare,
    title: 'Every call on record',
    text: 'Read the transcript of each conversation in your dashboard.',
  },
]

const INDUSTRIES = [
  { icon: Headset, title: 'Receptionists & front desks', text: 'Answer every call, share your hours and take messages.' },
  { icon: Wrench, title: 'Car repair shops', text: 'Book services and answer questions about prices and timing.' },
  { icon: UtensilsCrossed, title: 'Restaurants', text: 'Take table reservations and answer questions about the menu.' },
  { icon: Stethoscope, title: 'Healthcare practices', text: 'Book and reschedule patient appointments.' },
]

async function isSignedIn() {
  if (!isSupabaseConfigured) return false
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return Boolean(user)
}

export default async function HomePage() {
  const signedIn = await isSignedIn()
  const demoBusiness = process.env.NEXT_PUBLIC_DEMO_BUSINESS_ID

  return (
    <div className="gradient-mesh min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <Link href="/" className="text-lg font-bold">
          <span className="text-gradient">{APP_NAME}</span>
        </Link>
        <nav className="flex items-center gap-2">
          {signedIn ? (
            <Link href="/dashboard" className="btn-primary">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="btn-secondary">
                Log in
              </Link>
              <Link href="/signup" className="btn-primary">
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="mx-auto max-w-3xl px-6 pb-16 pt-14 text-center sm:pt-24">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            An AI receptionist that <span className="text-gradient-hero">answers every call</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-slate-400">
            Set up a voice agent for your business in minutes. It knows your services, opening hours and FAQs, talks
            to visitors on your website, and books appointments for you.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={signedIn ? '/dashboard' : '/signup'} className="btn-primary px-5 py-2.5 text-[14px]">
              {signedIn ? 'Open dashboard' : 'Create your agent'}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            {!signedIn && (
              <Link href="/login" className="btn-secondary px-5 py-2.5 text-[14px]">
                Log in
              </Link>
            )}
          </div>
          {demoBusiness && (
            <p className="mt-4 text-[12px] text-slate-500">Try it: press the button in the corner to talk to our demo agent.</p>
          )}
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-16">
          <div className="grid gap-4 sm:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card-surface p-6">
                <Icon className="h-5 w-5 text-brand-400" aria-hidden />
                <h2 className="mt-3 text-[15px] font-semibold">{title}</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-24">
          <h2 className="text-center text-xl font-semibold">Ready for your industry</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INDUSTRIES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card-raised p-5">
                <Icon className="h-5 w-5 text-brand-400" aria-hidden />
                <h3 className="mt-3 text-[14px] font-semibold">{title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] py-6 text-center text-[12px] text-slate-500">
        © {new Date().getFullYear()} {APP_NAME}
      </footer>

      {demoBusiness && <Script src="/widget.js" data-business={demoBusiness} strategy="afterInteractive" />}
    </div>
  )
}
