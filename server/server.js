import express from "express";
import cors from "cors";

import booking from "./routes/booking.js";
import meeting from "./routes/meeting.js";

const PORT = process.env.PORT || 5050;
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/bookings", booking);
app.use("/api/meetings", meeting);

// start the Express server
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});