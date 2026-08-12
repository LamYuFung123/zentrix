import express from "express";

import {
    createBooking,
    getAvailability,
} from "../controllers/bookingController.js";

const router = express.Router();

router.get("/availability", getAvailability);
router.post("/", createBooking);

export default router;