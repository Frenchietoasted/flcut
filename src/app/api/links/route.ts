import { NextResponse } from 'next/server';
import { db } from '@/db';
import { links } from '@/db/schema';
import { generateShortCode } from '@/lib/utils';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { originalUrl, alias, activatesAt, expiresAt, maxClicks } = body;
        const customAlias = alias ? alias.replace(/[^a-zA-Z0-9_-]/g, '') : null;

        if (!originalUrl) {
            return NextResponse.json({ error: "Destination URL is required" }, { status: 400 });
        }

        const cookieStore = cookies();
        const deviceId = (await cookieStore).get('flcut_device_id')?.value;

        if (!deviceId) {
            return NextResponse.json({ error: "No session found" }, { status: 401 });
        }

        // Determine the primary ID. If they provide an alias, we use that as the primary ID 
        // to simplify routing later. Otherwise, generate a 6-character string.
        const finalId = customAlias ? customAlias.trim() : generateShortCode(6);

        const activates = activatesAt ? new Date(activatesAt) : null;
        const expires = expiresAt ? new Date(expiresAt) : null;
        const clicksLimit = maxClicks ? parseInt(maxClicks, 10) : null;

        try {
            await db.insert(links).values({
                id: finalId,
                userId:deviceId,
                originalUrl,
                customAlias: customAlias ? customAlias.trim() : null,
                activatesAt: activates,
                expiresAt: expires,
                maxClicks: clicksLimit,
            });
        } catch (dbError: any) {
            // 23505 is unique_Violation error
            if (dbError.code === '23505') {
                return NextResponse.json({ error: "This alias is already taken." }, { status: 409 });
            }
            throw dbError; // Pass other errors down to the catch block
        }

        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

        return NextResponse.json(
            { shortUrl: `${baseUrl}/${finalId}` },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create Link Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}