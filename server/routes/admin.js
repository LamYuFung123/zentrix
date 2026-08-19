import express from "express";

import requireStaffAuth from "../middleware/requireStaffAuth.js";
import {
    listBookingsForAdmin,
    adminRescheduleBooking,
    adminCancelBooking,
} from "../controllers/bookingController.js";
import { listContactMessagesForAdmin } from "../controllers/contactController.js";

const router = express.Router();

// Every route below requires a valid staff session.
router.use(requireStaffAuth);

router.get("/bookings", listBookingsForAdmin);
router.patch("/bookings/:id", adminRescheduleBooking);
router.delete("/bookings/:id", adminCancelBooking);

router.get("/contact-messages", listContactMessagesForAdmin);

export default router;