import { verifySessionToken } from "../utils/authToken.js";

const SESSION_COOKIE_NAME = "admin_session";

export default function requireStaffAuth(req, res, next) {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    const payload = token ? verifySessionToken(token) : null;

    if (!payload) {
        return res.status(401).json({ error: "Not logged in" });
    }

    req.staffEmail = payload.email;
    next();
}