import express from "express";

import {
    requestLogin,
    verifyLogin,
    getSession,
    logout,
} from "../controllers/authController.js";

const router = express.Router();

router.post("/request-login", requestLogin);
router.post("/verify", verifyLogin);
router.get("/session", getSession);
router.post("/logout", logout);

export default router;