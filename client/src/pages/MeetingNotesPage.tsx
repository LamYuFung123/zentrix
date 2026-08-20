import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import PublicLayout from "../layouts/PublicLayout";
import { getSession, logout } from "../lib/authApi";
import { API_URL } from "../lib/apiConfig";

type Meeting = {
  _id: string;
  title: string;

  transcript: {
    status: string;
  };

  summary: {
    status: string;
  };

  createdAt: string;
};

function MeetingNotesPage() {
  const navigate = useNavigate();

  const [authStatus, setAuthStatus] = useState<"loading" | "ready">(
    "loading",
  );
  const [email, setEmail] = useState<string | null>(null);

  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

    async function loadMeetings() {
      try {
        const response = await fetch(
          `${API_URL}/api/meetings`,
          { credentials: "include" },
        );

        if (!response.ok) {
          throw new Error("Unable to load meetings");
        }

        const data: Meeting[] = await response.json();

        setMeetings(data);
      } catch (error) {
        console.error("Unable to load meetings:", error);

        setError("Unable to load meeting transcripts.");
      } finally {
        setLoading(false);
      }
    }

    loadMeetings();
  }, [authStatus]);

  async function handleLogout() {
    await logout();
    navigate("/admin/login", { replace: true });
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
          <p>Loading meetings...</p>
        </section>
      </PublicLayout>
    );
  }

  if (error) {
    return (
      <PublicLayout>
        <section className="container-app py-5">
          <p>{error}</p>
        </section>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <section className="container-app py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="mb-1">
              Meeting Transcripts & Summaries
            </h1>

            <p className="text-muted mb-0">
              Logged in as {email}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>

        {meetings.length === 0 && (
          <p>No meeting transcripts available yet.</p>
        )}

        <div className="row g-4">
          {meetings.map((meeting) => (
            <div
              className="col-12 col-md-6"
              key={meeting._id}
            >
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">
                    {meeting.title}
                  </h5>

                  <p className="card-text text-muted">
                    {new Date(
                      meeting.createdAt
                    ).toLocaleDateString()}
                  </p>

                  <p className="mb-2">
                    <strong>Transcript:</strong>{" "}
                    {meeting.transcript.status}
                  </p>

                  <p className="mb-3">
                    <strong>AI Summary:</strong>{" "}
                    {meeting.summary.status}
                  </p>

                  <Link
                    to={`/meeting-notes/${meeting._id}`}
                    className="btn btn-primary"
                  >
                    View Meeting
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}

export default MeetingNotesPage;