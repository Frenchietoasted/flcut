import { NextResponse } from 'next/server';
import { db } from '@/db';
import { links } from '@/db/schema';
import { eq, or, inArray } from 'drizzle-orm';
import { generateShortCode } from '@/lib/utils';
import { isAliasAllowed } from '@/lib/validation'; // IMPORT THE VALIDATOR

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const alias = body.customAlias?.trim().toLowerCase();

        if (!alias) {
            return NextResponse.json({ error: "No alias provided" }, { status: 400 });
        }

        const customAlias = alias.replace(/[^a-zA-Z0-9_-]/g, '');

        const validation = isAliasAllowed(customAlias);
        if (!validation.allowed) {
            return NextResponse.json({ error: validation.reason }, { status: 400 });
        }

        // Check if the exact alias is taken
        const existingLink = await db.query.links.findFirst({
            where: or(
                eq(links.id, customAlias),
                eq(links.customAlias, customAlias)
            )
        });

        if (!existingLink) {
            return NextResponse.json({ available: true }, { status: 200 });
        }

        // If taken, generate permutations
        const year = new Date().getFullYear().toString().slice(-2);
        const randomChars = generateShortCode(3).toLowerCase();

        const candidateSuggestions = [
            `${customAlias}-${year}`,
            `${customAlias}-link`,
            `${customAlias}-${randomChars}`
        ];

        //check the database to see which candidates are taken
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

        // Flatten the taken results into a single set for easy checking
        const takenSet = new Set(
            takenCandidates.flatMap(row => [row.id, row.customAlias]).filter(Boolean)
        );

        // 4. Filter down to only the candidates that are actually free
        const availableSuggestions = candidateSuggestions.filter(
            candidate => !takenSet.has(candidate)
        ).slice(0, 3); // Return the top 3 best suggestions

        const message: string = `"Alias is taken, try: ${availableSuggestions.join(", ")}`;

        return NextResponse.json({
            error: message,
        }, { status: 409 });

    } catch (error) {
        console.error("Check Alias Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}