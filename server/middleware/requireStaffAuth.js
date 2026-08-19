import { verifySessionToken } from "../utils/authToken.js";
import { isStaffEmail } from "../models/broker.js";

const SESSION_COOKIE_NAME = "admin_session";

export default async function requireStaffAuth(req, res, next) {
    try {
        const token = req.cookies?.[SESSION_COOKIE_NAME];
        const payload = token ? verifySessionToken(token) : null;

        // Re-checking against the broker collection (not just trusting the
        // session JWT) means revoking access takes effect on the very next
        // request, not just the next login.
        if (!payload || !(await isStaffEmail(payload.email))) {
            return res.status(401).json({ error: "Not logged in" });
        }

        req.staffEmail = payload.email;
        next();
    } catch (error) {
        console.error("Unable to verify staff session:", error);

        return res.status(500).json({ error: "Unable to verify session" });
    }
}