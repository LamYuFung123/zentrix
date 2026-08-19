import express from "express";

import requireStaffAuth from "../middleware/requireStaffAuth.js";

import {
  getClients
} from "../controllers/clientController.js";

const router = express.Router();

router.get("/",getClients);

export default router;