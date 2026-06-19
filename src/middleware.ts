import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const response = NextResponse.next();
    
    // Check if the user already has a device ID
    let deviceId = request.cookies.get('flcut_device_id')?.value;

    if (!deviceId) {
        // Generate a new standard UUID
        deviceId = crypto.randomUUID();
        
        // Set it as an HttpOnly cookie so client-side scripts can't steal it
        response.cookies.set({
            name: 'flcut_device_id',
            value: deviceId,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 365, // Lasts for 1 year
        });
    }

    return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}