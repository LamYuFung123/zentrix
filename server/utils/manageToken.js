import jwt from "jsonwebtoken";

// Signs a link customers can use, without an account, to view/reschedule/
// cancel their own booking. The token only ever encodes the booking id.
const MANAGE_TOKEN_EXPIRY = "180d";

function getSecret() {
    const secret = process.env.MANAGE_TOKEN_SECRET;

    if (!secret) {
        throw new Error(
            "MANAGE_TOKEN_SECRET is not defined in server/.env",
        );
    }

    return secret;
}

export function signManageToken(bookingId) {
    return jwt.sign(
        { bookingId: String(bookingId) },
        getSecret(),
        { expiresIn: MANAGE_TOKEN_EXPIRY },
    );
}

// Returns the bookingId encoded in the token, or null if the token is
// missing, malformed, expired, or was signed with a different secret.
export function verifyManageToken(token) {
    if (typeof token !== "string" || !token) {
        return null;
    }

    try {
        const payload = jwt.verify(token, getSecret());

        return typeof payload.bookingId === "string"
            ? payload.bookingId
            : null;
    } catch {
        return null;
    }
}