import { NextResponse } from 'next/server';

// Public-web only responsibility: baseline security headers.
// The marketing site has no auth, no dashboard, and no authenticated routing,
// so this proxy never inspects tokens or cookies.
const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
};

export function proxy() {
  const response = NextResponse.next();

  for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(header, value);
  }

  return response;
}

export const config = {
  matcher: [
    // Pages plus bundled assets; skip image optimization and static media files
    '/((?!_next/image|.*\\.(?:ico|png|jpg|jpeg|gif|svg|webp|mp4|woff2?)$).*)',
  ],
};
