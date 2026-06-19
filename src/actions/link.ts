"use server";

import { db } from '@/db';
import { links } from '@/db/schema';
import { generateShortCode } from '@/lib/utils';
import { isAliasAllowed } from '@/lib/validation';
import { cookies } from 'next/headers';
import { eq, or, inArray } from 'drizzle-orm';

// Check Alias Availability
export async function checkAlias(customAlias: string) {
    const alias = customAlias.trim().toLowerCase();

    const normalizedAlias = alias.replace(/[^a-zA-Z0-9_-]/g, '');

    if (!normalizedAlias) {
        return { error: "No alias provided" };
    }

    const validation = isAliasAllowed(normalizedAlias);
    if (!validation.allowed) {
        return { error: validation.reason };
    }

    const existingLink = await db.query.links.findFirst({
        where: or(
            eq(links.id, normalizedAlias),
            eq(links.customAlias, normalizedAlias)
        )
    });

    if (!existingLink) {
        return { available: normalizedAlias };
    }

    // Generate Suggestions if taken
    const year = new Date().getFullYear().toString().slice(-2);
    const randomChars = generateShortCode(3).toLowerCase();
    
    const candidateSuggestions = [
        `${normalizedAlias}-${year}`,
        `${normalizedAlias}-link`,
        `${normalizedAlias}-${randomChars}`
    ];

    const takenCandidates = await db.select({
        id: links.id,
        customAlias: links.customAlias
    })
    .from(links)
    .where(
        or(
            inArray(links.id, candidateSuggestions),
            inArray(links.customAlias, candidateSuggestions)
        )
    );

    const takenSet = new Set(
        takenCandidates.flatMap(row => [row.id, row.customAlias]).filter(Boolean)
    );

    const availableSuggestions = candidateSuggestions.filter(
        candidate => !takenSet.has(candidate)
    ).slice(0, 3);

    return { 
        error: "Alias is taken", 
        suggestions: availableSuggestions 
    };
}

//Create the Link
export async function createLink(formData: FormData) {
    const originalUrl = formData.get("originalUrl") as string;
    const customAlias = formData.get("customAlias") as string | null;
    const activatesAt = formData.get("activatesAt") as string | null;
    const expiresAt = formData.get("expiresAt") as string | null;
    const maxClicks = formData.get("maxClicks") as string | null;

    if (!originalUrl) {
        return { error: "Destination URL is required" };
    }

    let finalAlias = customAlias ? customAlias.trim().toLowerCase() : null;
    
    if (finalAlias) {
        finalAlias=finalAlias.replace(/[^a-zA-Z0-9_-]/g, '');
        const validation = isAliasAllowed(finalAlias);
        if (!validation.allowed) {
            return { error: validation.reason };
        }
    }

    // Extract device ID via cookies
    const cookieStore = await cookies();
    const deviceId = cookieStore.get('flcut_device_id')?.value;

    if (!deviceId) {
        return { error: "No session found. Please refresh the page." };
    }

    const finalId = finalAlias ? finalAlias : generateShortCode(6);
    const goLive = activatesAt ? new Date(activatesAt) : null;
    const expires = expiresAt ? new Date(expiresAt) : null;
    const clicksLimit = maxClicks ? parseInt(maxClicks, 10) : null;

    try {
        await db.insert(links).values({
            id: finalId,
            originalUrl,
            customAlias: finalAlias,
            activatesAt: goLive,
            expiresAt: expires,
            maxClicks: clicksLimit,
            userId: deviceId, 
        });
    } catch (dbError: any) {
        if (dbError.code === '23505') {
            return { error: "This alias is already taken." };
        }
        console.error("Database Insert Error:", dbError);
        return { error: "Internal Server Error" };
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    
    return { shortUrl: `${baseUrl}/${finalId}` };
}