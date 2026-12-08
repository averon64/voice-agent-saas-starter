import { NextResponse } from 'next/server'

// Placeholder: lets every request through until auth/session handling is added.
export function middleware() {
  return NextResponse.next()
}
