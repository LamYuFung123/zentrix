import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import booking from "./routes/booking.js";
import meeting from "./routes/meeting.js";
import auth from "./routes/auth.js";
import contact from "./routes/contact.js";
import admin from "./routes/admin.js";
import { startBookingReminderJob } from "./jobs/bookingReminderJob.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, "public");

const PORT = process.env.PORT || 5050;
const APP_BASE_URL = process.env.APP_BASE_URL || "http://localhost:5173";
const app = express();


app.use(
    cors({
        origin: APP_BASE_URL,
        credentials: true,
    }),
);
app.use(cookieParser());
app.use(express.json());

app.use("/api/bookings", booking);
app.use("/api/meetings", meeting);
app.use("/api/auth", auth);
app.use("/api/contact", contact)
app.use("/api/admin", admin)

// Serves the built client (client/vite.config.js builds straight into
// server/public/ — see there for why). On cPanel, Passenger/Apache already
// serves real files here directly since DocumentRoot points at this same
// folder, so this mainly matters for local `node server.js` testing
// without Passenger in front. Either way, any request that isn't an API
// route and doesn't match a real file (e.g. a client-side route like
// /booking or /admin) falls through to index.html so React Router can
// handle it — a plain Express 404 there would break every page but "/".
app.use(express.static(PUBLIC_DIR));
app.use((req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

// start the Express server
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

startBookingReminderJob();