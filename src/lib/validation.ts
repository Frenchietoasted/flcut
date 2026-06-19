// system paths that would break Next.js routing if claimed as an alias
const RESERVED_WORDS = new Set([
    'api', 'admin', 'dashboard', 'login', 'logout', 'settings', 
    'auth', '_next', 'static', 'public', 'images', 'assets', 'metrics','not-active','expired'
]);

// profanity list 
const PROFANITY_LIST = new Set([
    'crap', 'shit', 'fuck', 'bitch', 'ass','gaandu'
]);

export function isAliasAllowed(alias: string): { allowed: boolean; reason?: string } {
    const normalizedAlias = alias.toLowerCase().trim();

    if (RESERVED_WORDS.has(normalizedAlias)) {
        return { allowed: false, reason: "This is a reserved system path." };
    }

    // Check for exact matches in profanity
    if (PROFANITY_LIST.has(normalizedAlias)) {
        return { allowed: false, reason: "This alias violates club guidelines." };
    }

    // Check if the alias CONTAINS profanity
    // for (const badWord of PROFANITY_LIST) {
    //     if (normalizedAlias.includes(badWord)) {
    //         return { allowed: false, reason: "This alias contains restricted language." };
    //     }
    // }

    return { allowed: true };
}