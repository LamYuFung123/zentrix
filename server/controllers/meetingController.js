import { ObjectId } from "mongodb";

import {
  getMeetingsCollection,
} from "../models/meeting.js";

import {
  getMockGranolaNote,
} from "../services/granolaService.js";

export async function getMeetings(req, res) {
  try {
    const meetings = await getMeetingsCollection()
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return res.json(meetings);
  } catch (error) {
    console.error("Unable to load meetings:", error);

    return res.status(500).json({
      error: "Unable to load meetings",
    });
  }
}

export async function getMeetingById(req, res) {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid meeting ID",
      });
    }

    const meeting = await getMeetingsCollection().findOne({
      _id: new ObjectId(id),
    });

    if (!meeting) {
      return res.status(404).json({
        error: "Meeting not found",
      });
    }

    return res.json(meeting);
  } catch (error) {
    console.error("Unable to load meeting:", error);

    return res.status(500).json({
      error: "Unable to load meeting",
    });
  }
}

export async function importMockMeeting(req, res) {
  try {
    const granolaNote = await getMockGranolaNote();

    const transcriptSegments = granolaNote.transcript.map(
      (segment) => ({
        speaker:
          segment.speaker === "Me"
            ? "Broker"
            : "Client",
        text: segment.text,
      })
    );

    const fullText = transcriptSegments
      .map(
        (segment) =>
          `${segment.speaker}: ${segment.text}`
      )
      .join("\n");

    const meeting = {
      source: "granola-mock",
      granolaNoteId: granolaNote.id,
      title: granolaNote.title,

      transcript: {
        status: "completed",
        segments: transcriptSegments,
        fullText,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      summary: {
        status: "completed",
        clientGoals:
          granolaNote.summary.clientGoals,
        financialObjectives:
          granolaNote.summary.financialObjectives,
        requiredDocuments:
          granolaNote.summary.requiredDocuments,
        nextSteps:
          granolaNote.summary.nextSteps,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await getMeetingsCollection().insertOne(
      meeting
    );

    return res.status(201).json({
      message: "Mock Granola meeting imported",
      meetingId: result.insertedId,
    });
  } catch (error) {
    console.error(
      "Unable to import mock meeting:",
      error
    );

    return res.status(500).json({
      error: "Unable to import mock meeting",
    });
  }
}

export async function updateTranscript(req, res) {
  try {
    const { id } = req.params;
    const { segments } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid meeting ID",
      });
    }

    if (!Array.isArray(segments)) {
      return res.status(400).json({
        error: "Transcript segments must be an array",
      });
    }

    const validSegments = segments.every(
      (segment) =>
        typeof segment.speaker === "string" &&
        typeof segment.text === "string"
    );

    if (!validSegments) {
      return res.status(400).json({
        error:
          "Each transcript segment must contain a speaker and text",
      });
    }

    const fullText = segments
      .map(
        (segment) =>
          `${segment.speaker}: ${segment.text}`
      )
      .join("\n");

    const result = await getMeetingsCollection().updateOne(
      {
        _id: new ObjectId(id),
      },
      {
        $set: {
          "transcript.segments": segments,
          "transcript.fullText": fullText,
          "transcript.updatedAt": new Date(),
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        error: "Meeting not found",
      });
    }

    const updatedMeeting =
      await getMeetingsCollection().findOne({
        _id: new ObjectId(id),
      });

    return res.json({
      message: "Transcript updated successfully",
      meeting: updatedMeeting,
    });
  } catch (error) {
    console.error(
      "Unable to update transcript:",
      error
    );

    return res.status(500).json({
      error: "Unable to update transcript",
    });
  }
}

export async function deleteTranscript(req, res) {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid meeting ID",
      });
    }

    const result = await getMeetingsCollection().updateOne(
      {
        _id: new ObjectId(id),
      },
      {
        $set: {
          "transcript.status": "deleted",
          "transcript.segments": [],
          "transcript.fullText": "",
          "transcript.updatedAt": new Date(),
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        error: "Meeting not found",
      });
    }

    const updatedMeeting =
      await getMeetingsCollection().findOne({
        _id: new ObjectId(id),
      });

    return res.json({
      message: "Transcript deleted successfully",
      meeting: updatedMeeting,
    });
  } catch (error) {
    console.error(
      "Unable to delete transcript:",
      error
    );

    return res.status(500).json({
      error: "Unable to delete transcript",
    });
  }
}

export async function updateSummary(req, res) {
  try {
    const { id } = req.params;

    const {
      clientGoals,
      financialObjectives,
      requiredDocuments,
      nextSteps,
    } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid meeting ID",
      });
    }

    const summaryFields = [
      clientGoals,
      financialObjectives,
      requiredDocuments,
      nextSteps,
    ];

    const allFieldsAreArrays = summaryFields.every(
      (field) => Array.isArray(field)
    );

    if (!allFieldsAreArrays) {
      return res.status(400).json({
        error: "Summary fields must be arrays",
      });
    }

    const allItemsAreStrings = summaryFields.every(
      (field) =>
        field.every(
          (item) => typeof item === "string"
        )
    );

    if (!allItemsAreStrings) {
      return res.status(400).json({
        error:
          "Each summary item must be a string",
      });
    }

    const result = await getMeetingsCollection().updateOne(
      {
        _id: new ObjectId(id),
      },
      {
        $set: {
          "summary.clientGoals": clientGoals,
          "summary.financialObjectives":
            financialObjectives,
          "summary.requiredDocuments":
            requiredDocuments,
          "summary.nextSteps": nextSteps,
          "summary.updatedAt": new Date(),
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        error: "Meeting not found",
      });
    }

    const updatedMeeting =
      await getMeetingsCollection().findOne({
        _id: new ObjectId(id),
      });

    return res.json({
      message: "Summary updated successfully",
      meeting: updatedMeeting,
    });
  } catch (error) {
    console.error(
      "Unable to update summary:",
      error
    );

    return res.status(500).json({
      error: "Unable to update summary",
    });
  }
}

export async function deleteSummary(req, res) {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid meeting ID",
      });
    }

    const result = await getMeetingsCollection().updateOne(
      {
        _id: new ObjectId(id),
      },
      {
        $set: {
          "summary.status": "deleted",
          "summary.clientGoals": [],
          "summary.financialObjectives": [],
          "summary.requiredDocuments": [],
          "summary.nextSteps": [],
          "summary.updatedAt": new Date(),
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        error: "Meeting not found",
      });
    }

    const updatedMeeting =
      await getMeetingsCollection().findOne({
        _id: new ObjectId(id),
      });

    return res.json({
      message: "Summary deleted successfully",
      meeting: updatedMeeting,
    });
  } catch (error) {
    console.error(
      "Unable to delete summary:",
      error
    );

    return res.status(500).json({
      error: "Unable to delete summary",
    });
  }
}