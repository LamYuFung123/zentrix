import express from "express";

import requireStaffAuth from "../middleware/requireStaffAuth.js";

import {
  getMeetings,
  getMeetingById,
  importMockMeeting,
  updateTranscript,
  deleteTranscript,
  updateSummary,
  deleteSummary,
} from "../controllers/meetingController.js";

const router = express.Router();

router.use(requireStaffAuth);

router.get("/", getMeetings);

router.get("/:id", getMeetingById);

router.post("/mock-import", importMockMeeting);

router.put("/:id/transcript", updateTranscript);

router.delete("/:id/transcript", deleteTranscript);

router.put("/:id/summary", updateSummary);

router.delete("/:id/summary", deleteSummary);

export default router;