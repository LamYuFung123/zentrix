import jwt from "jsonwebtoken";
import crypto from "crypto";

const LOGIN_LINK_EXPIRY_MINUTES = 15;
const SESSION_EXPIRY = "12h";

function getSecret() {
    const secret = process.env.AUTH_TOKEN_SECRET;

    if (!secret) {
        throw new Error("AUTH_TOKEN_SECRET is not defined in server/.env");
    }

    return secret;
}

export function signLoginLinkToken(email) {
    const jti = crypto.randomUUID();

    const token = jwt.sign(
        { email, purpose: "staff-login-link", jti },
        getSecret(),
        { expiresIn: `${LOGIN_LINK_EXPIRY_MINUTES}m` },
    );

    return { token, jti, expiresInMinutes: LOGIN_LINK_EXPIRY_MINUTES };
}

export function verifyLoginLinkToken(token) {
    try {
        const payload = jwt.verify(token, getSecret());

        if (payload.purpose !== "staff-login-link") return null;
        if (typeof payload.email !== "string" || typeof payload.jti !== "string") {
            return null;
        }

        return { email: payload.email, jti: payload.jti };
    } catch {
        return null;
    }
}

export function signSessionToken(email) {
    return jwt.sign(
        { email, purpose: "staff-session" },
        getSecret(),
        { expiresIn: SESSION_EXPIRY },
    );
}

export function verifySessionToken(token) {
    try {
        const payload = jwt.verify(token, getSecret());

        if (payload.purpose !== "staff-session") return null;
        if (typeof payload.email !== "string") return null;

        return { email: payload.email };
    } catch {
        return null;
    }
}