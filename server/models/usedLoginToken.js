import db from "../db/connection.js";
import { deleteExpiredRows } from "../db/mysqlClient.js";

const USED_LOGIN_TOKENS_COLLECTION = "used_login_token";

export function getUsedLoginTokensCollection() {
    return db.collection(USED_LOGIN_TOKENS_COLLECTION);
}

export async function getUsedLoginTokenIndexes() {
    // The unique index on jti lives in schema.sql (nothing to create at
    // runtime). Mongo also auto-expired rows here via a TTL index — MySQL
    // has no equivalent without the event scheduler, so this opportunistic
    // cleanup (run right before every token check) keeps the table from
    // growing unbounded instead.
    await deleteExpiredRows(USED_LOGIN_TOKENS_COLLECTION, "expiresAt");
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