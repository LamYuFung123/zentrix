import db from "../db/connection.js";

const USED_LOGIN_TOKENS_COLLECTION = "used_login_token";

export function getUsedLoginTokensCollection() {
    return db.collection(USED_LOGIN_TOKENS_COLLECTION);
}

export async function getUsedLoginTokenIndexes() {
    const tokens = getUsedLoginTokensCollection();

    await tokens.createIndex(
        { jti: 1 },
        { unique: true, name: "unique_jti" },
    );

    // Auto-expire records once the underlying login link would have
    // expired anyway, so this collection never grows unbounded.
    await tokens.createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0, name: "expire_used_tokens" },
    );
}

// Atomically marks a login-link token id ("jti") as used. Returns true the
// first time it's called for a given jti, false on every call after (i.e.
// the link has already been used) — enforced by the unique index, so this
// is safe even if two requests race on the same link.
export async function markLoginTokenUsed(jti, expiresAt) {
    try {
        await getUsedLoginTokensCollection().insertOne({
            jti,
            expiresAt,
            usedAt: new Date(),
        });

        return true;
    } catch (error) {
        if (error?.code === 11000) return false;

        throw error;
    }
}