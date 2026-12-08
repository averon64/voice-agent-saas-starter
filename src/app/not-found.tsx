import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="gradient-mesh flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-[13px] font-semibold text-brand-400">404</p>
      <h1 className="mt-2 text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-[13px] text-slate-400">The page you’re looking for doesn’t exist or has moved.</p>
      <Link href="/" className="btn-secondary mt-6">
        Go to the home page
      </Link>
    </main>
  )
}
