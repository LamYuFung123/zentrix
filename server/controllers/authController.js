import {
    signLoginLinkToken,
    verifyLoginLinkToken,
    signSessionToken,
    verifySessionToken,
} from "../utils/authToken.js";
import {
    getUsedLoginTokenIndexes,
    markLoginTokenUsed,
} from "../models/usedLoginToken.js";
import { isStaffEmail } from "../models/broker.js";
import { sendStaffLoginEmail } from "../services/emailService.js";

const SESSION_COOKIE_NAME = "admin_session";
const SESSION_COOKIE_MAX_AGE_MS = 12 * 60 * 60 * 1000; // 12h, matches signSessionToken's expiry

function getAppBaseUrl() {
    return (process.env.APP_BASE_URL || "http://localhost:5173").replace(
        /\/$/,
        "",
    );
}

function cookieOptions() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSION_COOKIE_MAX_AGE_MS,
        path: "/",
    };
}

export async function requestLogin(req, res) {
    const email = String(req.body?.email || "").trim().toLowerCase();

    if (!email) {
        return res.status(400).json({ error: "email is required" });
    }

    // Always respond the same way regardless of whether the email is on the
    // staff list (or the lookup itself fails), so this endpoint can't be
    // used to enumerate staff emails or reveal DB state.
    const genericResponse = {
        message:
            "If that email is on our staff list, we've sent a login link. It expires in 15 minutes.",
    };

    try {
        if (!(await isStaffEmail(email))) {
            return res.json(genericResponse);
        }

        const { token, expiresInMinutes } = signLoginLinkToken(email);
        const loginUrl = `${getAppBaseUrl()}/admin/verify?token=${token}`;

        sendStaffLoginEmail(email, loginUrl, expiresInMinutes).catch(
            (error) =>
                console.error("Unable to send staff login email:", error),
        );

        return res.json(genericResponse);
    } catch (error) {
        console.error("Unable to process login request:", error);

        return res.json(genericResponse);
    }
}

export async function verifyLogin(req, res) {
    const token = String(req.body?.token || "");

    const payload = verifyLoginLinkToken(token);

    if (!payload) {
        return res.status(401).json({
            error: "This login link is invalid or has expired.",
        });
    }

    try {
        if (!(await isStaffEmail(payload.email))) {
            return res.status(401).json({
                error: "This login link is invalid or has expired.",
            });
        }

        await getUsedLoginTokenIndexes();

        // Login links are single-use: the jti is recorded the first time
        // it's redeemed, so a forwarded/replayed link fails on every use
        // after the first, even though the JWT itself would still verify.
        const expiresAt = new Date(Date.now() + 20 * 60 * 1000);
        const isFirstUse = await markLoginTokenUsed(payload.jti, expiresAt);

        if (!isFirstUse) {
            return res.status(401).json({
                error: "This login link has already been used.",
            });
        }

        const sessionToken = signSessionToken(payload.email);

        res.cookie(SESSION_COOKIE_NAME, sessionToken, cookieOptions());

        return res.json({ email: payload.email });
    } catch (error) {
        console.error("Unable to verify login link:", error);

        return res.status(500).json({ error: "Unable to verify login link" });
    }
}

export async function getSession(req, res) {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    const payload = token ? verifySessionToken(token) : null;

    if (!payload) {
        return res.status(401).json({ error: "Not logged in" });
    }

    try {
        if (!(await isStaffEmail(payload.email))) {
            return res.status(401).json({ error: "Not logged in" });
        }

        return res.json({ email: payload.email });
    } catch (error) {
        console.error("Unable to verify session:", error);

        return res.status(500).json({ error: "Unable to verify session" });
    }
}

export async function logout(req, res) {
    res.clearCookie(SESSION_COOKIE_NAME, { path: "/" });

    return res.json({ message: "Logged out" });
}