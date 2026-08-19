import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";

import booking from "./routes/booking.js";
import meeting from "./routes/meeting.js";
import auth from "./routes/auth.js";
import contact from "./routes/contact.js";
import admin from "./routes/admin.js";
import client from "./routes/client.js"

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
app.use("/api/clients", client)

// start the Express server
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});