import { NextResponse } from 'next/server';
import { db } from '@/db';
import { links } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';

export async function GET(
    req: Request,
    { params }: {params:  Promise<{ shortCode: string }> }
) {
    const { shortCode } = await params;
    console.log("yoooo")

    // Fetch the link
    const link = await db.query.links.findFirst({
        where: eq(links.id, shortCode)
    });

    if (!link) {
        // Render a 404 page or redirect to a club fallback page
        return NextResponse.redirect(new URL('/oops', req.url));
    }

    const now = new Date();
    let status = 'redirected';
    let finalDestination = link.originalUrl;

    // Enforce Scheduling constraints
    if (link.activatesAt && now < link.activatesAt) {
        return NextResponse.redirect(new URL('/not-active', req.url)); 
    }

    if (link.expiresAt && now > link.expiresAt) {
        status = 'expired_attempt';
        finalDestination = new URL('/expired', req.url).toString(); 
    }

    // 3. Enforce Concurrency Caps
    // if (status === 'redirected' && link.maxClicks !== null) {
    //     if (link.currentClicks >= link.maxClicks) {
    //         status = 'waitlist_attempt';
    //         finalDestination = new URL('/waitlist', req.url).toString(); // Needs a waitlist UI
    //     } else {
    //         // Atomic increment to prevent race conditions under heavy load
    //         await db.update(links)
    //             .set({ currentClicks: sql`${links.currentClicks} + 1` })
    //             .where(eq(links.id, link.id));
    //     }
    // } else if (status === 'redirected') {
    //      // No cap, just increment normally
    //      await db.update(links)
    //         .set({ currentClicks: sql`${links.currentClicks} + 1` })
    //         .where(eq(links.id, link.id));
    // }

    // // 4. Analytics Logging
    // // Extract headers for unique hashing 
    // const ip = req.headers.get('x-forwarded-for') || 'unknown';
    // const userAgent = req.headers.get('user-agent') || 'unknown';
    // const today = new Date().toISOString().split('T')[0]; // Daily rotating salt
    
    // const visitorHash = crypto
    //     .createHash('sha256')
    //     .update(`${ip}-${userAgent}-${today}`)
    //     .digest('hex');

    // 
    // db.insert(clicks).values({
    //     id: crypto.randomUUID(),
    //     linkId: link.id,
    //     visitorHash: visitorHash,
    //     referrer: req.headers.get('referer') || null,
    //     deviceType: userAgent.includes('Mobile') ? 'Mobile' : 'Desktop',
    //     status: status
    // }).catch(err => console.error("Failed to log click:", err));

    // 5. Execute Redirect
    return NextResponse.redirect(finalDestination);
}