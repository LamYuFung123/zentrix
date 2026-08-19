import express from "express";

import {
    createBooking,
    cancelBooking,
    getAvailability,
    getBookingByToken,
    rescheduleBooking,
} from "../controllers/bookingController.js";

const router = express.Router();

router.get("/availability", getAvailability);
router.post("/", createBooking);

router.get("/manage/:token", getBookingByToken);
router.patch("/manage/:token", rescheduleBooking);
router.delete("/manage/:token", cancelBooking);


export default router;