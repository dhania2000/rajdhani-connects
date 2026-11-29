import { NextResponse, type NextRequest } from 'next/server'

// Keep in step with SESSION_COOKIE and SESSION_DAYS in lib/server/auth.ts (not imported: that
// module pulls in the database).
const SESSION_COOKIES = ['rts_admin_session', 'rts_contractor_session']
const MAX_AGE_SECONDS = 365 * 24 * 3600

/**
 * Stay signed in until Logout: every page visit renews the session cookie's lifetime, so the
 * browser never drops it while the app is in use. The session row's expiry slides the same way
 * on the server (touchSession in auth.ts), and a revoked or logged-out session is still refused there.
 * Only GET requests: Logout is a POST, and renewing there could undo its cookie removal.
 */
export function proxy(request: NextRequest) {
  const response = NextResponse.next()
  if (request.method !== 'GET') return response
  for (const name of SESSION_COOKIES) {
    const value = request.cookies.get(name)?.value
    if (!value) continue
    response.cookies.set(name, value, {
      httpOnly: true,
      secure: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'lax' : 'none',
      path: '/',
      maxAge: MAX_AGE_SECONDS,
    })
  }
  return response
}

export const config = {
  // Pages only: skip build assets, images, icons, the service worker and manifests.
  matcher: ['/((?!_next/|api/|images/|icons/|brand-icon/|sw\\.js|.*\\.webmanifest|favicon|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|css|js|txt|xml)$).*)'],
}
