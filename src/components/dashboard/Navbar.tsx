import { signOut } from '@/app/(auth)/actions'
import Button from '@/components/ui/Button'
import { APP_NAME } from '@/constants'

type NavbarProps = {
  businessName?: string | null
  email?: string | null
}

export default function Navbar({ businessName, email }: NavbarProps) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-white/[0.07] bg-[#0d1518] px-6">
      <span className="text-[14px] font-semibold">{businessName ?? APP_NAME}</span>
      <div className="flex items-center gap-3">
        {email && <span className="hidden text-[12px] text-slate-400 sm:inline">{email}</span>}
        <form action={signOut}>
          <Button type="submit" variant="secondary">
            Sign out
          </Button>
        </form>
      </div>
    </header>
  )
}
