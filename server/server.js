import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import booking from "./routes/booking.js";
import meeting from "./routes/meeting.js";
import auth from "./routes/auth.js";
import contact from "./routes/contact.js";
import admin from "./routes/admin.js";
import { startBookingReminderJob } from "./jobs/bookingReminderJob.js";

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

// Serve the built React client (produced by `npm run build` in client/,
// copied into server/public by the Docker build). Only kicks in for
// requests that didn't match an /api route above.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientBuildPath = path.join(__dirname, "public");

app.use(express.static(clientBuildPath));

// SPA fallback so client-side routes (react-router BrowserRouter) work on
// refresh/direct load. Must stay after the /api routes.
app.get(/^(?!\/api).*/, (req, res, next) => {
  res.sendFile(path.join(clientBuildPath, "index.html"), (err) => {
    if (err) next();
  });
});

// start the Express server
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

startBookingReminderJob();