import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import PublicLayout from "../layouts/PublicLayout";
import { getSession, logout } from "../lib/authApi";

type TranscriptSegment = {
  speaker: string;
  text: string;
};

type Meeting = {
  _id: string;
  title: string;
  createdAt: string;

  transcript: {
    status: string;
    segments: TranscriptSegment[];
    fullText: string;
  };

  summary: {
    status: string;
    clientGoals: string[];
    financialObjectives: string[];
    requiredDocuments: string[];
    nextSteps: string[];
  };
};

type EditedSummary = {
  clientGoals: string;
  financialObjectives: string;
  requiredDocuments: string;
  nextSteps: string;
};

function MeetingNoteDetailPage() {
  const { id } = useParams();

  const navigate = useNavigate();

  const [authStatus, setAuthStatus] = useState<"loading" | "ready">(
    "loading",
  );
  const [email, setEmail] = useState<string | null>(null);

  const [meeting, setMeeting] =
    useState<Meeting | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [
    isEditingTranscript,
    setIsEditingTranscript,
  ] = useState(false);

  const [
    editedSegments,
    setEditedSegments,
  ] = useState<TranscriptSegment[]>([]);

  const [
    savingTranscript,
    setSavingTranscript,
  ] = useState(false);

  const [
    deletingTranscript,
    setDeletingTranscript,
  ] = useState(false);

  const [
    isEditingSummary,
    setIsEditingSummary,
  ] = useState(false);

  const [
    savingSummary,
    setSavingSummary,
  ] = useState(false);

  const [
    deletingSummary,
    setDeletingSummary,
  ] = useState(false);

  const [
    editedSummary,
    setEditedSummary,
  ] = useState<EditedSummary>({
    clientGoals: "",
    financialObjectives: "",
    requiredDocuments: "",
    nextSteps: "",
  });

  useEffect(() => {
    getSession()
      .then(({ email }) => {
        setEmail(email);
        setAuthStatus("ready");
      })
      .catch(() => navigate("/admin/login", { replace: true }));
  }, [navigate]);

  useEffect(() => {
    if (authStatus !== "ready") return;

    async function loadMeeting() {
      try {
        const response = await fetch(
          `http://localhost:5050/api/meetings/${id}`,
          { credentials: "include" }
        );

        if (!response.ok) {
          throw new Error(
            "Unable to load meeting"
          );
        }

        const data: Meeting =
          await response.json();

        setMeeting(data);
      } catch (error) {
        console.error(
          "Unable to load meeting:",
          error
        );

        setError(
          "Unable to load this meeting."
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadMeeting();
    }
  }, [id, authStatus]);

  async function handleLogout() {
    await logout();
    navigate("/admin/login", { replace: true });
  }

  function startEditingTranscript() {
    if (!meeting) {
      return;
    }

    setEditedSegments(
      meeting.transcript.segments.map(
        (segment) => ({
          ...segment,
        })
      )
    );

    setIsEditingTranscript(true);
  }

  function updateEditedSegment(
    index: number,
    field: "speaker" | "text",
    value: string
  ) {
    setEditedSegments(
      (currentSegments) =>
        currentSegments.map(
          (segment, segmentIndex) =>
            segmentIndex === index
              ? {
                ...segment,
                [field]: value,
              }
              : segment
        )
    );
  }

  function cancelEditingTranscript() {
    setIsEditingTranscript(false);
    setEditedSegments([]);
  }

  async function saveTranscript() {
    if (!meeting) {
      return;
    }

    try {
      setSavingTranscript(true);

      const response = await fetch(
        `http://localhost:5050/api/meetings/${meeting._id}/transcript`,
        {
          method: "PUT",
          credentials: "include",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            segments: editedSegments,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to update transcript"
        );
      }

      const data = await response.json();

      setMeeting(data.meeting);
      setIsEditingTranscript(false);
      setEditedSegments([]);
    } catch (error) {
      console.error(
        "Unable to update transcript:",
        error
      );

      alert(
        "Unable to save transcript."
      );
    } finally {
      setSavingTranscript(false);
    }
  }

  async function deleteTranscript() {
    if (!meeting) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this transcript?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingTranscript(true);

      const response = await fetch(
        `http://localhost:5050/api/meetings/${meeting._id}/transcript`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to delete transcript"
        );
      }

      const data = await response.json();

      setMeeting(data.meeting);
      setIsEditingTranscript(false);
      setEditedSegments([]);
    } catch (error) {
      console.error(
        "Unable to delete transcript:",
        error
      );

      alert(
        "Unable to delete transcript."
      );
    } finally {
      setDeletingTranscript(false);
    }
  }

  function startEditingSummary() {
    if (!meeting) {
      return;
    }

    setEditedSummary({
      clientGoals:
        meeting.summary.clientGoals.join(
          "\n"
        ),

      financialObjectives:
        meeting.summary.financialObjectives.join(
          "\n"
        ),

      requiredDocuments:
        meeting.summary.requiredDocuments.join(
          "\n"
        ),

      nextSteps:
        meeting.summary.nextSteps.join(
          "\n"
        ),
    });

    setIsEditingSummary(true);
  }

  function updateEditedSummaryField(
    field: keyof EditedSummary,
    value: string
  ) {
    setEditedSummary(
      (currentSummary) => ({
        ...currentSummary,
        [field]: value,
      })
    );
  }

  function cancelEditingSummary() {
    setIsEditingSummary(false);

    setEditedSummary({
      clientGoals: "",
      financialObjectives: "",
      requiredDocuments: "",
      nextSteps: "",
    });
  }

  function convertTextToList(
    text: string
  ) {
    return text
      .split("\n")
      .map((item) => item.trim())
      .filter((item) => item !== "");
  }

  async function saveSummary() {
    if (!meeting) {
      return;
    }

    try {
      setSavingSummary(true);

      const response = await fetch(
        `http://localhost:5050/api/meetings/${meeting._id}/summary`,
        {
          method: "PUT",
          credentials: "include",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            clientGoals:
              convertTextToList(
                editedSummary.clientGoals
              ),

            financialObjectives:
              convertTextToList(
                editedSummary.financialObjectives
              ),

            requiredDocuments:
              convertTextToList(
                editedSummary.requiredDocuments
              ),

            nextSteps:
              convertTextToList(
                editedSummary.nextSteps
              ),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to update summary"
        );
      }

      const data =
        await response.json();

      setMeeting(data.meeting);

      setIsEditingSummary(false);

      setEditedSummary({
        clientGoals: "",
        financialObjectives: "",
        requiredDocuments: "",
        nextSteps: "",
      });
    } catch (error) {
      console.error(
        "Unable to update summary:",
        error
      );

      alert(
        "Unable to save summary."
      );
    } finally {
      setSavingSummary(false);
    }
  }

  async function deleteSummary() {
    if (!meeting) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this AI summary?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingSummary(true);

      const response = await fetch(
        `http://localhost:5050/api/meetings/${meeting._id}/summary`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to delete summary"
        );
      }

      const data =
        await response.json();

      setMeeting(data.meeting);

      setIsEditingSummary(false);

      setEditedSummary({
        clientGoals: "",
        financialObjectives: "",
        requiredDocuments: "",
        nextSteps: "",
      });
    } catch (error) {
      console.error(
        "Unable to delete summary:",
        error
      );

      alert(
        "Unable to delete AI summary."
      );
    } finally {
      setDeletingSummary(false);
    }
  }

  if (authStatus === "loading") {
    return (
      <PublicLayout>
        <section className="container-app py-5">
          <p>Checking your session...</p>
        </section>
      </PublicLayout>
    );
  }

  if (loading) {
    return (
      <PublicLayout>
        <section className="container-app py-5">
          <p>Loading meeting...</p>
        </section>
      </PublicLayout>
    );
  }

  if (error || !meeting) {
    return (
      <PublicLayout>
        <section className="container-app py-5">
          <p>
            {error ||
              "Meeting not found."}
          </p>

          <Link to="/meeting-notes">
            Back to Meeting Notes
          </Link>
        </section>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <section className="container-app py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <Link
            to="/meeting-notes"
            className="btn btn-outline-secondary"
          >
            ← Back to Meeting Notes
          </Link>

          <div className="d-flex align-items-center gap-3">
            <span className="text-muted">
              Logged in as {email}
            </span>

            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        </div>

        <h1>{meeting.title}</h1>

        <p className="text-muted">
          {new Date(
            meeting.createdAt
          ).toLocaleDateString()}
        </p>

        <hr />

        <div className="d-flex justify-content-between align-items-center mt-4">
          <h2>Transcript</h2>

          {!isEditingTranscript &&
            meeting.transcript.status !==
            "deleted" && (
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={
                    startEditingTranscript
                  }
                >
                  Edit Transcript
                </button>

                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={
                    deleteTranscript
                  }
                  disabled={
                    deletingTranscript
                  }
                >
                  {deletingTranscript
                    ? "Deleting..."
                    : "Delete Transcript"}
                </button>
              </div>
            )}
        </div>

        <p>
          <strong>Status:</strong>{" "}
          {meeting.transcript.status}
        </p>

        {isEditingTranscript ? (
          <div className="mt-4">
            {editedSegments.map(
              (segment, index) => (
                <div
                  key={index}
                  className="card mb-3"
                >
                  <div className="card-body">
                    <div className="mb-3">
                      <label
                        className="form-label"
                        htmlFor={`speaker-${index}`}
                      >
                        Speaker
                      </label>

                      <input
                        id={`speaker-${index}`}
                        type="text"
                        className="form-control"
                        value={
                          segment.speaker
                        }
                        onChange={(
                          event
                        ) =>
                          updateEditedSegment(
                            index,
                            "speaker",
                            event.target
                              .value
                          )
                        }
                      />
                    </div>

                    <div>
                      <label
                        className="form-label"
                        htmlFor={`text-${index}`}
                      >
                        Transcript
                      </label>

                      <textarea
                        id={`text-${index}`}
                        className="form-control"
                        rows={3}
                        value={
                          segment.text
                        }
                        onChange={(
                          event
                        ) =>
                          updateEditedSegment(
                            index,
                            "text",
                            event.target
                              .value
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
              )
            )}

            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-primary"
                onClick={
                  saveTranscript
                }
                disabled={
                  savingTranscript
                }
              >
                {savingTranscript
                  ? "Saving..."
                  : "Save Transcript"}
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={
                  cancelEditingTranscript
                }
                disabled={
                  savingTranscript
                }
              >
                Cancel
              </button>
            </div>
          </div>
        ) : meeting.transcript.status ===
          "deleted" ? (
          <div className="alert alert-secondary mt-4">
            This transcript has been
            deleted.
          </div>
        ) : (
          <div className="mt-4">
            {meeting.transcript.segments.map(
              (segment, index) => (
                <div
                  key={index}
                  className="mb-4"
                >
                  <p className="mb-1">
                    <strong>
                      {segment.speaker}
                    </strong>
                  </p>

                  <p>{segment.text}</p>
                </div>
              )
            )}
          </div>
        )}

        <hr className="my-5" />

        <div className="d-flex justify-content-between align-items-center">
          <h2>AI Summary</h2>

          {!isEditingSummary &&
            meeting.summary.status !==
            "deleted" && (
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={
                    startEditingSummary
                  }
                >
                  Edit AI Summary
                </button>

                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={
                    deleteSummary
                  }
                  disabled={
                    deletingSummary
                  }
                >
                  {deletingSummary
                    ? "Deleting..."
                    : "Delete AI Summary"}
                </button>
              </div>
            )}
        </div>

        <p>
          <strong>Status:</strong>{" "}
          {meeting.summary.status}
        </p>

        {isEditingSummary ? (
          <div className="mt-4">
            <div className="mb-4">
              <label
                className="form-label fw-bold"
                htmlFor="clientGoals"
              >
                Client Goals
              </label>

              <textarea
                id="clientGoals"
                className="form-control"
                rows={4}
                value={
                  editedSummary.clientGoals
                }
                onChange={(event) =>
                  updateEditedSummaryField(
                    "clientGoals",
                    event.target.value
                  )
                }
              />

              <div className="form-text">
                Enter one item per line.
              </div>
            </div>

            <div className="mb-4">
              <label
                className="form-label fw-bold"
                htmlFor="financialObjectives"
              >
                Financial Objectives
              </label>

              <textarea
                id="financialObjectives"
                className="form-control"
                rows={4}
                value={
                  editedSummary.financialObjectives
                }
                onChange={(event) =>
                  updateEditedSummaryField(
                    "financialObjectives",
                    event.target.value
                  )
                }
              />

              <div className="form-text">
                Enter one item per line.
              </div>
            </div>

            <div className="mb-4">
              <label
                className="form-label fw-bold"
                htmlFor="requiredDocuments"
              >
                Required Documents
              </label>

              <textarea
                id="requiredDocuments"
                className="form-control"
                rows={4}
                value={
                  editedSummary.requiredDocuments
                }
                onChange={(event) =>
                  updateEditedSummaryField(
                    "requiredDocuments",
                    event.target.value
                  )
                }
              />

              <div className="form-text">
                Enter one item per line.
              </div>
            </div>

            <div className="mb-4">
              <label
                className="form-label fw-bold"
                htmlFor="nextSteps"
              >
                Next Steps
              </label>

              <textarea
                id="nextSteps"
                className="form-control"
                rows={4}
                value={
                  editedSummary.nextSteps
                }
                onChange={(event) =>
                  updateEditedSummaryField(
                    "nextSteps",
                    event.target.value
                  )
                }
              />

              <div className="form-text">
                Enter one item per line.
              </div>
            </div>

            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-primary"
                onClick={saveSummary}
                disabled={savingSummary}
              >
                {savingSummary
                  ? "Saving..."
                  : "Save AI Summary"}
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={
                  cancelEditingSummary
                }
                disabled={savingSummary}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : meeting.summary.status ===
          "deleted" ? (
          <div className="alert alert-secondary mt-4">
            This AI summary has been
            deleted.
          </div>
        ) : (
          <div className="mt-4">
            <h5>Client Goals</h5>

            <ul>
              {meeting.summary.clientGoals.map(
                (goal, index) => (
                  <li key={index}>
                    {goal}
                  </li>
                )
              )}
            </ul>

            <h5>
              Financial Objectives
            </h5>

            <ul>
              {meeting.summary.financialObjectives.map(
                (
                  objective,
                  index
                ) => (
                  <li key={index}>
                    {objective}
                  </li>
                )
              )}
            </ul>

            <h5>
              Required Documents
            </h5>

            <ul>
              {meeting.summary.requiredDocuments.map(
                (
                  document,
                  index
                ) => (
                  <li key={index}>
                    {document}
                  </li>
                )
              )}
            </ul>

            <h5>Next Steps</h5>

            <ul>
              {meeting.summary.nextSteps.map(
                (step, index) => (
                  <li key={index}>
                    {step}
                  </li>
                )
              )}
            </ul>
          </div>
        )}
      </section>
    </PublicLayout>
  );
}

export default MeetingNoteDetailPage;